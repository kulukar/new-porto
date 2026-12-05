import { kaigoFukushishiCaseStudy } from "@/data/case-studies/kaigo-fukushishi";
import type { ProcessContent } from "@/domain/portfolio";

export const processContent: ProcessContent = {
  heading: "HOW I WORK",
  description:
    "Figma first, then Next.js. Here is one project, Kaigo Fukushishi, from the first flow to the file that puts its case study on this site.",
  steps: [
    {
      number: "01",
      title: "User flow",
      body: "Sign-in to certificate, mapped as one path before any screen.",
      imageSrc: "/projects/kaigo-fukushishi/user-flow.webp",
      imageAlt:
        "Kaigo Fukushishi user flow from sign-in through lessons, practice, and assessment to a certificate",
      imageWidth: 1535,
      imageHeight: 1024,
    },
    {
      number: "02",
      title: "Wireframes",
      body: "Grey boxes for layout and hierarchy, while changes are cheap.",
      imageSrc: "/projects/kaigo-fukushishi/Wireframe.webp",
      imageAlt:
        "Grey-box wireframes of the Kaigo home screen, sign-in, and a video lesson",
      imageWidth: 2880,
      imageHeight: 1800,
    },
    {
      number: "03",
      title: "Final UI",
      body: "The same home and sign-in screens, finished in Inter and one blue.",
      imageSrc: "/projects/kaigo-fukushishi/Thumbnail.webp",
      imageAlt:
        "Final Kaigo screens: home with the exam schedule and learning progress, sign-in, and sign-up",
      imageWidth: 2880,
      imageHeight: 1800,
    },
  ],
  source: {
    label: "Open the Kaigo case study",
    href: "/work/kaigo-fukushishi",
  },
  code: {
    title: "Code",
    body: "I build the frontend too, with AI helping. This file renders the Kaigo page on this site.",
    filePath: "src/data/case-studies/kaigo-fukushishi.ts",
    exportName: "kaigoFukushishiCaseStudy",
    caseStudy: kaigoFukushishiCaseStudy,
  },
};
