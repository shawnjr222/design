import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { FLOW, PAINT, VERT } from './shaders'

/** Six colors from the light out to the edge, then the pale veil over them, then the glow around the light. */
const LOOK = {
  design: {
    tones: ['#fbe7ad', '#f3cf83', '#bfcd93', '#74b09c', '#4589a0', '#3f5f9a', '#cfe6cd', '#fff3cf'],
    label: 'An abstract painting of a small light in gold, sage and deep blue. The paint drifts slowly around it, the light follows your pointer, and the paint moves as you brush it.',
  },
  /** From the studios' own colors: Folk's cream and terracotta, HAUM's ochre and sage, Arise's rose and deep green. */
  yoga: {
    tones: ['#efc88f', '#dfa362', '#cd804f', '#c79288', '#7f9a86', '#1c5f4f', '#bbc4ae', '#fbf1e2'],
    label: 'An abstract painting of a small light in cream, terracotta, rose and deep green. The paint drifts slowly around it, the light follows your pointer, and the paint moves as you brush it.',
  },
}
/** How quickly the light and the brush catch up with the pointer. Both ease in as well as out, so nothing jerks. */
const LIGHT = 2.6
const BRUSH = 11
/** Slower still when nobody is touching it: the light's way back to the center, and the brush that keeps the paint moving. */
const HOME = 1.8
const IDLE = 1.1

type Glide = { at: number; v: number }
/** A spring that arrives without overshooting. */
function glide(s: Glide, to: number, rate: number, dt: number) {
  const x = s.at - to
  const k = (s.v + rate * x) * dt
  const e = Math.exp(-rate * dt)
  s.at = to + (x + k) * e
  s.v = (s.v - rate * k) * e
}
const still = ([a, , b, c, , d]: string[]) => `radial-gradient(circle at 50% 50%, ${a}, ${b} 35%, ${c} 60%, ${d})`
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

/** Everything the canvas needs, or null where WebGL is missing (the plain gradient behind it stays). */
function start(canvas: HTMLCanvasElement, tones: string[], calm: boolean) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null
  gl.getExtension('OES_texture_float_linear')

  const program = (frag: string) => {
    const p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (import.meta.env.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    const at: Record<string, WebGLUniformLocation | null> = {}
    return { p, u: (name: string) => (at[name] ??= gl.getUniformLocation(p, name)) }
  }
  const flow = program(FLOW)
  const paint = program(PAINT)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const texture = (wrap: number) => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap)
    return t
  }
  // One fixed sheet of noise, the same every visit, so the painting always looks like itself.
  const grain = texture(gl.REPEAT)
  let seed = 7
  const noise = new Uint8Array(256 * 256 * 4).map(() => (seed = (seed * 16807) % 2147483647) >> 8)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise)

  const FW = 192
  const FH = 96
  const wet = [0, 1].map(() => {
    const t = texture(gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, FW, FH, 0, gl.RGBA, gl.HALF_FLOAT, null)
    const f = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    return { t, f }
  })

  const colors = new Float32Array(tones.flatMap(rgb))
  let asp = 2
  let frame = 0
  let last = 0
  let time = 40
  let near = 0
  let pulse = 0
  const light = { x: { at: 0, v: 0 }, y: { at: 0, v: 0 } }
  const brush = { x: { at: 0.5, v: 0 }, y: { at: 0.5, v: 0 } }
  const hand = { x: 0.5, y: 0.5, on: false }

  const draw = (dt: number) => {
    time += dt
    near += ((hand.on ? 1 : 0) - near) * (1 - Math.exp(-dt * 2))
    pulse = Math.max(0, pulse - dt * 0.45)
    // Left alone, the light rests in the center while a soft brush circles it, slowly turning the paint.
    if (!hand.on) {
      const reach = 0.27 + 0.06 * Math.sin(time * 0.31)
      hand.x = 0.5 + (reach * 1.5 * Math.cos(time * 0.42)) / asp
      hand.y = 0.5 + reach * Math.sin(time * 0.42)
    }
    const pace = hand.on ? LIGHT : HOME
    glide(light.x, hand.on ? (hand.x - 0.5) * asp : 0, pace, dt)
    glide(light.y, hand.on ? hand.y - 0.5 : 0, pace, dt)
    const from = [brush.x.at, brush.y.at]
    glide(brush.x, hand.x, hand.on ? BRUSH : IDLE, dt)
    glide(brush.y, hand.y, hand.on ? BRUSH : IDLE, dt)

    gl.useProgram(flow.p)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, wet[0].t)
    gl.bindFramebuffer(gl.FRAMEBUFFER, wet[1].f)
    gl.viewport(0, 0, FW, FH)
    gl.uniform1i(flow.u('prev'), 0)
    gl.uniform2f(flow.u('px'), 1 / FW, 1 / FH)
    gl.uniform2f(flow.u('at'), brush.x.at, brush.y.at)
    gl.uniform2f(flow.u('push'), (brush.x.at - from[0]) * asp * 0.6, (brush.y.at - from[1]) * 0.6)
    gl.uniform1f(flow.u('asp'), asp)
    gl.uniform1f(flow.u('dt'), dt)
    gl.uniform1f(flow.u('size'), 0.2)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    wet.reverse()

    gl.useProgram(paint.p)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.bindTexture(gl.TEXTURE_2D, wet[0].t)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, grain)
    gl.uniform1i(paint.u('flow'), 0)
    gl.uniform1i(paint.u('grain'), 1)
    gl.uniform3fv(paint.u('tone'), colors)
    gl.uniform2f(paint.u('light'), light.x.at, light.y.at)
    gl.uniform1f(paint.u('asp'), asp)
    gl.uniform1f(paint.u('t'), time)
    gl.uniform1f(paint.u('near'), near)
    gl.uniform1f(paint.u('pulse'), pulse)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const size = () => {
    // Its size in the layout, not on screen, so an opening that scales it does not change the paint.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * dpr))
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * dpr))
    asp = canvas.width / canvas.height
    draw(0)
  }
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    draw(Math.min(0.05, (now - last) / 1000))
    last = now
  }
  const run = (on: boolean) => {
    cancelAnimationFrame(frame)
    frame = 0
    if (!on || calm) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  // A finger is there to scroll, so touch leaves the painting alone: on phones it only morphs.
  const place = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const r = canvas.getBoundingClientRect()
    hand.x = (e.clientX - r.left) / r.width
    hand.y = 1 - (e.clientY - r.top) / r.height
    if (!hand.on) {
      brush.x = { at: hand.x, v: 0 }
      brush.y = { at: hand.y, v: 0 }
    }
    hand.on = true
  }
  const down = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    place(e)
    pulse = 1
  }
  const leave = () => {
    hand.on = false
  }

  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  // Paints only while it is on screen.
  const io = new IntersectionObserver(([e]) => run(e.isIntersecting))
  io.observe(canvas)
  if (!calm) {
    canvas.addEventListener('pointermove', place)
    canvas.addEventListener('pointerdown', down)
    for (const k of ['pointerleave', 'pointercancel'] as const) canvas.addEventListener(k, leave)
  }

  return () => {
    run(false)
    ro.disconnect()
    io.disconnect()
    canvas.removeEventListener('pointermove', place)
    canvas.removeEventListener('pointerdown', down)
    for (const k of ['pointerleave', 'pointercancel'] as const) canvas.removeEventListener(k, leave)
    for (const w of wet) {
      gl.deleteTexture(w.t)
      gl.deleteFramebuffer(w.f)
    }
    gl.deleteTexture(grain)
    gl.deleteProgram(flow.p)
    gl.deleteProgram(paint.p)
  }
}

/** A painting made in code. The paint drifts around a centered light; move across it to brush the paint. */
export function Painting({ look }: { look: keyof typeof LOOK }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const calm = useReducedMotion() ?? false

  useEffect(() => {
    const stop = ref.current && start(ref.current, LOOK[look].tones, calm)
    return () => stop?.()
  }, [look, calm])

  return (
    <div className="overflow-hidden rounded-[1.25rem]" style={{ background: still(LOOK[look].tones) }}>
      <canvas ref={ref} role="img" aria-label={LOOK[look].label} className="block h-[clamp(17rem,38vw,28rem)] w-full" />
    </div>
  )
}
