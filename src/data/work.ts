import { groundDetectorCaseStudy } from "@/data/case-studies/ground-detector";
import { ilpCaseStudy } from "@/data/case-studies/ilp";
import { kaigoFukushishiCaseStudy } from "@/data/case-studies/kaigo-fukushishi";
import { rideIndexCaseStudy } from "@/data/case-studies/ride-index";
import { smartClassroomCaseStudy } from "@/data/case-studies/smart-classroom";
import { takumiCaseStudy } from "@/data/case-studies/takumi";
import { projectCover } from "@/data/covers";
import type { SelectedWorkContent } from "@/domain/portfolio";

export const selectedWorkContent: SelectedWorkContent = {
  heading: "Selected work",
  backgroundSrc: "/images/work/selected-work-bg.webp",
  painting: {
    path: "/images/work/meadow-day",
    widths: [640, 1080, 1536],
  },
  featured: [
    {
      slug: "ground-detector",
      summary:
        "Raw sensor logs became three clear statuses, so KAI's depots can see which locomotive has a ground fault.",
      panel: { path: "/images/work/panel-dusk", widths: [640, 1200] },
      shot: {
        image: { path: "/projects/ground-detector/card", widths: [640, 1094] },
        width: 1094,
        height: 816,
        alt: "Ground Detector dashboard with ground event totals, trends, and the locomotives with the most events",
        kind: "window",
      },
    },
    {
      slug: "kaigo-fukushishi",
      summary:
        "A study app for Japan's care worker exam, with reading support for people who aren't native speakers.",
      panel: { path: "/images/work/panel-sky", widths: [640, 1200] },
      shot: {
        image: { path: "/projects/kaigo-fukushishi/card", widths: [640, 1080, 1404] },
        width: 1404,
        height: 1070,
        alt: "Kaigo Fukushishi app with the lesson list, home screen, and a quiz question marked right away",
        kind: "phones",
      },
    },
    {
      slug: "smart-classroom",
      summary:
        "One dashboard to run a real diesel generator in class, then replay the session to study it later.",
      panel: { path: "/images/work/panel-meadow", widths: [640, 1200] },
      shot: {
        image: { path: "/projects/smart-classroom/card", widths: [640, 1080, 1738] },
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
      shortDescription:
        "A railway monitoring dashboard for browsing ground events, opening the details of each one, and checking live system status.",
      discipline: "UI/UX · Frontend",
      client: "PT Machvory Digital Engineering",
      period: "Aug 2025 – Oct 2025",
      cover: projectCover("ground-detector"),
      imageAlt:
        "Ground Detector railway monitoring interface displaying ground events and system status",
      userFlowSrc: "/projects/ground-detector/user-flow.webp",
      gallery: [
        "/projects/ground-detector/Galeri1.webp",
        "/projects/ground-detector/Galeri2.webp",
        "/projects/ground-detector/Galeri3.webp",
        "/projects/ground-detector/Galeri4.webp",
      ],
      caseStudy: groundDetectorCaseStudy,
    },
    {
      slug: "smart-classroom",
      title: "Smart Classroom",
      shortDescription:
        "A real-time smart classroom system. It monitors the diesel generator, runs interactive lessons, and shows operational data.",
      discipline: "UI/UX · Frontend",
      client: "PT Machvory Digital Engineering",
      period: "Nov 2025 – Jan 2026",
      cover: projectCover("smart-classroom"),
      imageAlt:
        "Smart Classroom real-time monitoring and interactive learning web interface",
      userFlowSrc: "/projects/smart-classroom/user-flow.webp",
      gallery: [
        "/projects/smart-classroom/Galeri1.webp",
        "/projects/smart-classroom/Galeri2.webp",
        "/projects/smart-classroom/Galeri3.webp",
        "/projects/smart-classroom/Galeri4.webp",
      ],
      caseStudy: smartClassroomCaseStudy,
    },
    {
      slug: "ride-index",
      title: "Ride Index · KAI",
      shortDescription:
        "Railway monitoring for KAI: a system overview, details for each locomotive, Ride Index readings, and a heatmap view.",
      discipline: "UI/UX · Frontend",
      client: "PT Machvory Digital Engineering",
      period: "Oct 2025 – Nov 2025",
      cover: projectCover("ride-index"),
      imageAlt:
        "Ride Index KAI railway monitoring dashboard with locomotive telemetry and heatmap views",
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
      caseStudy: rideIndexCaseStudy,
    },
    {
      slug: "kaigo-fukushishi",
      title: "Kaigo Fukushishi",
      shortDescription:
        "A mobile app for people studying for the Kaigo exam, with learning modules, quizzes, flashcards, progress tracking, and the exam schedule.",
      discipline: "UI/UX · Mobile Design",
      client: "PT Minori Indonesia",
      period: "2025",
      cover: projectCover("kaigo-fukushishi"),
      imageAlt:
        "Kaigo Fukushishi mobile learning application screens for training modules and exam prep",
      userFlowSrc: "/projects/kaigo-fukushishi/user-flow.webp",
      wireframeSrc: "/projects/kaigo-fukushishi/Wireframe.webp",
      gallery: [
        "/projects/kaigo-fukushishi/Galeri1.webp",
        "/projects/kaigo-fukushishi/Galeri2.webp",
        "/projects/kaigo-fukushishi/Galeri3.webp",
        "/projects/kaigo-fukushishi/Galeri4.webp",
      ],
      caseStudy: kaigoFukushishiCaseStudy,
    },
    {
      slug: "ilp",
      title: "International Language Professional",
      shortDescription:
        "A responsive landing page for an English and Japanese language course. The main goal was making it easy to find the right course, especially on a phone.",
      discipline: "UI/UX · Web Design",
      client: "International Language Professional",
      period: "2025",
      cover: projectCover("ilp"),
      imageAlt:
        "International Language Professional responsive language course landing page design",
      caseStudy: ilpCaseStudy,
    },
    {
      slug: "takumi",
      title: "Politeknik Takumi",
      shortDescription:
        "A redesign of the Politeknik Takumi website and its study program pages. I started with user research, then reworked the page structure and made it responsive.",
      discipline: "UI/UX · Web Design",
      client: "Politeknik Takumi",
      period: "2024",
      cover: projectCover("takumi"),
      imageAlt:
        "Politeknik Takumi redesigned university website and study program pages",
      gallery: [
        "/projects/takumi/Galeri1.webp",
        "/projects/takumi/Galeri2.webp",
        "/projects/takumi/Galeri3.webp",
        "/projects/takumi/Galeri4.webp",
      ],
      caseStudy: takumiCaseStudy,
    },
  ],
};
