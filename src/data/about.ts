import type { AboutContent } from "@/domain/portfolio";

export const aboutContent: AboutContent = {
  heading: "I'm Sareh. I hold the string from sketch to live code.",
  intro:
    "Product designer from Indonesia. I design in Figma, then build the frontend with AI helping.",
  characterSrc: "/images/about/kite-flyer.webp",
  characterAlt:
    "Illustration of Sareh Azis Panegar in a blue jacket on a meadow hill, leaning back with eyes shut and teeth clenched, pulling the strings hand over hand, holding on to five kites that pull toward the sky",
  workHeading: "Each kite is a place I've worked.",
  workplaces: [
    {
      id: "holink",
      company: "HoLink",
      role: "Product Designer",
      period: "2026 to now",
      note: "Digital products, from early research to the final UI.",
      caseStudies: [],
      kite: {
        src: "/images/about/kite-holink.webp",
        colors: ["#2b56d8", "#f7c948"],
      },
    },
    {
      id: "machvory",
      company: "Machvory",
      role: "UI/UX Designer & Frontend Developer",
      period: "Aug 2025 to Jan 2026",
      note: "Two railway monitoring systems and a smart classroom.",
      caseStudies: [
        { slug: "ground-detector", label: "Ground Detector" },
        { slug: "ride-index", label: "Ride Index" },
        { slug: "smart-classroom", label: "Smart Classroom" },
      ],
      kite: {
        src: "/images/about/kite-machvory.webp",
        colors: ["#d8482f", "#fbe6c2"],
      },
    },
    {
      id: "takumi",
      company: "Politeknik Takumi",
      role: "UI/UX Designer",
      period: "2024, again in 2026",
      note: "The website first, then freelance for UBM and the Training Center.",
      caseStudies: [{ slug: "takumi", label: "Website redesign" }],
      kite: {
        src: "/images/about/kite-takumi.webp",
        colors: ["#1f9a86", "#f6f0d8"],
      },
    },
    {
      id: "minori",
      company: "Minori",
      role: "UI/UX Designer",
      period: "2025",
      note: "A mobile app for studying for the Kaigo exam.",
      caseStudies: [{ slug: "kaigo-fukushishi", label: "Kaigo Fukushishi" }],
      kite: {
        src: "/images/about/kite-minori.webp",
        colors: ["#e8604c", "#f9c25a"],
      },
    },
    {
      id: "ilp",
      company: "ILP",
      role: "Freelance UI/UX Designer",
      period: "2025",
      note: "A landing page for an English and Japanese course.",
      caseStudies: [{ slug: "ilp", label: "Landing page" }],
      kite: {
        src: "/images/about/kite-ilp.webp",
        colors: ["#7a55c7", "#bfe3f5"],
      },
    },
  ],
  thinkingHeading: "How I think",
  principles: [
    {
      title: "Fewer things to learn",
      body: "Every locomotive is Normal, Grounded, or Offline. The same three labels show up on every screen, so you only learn them once.",
      caseStudy: { slug: "ground-detector", label: "Ground Detector" },
    },
    {
      title: "Say it in words",
      body: "A ride index of 3.25 means little to most people, so every score comes with a plain label.",
      caseStudy: { slug: "ride-index", label: "Ride Index" },
    },
    {
      title: "Keep the risky part in sight",
      body: "With a real engine running, the emergency stop can't be tucked away in a menu.",
      caseStudy: { slug: "smart-classroom", label: "Smart Classroom" },
    },
  ],
  meadow: {
    day: { path: "/images/work/meadow-day", widths: [640, 1080, 1536] },
    night: { path: "/images/work/meadow-night", widths: [640, 1080, 1536] },
  },
};
