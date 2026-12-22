import type { AboutContent } from "@/domain/portfolio";

export const aboutContent: AboutContent = {
  statusText: "Product Designer · PT HoLink Solusi Digital",
  heading: "A little about me",
  leadStart: "I'm Sareh Azis Panegar,",
  leadMuted:
    "a product designer from Indonesia who also writes the frontend, with AI helping out.",
  bio: "I like being involved from the first wireframe until the code is live. That covers research, user flows, the design system, and the React components. When the same person designs and builds, less gets lost in the handoff.",
  portraitSrc: "/images/about/karakter-casual.webp",
  portraitAlt:
    "Full-body illustration of Sareh Azis Panegar in a blue jacket, smiling and making a peace sign",
  thoughts: [
    "Hey, thanks for stopping by.",
    "Figma first, then Next.js.",
    "Scroll down to see where I've worked.",
  ],
  workHeading: "Where I've worked",
  workLead:
    "Six roles so far, across SaaS, railway monitoring, mobile learning, and university websites.",
  experiences: [
    {
      id: "holink",
      step: "01",
      shortLabel: "HoLink",
      period: "2026 – Present",
      isCurrent: true,
      role: "Product Designer",
      company: "PT HoLink Solusi Digital",
      initial: "H",
      layoutKind: "pillars",
      summary:
        "I design and improve HoLink's digital products, from early research to the final UI.",
      highlights: [
        {
          label: "Product Discovery",
          text: "Going through the product's features to find what could work better for users.",
        },
        {
          label: "UX Research & Analysis",
          text: "Reviewing the current user flows, finding where people get stuck, and using that to decide what to fix.",
        },
        {
          label: "User Flow & Wireframing",
          text: "Mapping user flows and sketching wireframes before any UI gets designed.",
        },
        {
          label: "UI Design",
          text: "Designing and polishing screens so they stay consistent and match what the product needs.",
        },
        {
          label: "Design Collaboration",
          text: "Working with the product and dev teams to turn requirements into designs they can actually build.",
        },
      ],
    },
    {
      id: "takumi-freelance",
      step: "02",
      shortLabel: "Takumi UBM",
      period: "2026 · Freelance",
      role: "Freelance UI/UX Designer",
      company: "Politeknik Takumi",
      initial: "P",
      layoutKind: "pillars",
      summary:
        "Designing digital products for Politeknik Takumi’s UBM and Training Center.",
      highlights: [
        {
          label: "Research & Interviews",
          text: "Interviewing users and stakeholders to understand how they work today and what slows them down.",
        },
        {
          label: "Flows & Wireframes",
          text: "Turning what came out of the research into user flows, wireframes, and UI.",
        },
        {
          label: "Tailored Product UI",
          text: "Designing screens around what UBM and Training Center users actually need.",
        },
        {
          label: "Stakeholder Alignment",
          text: "Checking design directions with stakeholders early, so the solution fits how the organization works.",
        },
        {
          label: "Design Documentation",
          text: "Writing down requirements, research findings, and design decisions so the next phase doesn't start from zero.",
        },
      ],
    },
    {
      id: "machvory",
      step: "03",
      shortLabel: "Machvory",
      period: "Aug 2025 – Jan 2026",
      role: "UI/UX Designer & Frontend Developer",
      company: "PT Machvory Digital Engineering",
      initial: "P",
      layoutKind: "projects",
      summary:
        "Designed and built the frontend for three projects: two railway monitoring systems and a smart classroom.",
      highlights: [
        {
          label: "Smart Classroom",
          period: "Nov 2025 – Jan 2026",
          text: "Designed the UI for a real-time smart classroom system: diesel generator monitoring, interactive lessons, and operational data.",
        },
        {
          label: "Ride Index · KAI",
          period: "Oct 2025 – Nov 2025",
          text: "Designed railway monitoring for KAI, with a system overview, per-locomotive details, Ride Index data, and a heatmap.",
        },
        {
          label: "Ground Detector",
          period: "Aug 2025 – Oct 2025",
          text: "Designed a railway monitoring system for browsing ground events, their details, monitoring data, and system status.",
        },
      ],
    },
    {
      id: "minori",
      step: "04",
      shortLabel: "Minori",
      period: "2025",
      role: "UI/UX Designer",
      company: "PT Minori Indonesia",
      initial: "P",
      layoutKind: "pillars",
      summary:
        "Designed a mobile app that helps people study for the Kaigo exam.",
      highlights: [
        {
          label: "Learning Modules",
          text: "Screens for finding and moving through the study material.",
        },
        {
          label: "Quizzes & Flashcards",
          text: "Quizzes and flashcards for practice and review.",
        },
        {
          label: "Progress Tracking",
          text: "A progress view so learners can see how far they've gotten.",
        },
        {
          label: "Exam Schedules",
          text: "Exam dates in one place that's easy to find.",
        },
      ],
    },
    {
      id: "ilp",
      step: "05",
      shortLabel: "ILP",
      period: "2025 · Freelance",
      role: "Freelance UI/UX Designer",
      company: "International Language Professional",
      initial: "I",
      layoutKind: "pillars",
      summary:
        "Designed a responsive landing page for an English and Japanese language course, with clear info that reads well on any device.",
      highlights: [
        {
          label: "User Flow",
          text: "Mapped the path a prospective student takes through the page.",
        },
        {
          label: "Information Architecture",
          text: "Organized the content so course info is easier to find.",
        },
        {
          label: "Responsive Design",
          text: "Designed mobile layouts that stay readable and easy to use on small screens.",
        },
      ],
    },
    {
      id: "takumi-redesign",
      step: "06",
      shortLabel: "Takumi Web",
      period: "2024",
      role: "UI/UX Designer",
      company: "Politeknik Takumi",
      initial: "P",
      layoutKind: "pillars",
      summary:
        "Redesigned the Politeknik Takumi website and study program pages: user research first, then the page structure, then a responsive UI.",
      highlights: [
        {
          label: "User Research",
          text: "Looked into what users needed from the site before changing anything.",
        },
        {
          label: "Wireframing",
          text: "Wireframed each page to settle the structure and content order.",
        },
        {
          label: "Responsive Layouts",
          text: "Designed layouts for different screen sizes.",
        },
        {
          label: "Interface Design",
          text: "Polished the final UI so the pages feel clearer and more consistent.",
        },
      ],
    },
  ],
};
