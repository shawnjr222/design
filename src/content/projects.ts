export type Project = {
  id: number
  title: string
  role: string
  years: string
  description: string
  url: string
  image: string
  /** Descriptive alt text for the media. */
  alt: string
  /** Loop video/Lottie media. Defaults to false (play once). */
  loop?: boolean
  /** Download this video completely during the intro (blocks the loader) instead of warming it in the background. */
  eagerLoad?: boolean
}

export const projects: Project[] = [
  {
    id: 1,
    title: 'Gradient Sports',
    role: 'Senior Product Designer',
    years: '2025–Present',
    description:
      'Designing consumer and B2B products while establishing design processes that bring best-in-class football analysis to fans, clubs, and media.',
    url: 'https://www.gradientsports.com',
    image: '/assets/gradient-sports.mp4',
    alt: 'Gradient Sports consumer and B2B product design for fans, clubs and media',
    loop: true,
    eagerLoad: true,
  },
  {
    id: 3,
    title: 'Hinge Health',
    role: 'Senior Product Designer',
    years: '2023–2024',
    description:
      'Led design for enrollment and onboarding, helping members access personalized care for chronic and acute pain.',
    url: 'https://www.hingehealth.com',
    image: '/assets/HingeHealth.mp4',
    alt: 'Hinge Health enrollment and onboarding design',
  },
  {
    id: 4,
    title: 'Coping with Capitalism',
    role: 'Curator',
    years: '2023–2025',
    description:
      'Built a community publication while leading web and branding work that made self and collective care more accessible.',
    url: 'https://www.copingwithcapitalism.com',
    image: '/assets/CopingWithCapitalism.mp4',
    alt: 'Coping with Capitalism community publication, website and branding',
    loop: true,
  },
  {
    id: 5,
    title: 'DoorDash',
    role: 'Product Designer',
    years: '2021–2023',
    description:
      'Led 0–1 design for merchant and Dasher products, expanding fulfillment types and driving significant revenue growth.',
    url: 'https://dasher.doordash.com/en-us',
    image: '/assets/DoorDash.mp4',
    alt: 'DoorDash Dasher and merchant product design',
    loop: true,
  },
  {
    id: 6,
    title: 'Mercury',
    role: 'Product Designer',
    years: '2020–2021',
    description:
      'Drove the product and design roadmap for mobile banking, while raising the craft bar on the core banking experience.',
    url: 'https://mercury.com',
    image: '/assets/Mercury.mp4',
    alt: 'Mercury mobile banking app design',
  },
  {
    id: 7,
    title: 'Uber',
    role: 'Product Designer',
    years: '2018–2020',
    description:
      'Shipped accessible, safety-first driver products across 71 countries, from research to launch, while contributing to the design system.',
    url: 'https://www.uber.com/us/en/drive/',
    image: '/assets/Uber.mp4',
    alt: 'Uber driver Offer Card design shipped across 71 countries',
  },
  {
    id: 8,
    title: 'Alchora',
    role: 'Designer and maker',
    years: '2026',
    description: 'A music tool I designed and built. Find loops in a song, play them on pads and arrange a beat.',
    url: 'https://alchora.xyz',
    image: '/assets/Alchora.mp4',
    alt: 'Alchora on a phone: picking a loop in a song, chopping it onto 16 pads, and arranging it into a beat',
    loop: true,
  },
]
