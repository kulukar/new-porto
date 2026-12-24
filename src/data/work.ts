import { groundDetectorCaseStudy } from "@/data/case-studies/ground-detector";
import { ilpCaseStudy } from "@/data/case-studies/ilp";
import { kaigoFukushishiCaseStudy } from "@/data/case-studies/kaigo-fukushishi";
import { rideIndexCaseStudy } from "@/data/case-studies/ride-index";
import { smartClassroomCaseStudy } from "@/data/case-studies/smart-classroom";
import { takumiCaseStudy } from "@/data/case-studies/takumi";
import type { SelectedWorkContent } from "@/domain/portfolio";

export const selectedWorkContent: SelectedWorkContent = {
  heading: "Selected work",
  skies: {
    day: { path: "/images/work/meadow-day", widths: [640, 1080, 1536] },
    dusk: { path: "/images/work/meadow-dusk", widths: [640, 1080, 1536] },
    night: { path: "/images/work/meadow-night", widths: [640, 1080, 1536] },
  },
  featured: [
    {
      slug: "ground-detector",
      shot: {
        image: { path: "/projects/ground-detector/shot", widths: [640, 1094] },
        width: 1094,
        height: 816,
        alt: "Ground Detector dashboard with ground event totals, trends, and the locomotives with the most events",
        kind: "window",
      },
    },
    {
      slug: "kaigo-fukushishi",
      shot: {
        image: { path: "/projects/kaigo-fukushishi/shot", widths: [640, 1080, 1404] },
        width: 1404,
        height: 1070,
        alt: "Kaigo Fukushishi app with the lesson list, home screen, and a quiz question marked right away",
        kind: "phones",
      },
    },
    {
      slug: "smart-classroom",
      shot: {
        image: { path: "/projects/smart-classroom/shot", widths: [640, 1080, 1738] },
        width: 1738,
        height: 1013,
        alt: "Smart Classroom dashboard with engine controls, gauges, and power readings",
        kind: "window",
      },
    },
  ],
  projects: [
    {
      slug: "ground-detector",
      title: "Ground Detector",
      summary:
        "Raw sensor logs became three clear statuses, so KAI's depots can see which locomotive has a ground fault.",
      shortDescription:
        "A railway monitoring dashboard for browsing ground events, opening the details of each one, and checking live system status.",
      discipline: "UI/UX · Frontend",
      contribution: "Design + frontend",
      client: "PT Machvory Digital Engineering",
      period: "Aug 2025 – Oct 2025",
      userFlowSrc: "/projects/ground-detector/user-flow.webp",
      gallery: [
        "/projects/ground-detector/Galeri1.webp",
        "/projects/ground-detector/Galeri2.webp",
        "/projects/ground-detector/Galeri3.webp",
        "/projects/ground-detector/Galeri4.webp",
      ],
      lineShot: {
        image: { path: "/projects/ground-detector/hang", widths: [480, 960] },
        width: 1094,
        height: 729,
        alt: "Ground Detector dashboard with ground event totals and monthly charts",
        kind: "window",
      },
      caseStudy: groundDetectorCaseStudy,
    },
    {
      slug: "kaigo-fukushishi",
      title: "Kaigo Fukushishi",
      summary:
        "A study app for Japan's care worker exam, with reading support for people who aren't native speakers.",
      shortDescription:
        "A mobile app for people studying for the Kaigo exam, with learning modules, quizzes, flashcards, progress tracking, and the exam schedule.",
      discipline: "UI/UX · Mobile Design",
      contribution: "Design",
      client: "PT Minori Indonesia",
      period: "2025",
      userFlowSrc: "/projects/kaigo-fukushishi/user-flow.webp",
      wireframeSrc: "/projects/kaigo-fukushishi/Wireframe.webp",
      gallery: [
        "/projects/kaigo-fukushishi/Galeri1.webp",
        "/projects/kaigo-fukushishi/Galeri2.webp",
        "/projects/kaigo-fukushishi/Galeri3.webp",
        "/projects/kaigo-fukushishi/Galeri4.webp",
      ],
      lineShot: {
        image: { path: "/projects/kaigo-fukushishi/hang", widths: [480, 960] },
        width: 1522,
        height: 1000,
        alt: "Three Kaigo Fukushishi screens: lessons, home, and a quiz question",
        kind: "phones",
      },
      caseStudy: kaigoFukushishiCaseStudy,
    },
    {
      slug: "smart-classroom",
      title: "Smart Classroom",
      summary:
        "One dashboard to run a real diesel generator in class, then replay the session to study it later.",
      shortDescription:
        "A real-time smart classroom system. It monitors the diesel generator, runs interactive lessons, and shows operational data.",
      discipline: "UI/UX · Frontend",
      contribution: "Design + frontend",
      client: "PT Machvory Digital Engineering",
      period: "Nov 2025 – Jan 2026",
      userFlowSrc: "/projects/smart-classroom/user-flow.webp",
      gallery: [
        "/projects/smart-classroom/Galeri1.webp",
        "/projects/smart-classroom/Galeri2.webp",
        "/projects/smart-classroom/Galeri3.webp",
        "/projects/smart-classroom/Galeri4.webp",
      ],
      lineShot: {
        image: { path: "/projects/smart-classroom/hang", widths: [480, 960] },
        width: 1738,
        height: 1013,
        alt: "Smart Classroom dashboard with the generator, engine controls, and gauges",
        kind: "window",
      },
      caseStudy: smartClassroomCaseStudy,
    },
    {
      slug: "ride-index",
      title: "Ride Index · KAI",
      summary:
        "Train vibration readings became comfort scores in plain words, mapped along the route.",
      shortDescription:
        "Railway monitoring for KAI: a system overview, details for each locomotive, Ride Index readings, and a heatmap view.",
      discipline: "UI/UX · Web Design",
      contribution: "Design",
      client: "PT Machvory Digital Engineering",
      period: "Oct 2025 – Nov 2025",
      userFlowSrc: "/projects/ride-index/user-flow.webp",
      gallery: [
        "/projects/ride-index/Galeri1.webp",
        "/projects/ride-index/Galeri2.webp",
        "/projects/ride-index/Galeri3.webp",
        "/projects/ride-index/Galeri4.webp",
        "/projects/ride-index/Galeri5.webp",
        "/projects/ride-index/Galeri6.webp",
        "/projects/ride-index/Galeri7.webp",
      ],
      lineShot: {
        image: { path: "/projects/ride-index/hang", widths: [480, 960] },
        width: 2115,
        height: 1410,
        alt: "Ride Index dashboard with key numbers and a map of the route across Java",
        kind: "window",
      },
      caseStudy: rideIndexCaseStudy,
    },
    {
      slug: "takumi",
      title: "Politeknik Takumi",
      summary:
        "One page template for four study programs, each with its own color.",
      shortDescription:
        "A redesign of the Politeknik Takumi website and its study program pages. I started with user research, then reworked the page structure and made it responsive.",
      discipline: "UI/UX · Web Design",
      contribution: "Design",
      client: "Politeknik Takumi",
      period: "2024",
      gallery: [
        "/projects/takumi/Galeri1.webp",
        "/projects/takumi/Galeri2.webp",
        "/projects/takumi/Galeri3.webp",
        "/projects/takumi/Galeri4.webp",
      ],
      lineShot: {
        image: { path: "/projects/takumi/hang", widths: [480, 960] },
        width: 1786,
        height: 1191,
        alt: "Politeknik Takumi homepage with students in front of the campus",
        kind: "window",
      },
      caseStudy: takumiCaseStudy,
    },
    {
      slug: "ilp",
      title: "International Language Professional",
      summary:
        "A course landing page with one clear sign-up action, made to read well on a phone.",
      shortDescription:
        "A responsive landing page for an English and Japanese language course. The main goal was making it easy to find the right course, especially on a phone.",
      discipline: "UI/UX · Web Design",
      contribution: "Design",
      client: "International Language Professional",
      period: "2025",
      lineShot: {
        image: { path: "/projects/ilp/hang", widths: [480, 960] },
        width: 1620,
        height: 1080,
        alt: "International Language Professional landing page with the sign-up button under the headline",
        kind: "window",
      },
      caseStudy: ilpCaseStudy,
    },
  ],
  redesigns: {
    heading: "My redesigns",
    description: "Made on my own, with sample data.",
    items: [
      {
        title: "Ground Detector",
        summary:
          "The locomotive became the interface: every motor sits on its own wheel, and every fault gets an owner.",
        href: "/work/ground-detector#redesign",
        shot: {
          image: {
            path: "/projects/ground-detector/hang-redesign",
            widths: [480, 960],
          },
          width: 1400,
          height: 933,
          alt: "The redesigned Ground Detector dashboard, black and white with a locomotive at the top",
          kind: "window",
        },
      },
      {
        title: "Genset Lab",
        summary:
          "Smart Classroom again, with the generator itself in the middle: every reading points at the part it comes from.",
        href: "/work/smart-classroom#redesign",
        hasDemo: true,
        shot: {
          image: {
            path: "/projects/smart-classroom/hang-redesign",
            widths: [480, 960],
          },
          width: 1440,
          height: 960,
          alt: "The redesigned Smart Classroom dashboard, pale grey with a large cutaway generator in the middle",
          kind: "window",
        },
      },
    ],
    soon: ["Drawing the first lines"],
  },
};
