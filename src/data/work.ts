import { groundDetectorCaseStudy } from "@/data/case-studies/ground-detector";
import { ilpCaseStudy } from "@/data/case-studies/ilp";
import { kaigoFukushishiCaseStudy } from "@/data/case-studies/kaigo-fukushishi";
import { rideIndexCaseStudy } from "@/data/case-studies/ride-index";
import { smartClassroomCaseStudy } from "@/data/case-studies/smart-classroom";
import { takumiCaseStudy } from "@/data/case-studies/takumi";
import type { SelectedWorkContent } from "@/domain/portfolio";

export const selectedWorkContent: SelectedWorkContent = {
  heading: "SELECTED WORK",
  backgroundSrc: "/images/work/selected-work-bg.webp",
  projects: [
    {
      slug: "ground-detector",
      title: "Ground Detector",
      shortDescription:
        "A railway monitoring dashboard for browsing ground events, opening the details of each one, and checking live system status.",
      discipline: "UI/UX · Frontend",
      client: "PT Machvory Digital Engineering",
      period: "Aug 2025 – Oct 2025",
      imageSrc: "/projects/ground-detector/Thumbnail.webp",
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
      imageSrc: "/projects/smart-classroom/Thumbnail.webp",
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
      imageSrc: "/projects/ride-index/Thumbnail.webp",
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
      imageSrc: "/projects/kaigo-fukushishi/Thumbnail.webp",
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
      imageSrc: "/projects/ilp/Thumbnail.webp",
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
      imageSrc: "/projects/takumi/Thumbnail.webp",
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
