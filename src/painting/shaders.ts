export const VERT = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`

/** Wet paint: a small field that remembers where the pointer pushed, spreads a little, and settles back. */
export const FLOW = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D prev; uniform vec2 px, at, push; uniform float asp, dt, size;
void main(){
  vec2 v = texture(prev, uv).xy;
  vec2 b = uv - v*vec2(1./asp,1.)*dt*1.6;
  v = texture(prev,b).xy*.4 + .15*(texture(prev,b+vec2(px.x,0.)).xy+texture(prev,b-vec2(px.x,0.)).xy+texture(prev,b+vec2(0.,px.y)).xy+texture(prev,b-vec2(0.,px.y)).xy);
  v *= exp(-dt*.6);
  vec2 d = (uv-at)*vec2(asp,1.);
  v += push*exp(-dot(d,d)/(size*size));
  float l = length(v); if(l>.3) v *= .3/l;
  o = vec4(v,0.,1.);
}`

const HEAD = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D flow, grain; uniform vec2 light; uniform vec3 tone[8]; uniform float asp, t, near, pulse;
float n(vec2 p){ return texture(grain,p/256.).r; }
/* The same noise with rounded steps, so color drifts without creases. */
float soft(vec2 p){ p-=.5; vec2 i=floor(p), f=p-i; return n(i+f*f*(3.-2.*f)+.5); }
/* Each layer is turned, so no grid shows through. */
const mat2 turn=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p){ float s=0., a=.46; for(int i=0;i<4;i++){ p=turn*p+17.3; s+=a*soft(p); a*=.54; } return s*1.06; }
/* Bristles: noise averaged along the direction the brush travelled. */
float bristle(vec2 p, float a, float scale, float len){
  float s=0., w=0.;
  for(int i=-6;i<=6;i++){ float k=float(i)/6.; vec2 d=vec2(cos(a+k*.35),sin(a+k*.35)); float g=1.-abs(k)*.6; s+=n((p+d*k*len)*scale)*g; w+=g; }
  return (s/w-.5)*2.6;
}
`

/** One small light with color opening out around it, laid on in soft strokes.
    tone: six colors from the light to the edge, then the pale veil over them, then the glow. */
export const PAINT = HEAD + `
void main(){
  vec2 p=(uv-.5)*vec2(asp,1.), f=texture(flow,uv).xy, q=p-f*1.15;
  vec2 w=vec2(fbm(q*2.+t*.055),fbm(q*2.+vec2(40.,9.)-t*.045))-.5;
  vec2 r=q-light+w*.34;
  float d=length(r*vec2(.72,1.));
  float ang=atan(r.y,r.x)+1.5708+(fbm(q*2.+80.)-.5)*3.2+dot(f,vec2(5.,-4.));
  float s1=bristle(q,ang,95.,.075), s2=bristle(q+3.,ang+.5,210.,.045);
  float k=d*1.02+(fbm(q*2.5+vec2(12.,60.)+t*.04)-.5)*.6+s1*.055;
  vec3 c=mix(tone[0],tone[1],smoothstep(.02,.24,k));
  c=mix(c,tone[2],smoothstep(.2,.4,k));
  c=mix(c,tone[3],smoothstep(.36,.6,k));
  c=mix(c,tone[4],smoothstep(.56,.8,k));
  c=mix(c,tone[5],smoothstep(.76,1.12,k));
  float veil=smoothstep(.36,.78,fbm(q*1.9+vec2(90.,20.)+w*.3)+s1*.07);
  c=mix(c,tone[6],veil*.36);
  c+=s1*.042+s2*.036;
  float L=length(p-light); // on the canvas, not in the moving paint, so the light holds its place
  c=mix(c,tone[7],clamp((exp(-L*L*30.)*.34+exp(-L*L*520.)*.5)*(1.+near*.25+pulse*.5),0.,.92));
  c=mix(c,vec3(1.,.985,.96),smoothstep(.0085,.004,L)*.95);
  c+=(n(gl_FragCoord.xy*1.7)-.5)*.045;
  o=vec4(c,1.);
}`
