export const yogaContent = {
  location: 'San Francisco',
  headline: 'Shawn Jr teaches yoga with presence and care',
  teaching: [
    { label: 'Folk', href: 'https://folksf.com/' },
    { label: 'HAUM', href: 'https://www.haumstudios.com/' },
    { label: 'Arise', href: 'https://www.arise.yoga/' },
  ],
  /** The footer's "Current read" column. */
  reading: [
    { label: 'Yoga of the Subtle Body', href: 'https://www.penguinrandomhouse.com/books/231532/yoga-of-the-subtle-body-by-tias-little/' },
  ],
  teachers: [
    { label: 'Martin Scott', href: 'https://www.martinyoga.com' },
    { label: 'Ro Grace', href: 'https://youropeah.wixsite.com/europagrace' },
    { label: 'Saeeda Hafiz', href: 'https://www.saeedahafiz.com' },
  ],
  instagram: 'https://www.instagram.com/shawnjr.yoga',
  about: {
    title: 'Equanimity of mind is Yoga',
    photo: '/assets/yoga-about.jpg',
    /** Plain text, with a link or a book title where one is needed. */
    bio: [
      "Shawn Jr completed Folk's 200 and 300 hour trainings with lead instructor ",
      { text: 'Martin Scott', href: 'https://www.martinyoga.com' },
      ". Folk's program was heavily influenced by ",
      { text: 'The Heart of Yoga', title: true },
      " by T.K.V. Desikachar, who carried forward the teachings of his father, Tirumalai Krishnamacharya. Shawn's classes are rooted in breath, self-awareness, and meeting students where they are in their practice.",
    ] as (string | { text: string; href?: string; title?: boolean })[],
  },
}
