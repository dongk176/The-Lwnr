export const navItems = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
  { label: "NEWS", href: "/news" },
  { label: "MUSIC", href: "/music" },
  { label: "TOUR", href: "/tour" },
  { label: "STORE", href: "/store" },
  { label: "CONTACT", href: "/contact" },
] as const;

export const contactInfo = {
  inquiryLine: "For bookings, collaborations, and project inquiries",
  email: "skyfo126@naver.com",
  instagramHandle: "@the_lwnr_official",
  instagramHref: "https://www.instagram.com/the_lwnr_official",
} as const;

export const socials = [
  {
    label: "Apple Music",
    href: "https://music.apple.com/kr/artist/the-lwnr/1673631739",
    iconSrc: "/sns%20icons/apple%20music.png",
    isFallbackIcon: false,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/the_lwnr_official?igsh=MWtoYmxwY2U0aGxoMw%3D%3D&utm_source=qr",
    iconSrc: "/sns%20icons/instagram.png",
    isFallbackIcon: false,
  },
  {
    label: "Spotify",
    href: "https://open.spotify.com/artist/0yNNkhJwkQQuJnAx96tVuk?si=RHOOy96rQ6-dUCLUfzIh_w",
    iconSrc: "/sns%20icons/spotify.png",
    isFallbackIcon: false,
  },
  {
    label: "SoundCloud",
    href: "https://on.soundcloud.com/kcliaZaj3XvvwH3LpF",
    iconSrc: "/sns%20icons/soundcloud.png",
    isFallbackIcon: false,
  },
  {
    label: "Bandcamp",
    href: "https://thelwnr.bandcamp.com",
    iconSrc: "/sns%20icons/bandcamp.png",
    isFallbackIcon: false,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@_something__strange",
    iconSrc: "/sns%20icons/youtube.png",
    isFallbackIcon: false,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@the.lwnr.official",
    iconSrc: "/sns%20icons/tiktok.png",
    isFallbackIcon: false,
  },
] as const;

export const newsItems = [
  {
    date: "03 / 18 / 2026",
    title: "Seoul showcase locked",
    body: "THE NEXT ROOM GETS LOUD ON APRIL 12. LIMITED FLOOR CAPACITY.",
  },
  {
    date: "03 / 10 / 2026",
    title: 'New single "Ashline"',
    body: "OUT NOW ON EVERY MAJOR PLATFORM. TURN THE LOW END UP.",
  },
  {
    date: "02 / 27 / 2026",
    title: "Capsule merch drop",
    body: "BLACK TEES, DISTORTED PRINTS, ONE SHORT RUN. NO RESTOCK.",
  },
  {
    date: "02 / 12 / 2026",
    title: "Studio diary 01",
    body: "ANALOG SYNTHS, TAPE HISS, BROKEN AMPS. THE NEXT EP IS TAKING SHAPE.",
  },
  {
    date: "01 / 31 / 2026",
    title: "Video premiere",
    body: "THE FIRST VISUAL FOR ASHLINE DROPS AT MIDNIGHT KST.",
  },
  {
    date: "01 / 08 / 2026",
    title: "Winter rehearsal room",
    body: "NEW LIVE ARRANGEMENTS ARE IN. THE SET HITS HARDER NOW.",
  },
] as const;

export const tourDates = [
  {
    city: "SEOUL, KR",
    venue: "MUSINSA GARAGE",
    date: "APR 12, 2026",
    status: "Tickets Available",
    link: "",
  },
  {
    city: "BUSAN, KR",
    venue: "OIL TANK CULTURE HALL",
    date: "APR 26, 2026",
    status: "Few Left",
    link: "",
  },
  {
    city: "TOKYO, JP",
    venue: "SHIBUYA CLUB QUATTRO",
    date: "MAY 08, 2026",
    status: "On Sale Friday",
    link: "",
  },
  {
    city: "OSAKA, JP",
    venue: "UMEDA TRAD",
    date: "MAY 10, 2026",
    status: "Tickets Available",
    link: "",
  },
  {
    city: "TAIPEI, TW",
    venue: "LEGACY",
    date: "MAY 23, 2026",
    status: "Just Announced",
    link: "",
  },
] as const;

export const releases = [
  {
    contentType: "MUSIC",
    title: "ASHLINE",
    releaseType: "Single",
    releaseYear: 2026,
    streamingUrl: "",
    thumbnail: "",
  },
  {
    contentType: "MUSIC",
    title: "CONCRETE SAINTS",
    releaseType: "E.P",
    releaseYear: 2025,
    streamingUrl: "",
    thumbnail: "",
  },
  {
    contentType: "MUSIC",
    title: "STATIC YOUTH",
    releaseType: "Full Album",
    releaseYear: 2025,
    streamingUrl: "",
    thumbnail: "",
  },
] as const;

export const merchItems = [
  {
    name: "VOID TEE",
    price: "₩49,000",
    body: "HEAVY COTTON, OVERSIZED FIT, FRONT AND BACK DISTORTED PRINT.",
    link: "",
    image: "",
  },
  {
    name: "ASHLINE POSTER",
    price: "₩18,000",
    body: "A2 RISOGRAPH PRINT WITH FLUORO ACCENT INK AND BLACK BORDER.",
    link: "",
    image: "",
  },
  {
    name: "TOUR CAP",
    price: "₩39,000",
    body: "UNSTRUCTURED BLACK CAP WITH LOW PROFILE EMBROIDERY.",
    link: "",
    image: "",
  },
] as const;

export const homeContentDefaults = {
  heroTitleLine1: "THE",
  heroTitleLine2: "LWNR",
  heroCopy: "Beauty drawn through distorted noise.",
  aboutKicker: "ABOUT THE BAND",
  aboutLogoSrc: "/logo/home%20about%20logo.png",
  aboutBody1: "THE LWNR layers lyrical beauty over powerful, textured sound.",
  aboutBody2:
    "Led by Korean guitarist and singer-songwriter Yoon Seongwon, THE LWNR is a one-man rock project exploring a wide sonic spectrum from hard rock and industrial metal to alternative rock and nu-gaze.",
  aboutBody3:
    "Through rough yet delicate sound textures, the project expresses personal conflict, longing, introspection, and emotional tension, turning fragments of everyday emotion into immersive soundscapes.",
  newsSectionTitle: "TOUR",
} as const;

export const aboutDetailCards = [
  {
    eyebrow: "WHO THEY ARE",
    title: "BUILT FOR LIVE ROOMS.",
    body: "THE LWNR writes music that feels architectural: rigid drums, abrasive guitars, exposed bass, and vocals that sound like they were forced through concrete.",
  },
  {
    eyebrow: "WHAT THEY SOUND LIKE",
    title: "TENSION, WEIGHT, RELEASE.",
    body: "The project sits between post-punk, noise rock, industrial pop, and large-scale festival choruses. Minimal ornament. Maximum impact.",
  },
  {
    eyebrow: "WHY THE LOOK MATTERS",
    title: "BLACK, BONE, ACID GREEN.",
    body: "The visual language mirrors the music: oversized typography, hard borders, grain, motion blur, and a refusal to look soft.",
  },
] as const;

export const pageHeroDefaults = {
  about: {
    eyebrow: "ABOUT / IDENTITY / ORIGIN",
    title: "ABOUT THE LWNR",
    description:
      "A Seoul-based band pushing post-punk, industrial rhythm, and blunt-force hooks into one stripped visual and sonic identity.",
    image: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=1600&q=80",
  },
  news: {
    eyebrow: "NEWS / UPDATES / RELEASES",
    title: "LATEST NEWS",
    description: "Announcements, drops, rehearsals, and anything worth turning up.",
    image: "https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=1600&q=80",
  },
  music: {
    eyebrow: "MUSIC / STREAM / CATALOG",
    title: "NEW RECORDS",
    description: "Singles, EPs, and live captures built for speakers that can take a hit.",
    image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1600&q=80",
  },
  tour: {
    eyebrow: "TOUR / LIVE / TICKETS",
    title: "TOUR DATES",
    description: "Upcoming rooms, club dates, and the next chance to hear the set at full volume.",
    image: "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1600&q=80",
  },
  store: {
    eyebrow: "STORE / MERCH / CAPSULE",
    title: "STORE DROP",
    description: "A tight merch capsule built to match the band: black, heavy, and blunt.",
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1600&q=80",
  },
  contact: {
    eyebrow: "CONTACT / BOOKINGS / COLLABORATIONS",
    title: "CONTACT",
    description: "For bookings, collaborations, and project inquiries, reach out directly.",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1600&q=80",
  },
} as const;

export type PageHeroKey = keyof typeof pageHeroDefaults;
