import type { PlaygroundContent, ResponsiveImageSet } from "@/domain/portfolio";

function screen(name: string): ResponsiveImageSet {
  return { path: `/images/playground/${name}`, widths: [640, 1080, 1550] };
}

export const playgroundContent: PlaygroundContent = {
  heading: "Playground",
  description:
    "Personal concepts, shown on a screen in the field. Pick one to watch.",
  meadow: { path: "/images/work/meadow-night", widths: [640, 1080, 1536] },
  characterSrc: "/images/hero/hero-character.webp",
  experiments: [
    {
      id: "forma",
      title: "Forma",
      description:
        "A website where furniture designers and makers can show their work and get found by clients. Six screens, including a sofa customizer.",
      screens: [
        {
          image: screen("forma-1"),
          alt: "Forma home page with a dining room photo and a small sofa customizer",
        },
        {
          image: screen("forma-2"),
          alt: "Forma page about one sofa, with its upholstery colors",
        },
        {
          image: screen("forma-3"),
          alt: "Forma page showing the same furniture arranged three ways in one room",
        },
        {
          image: screen("forma-4"),
          alt: "Forma material library, from matte charcoal to natural oak",
        },
        {
          image: screen("forma-5"),
          alt: "Forma page comparing two furnished rooms",
        },
        {
          image: screen("forma-6"),
          alt: "Forma closing page that invites visitors into the design studio",
        },
      ],
    },
    {
      id: "avera",
      title: "Avera",
      description:
        "A finance dashboard concept with a cash position overview and an upcoming schedule. I built a small design system for it first, so every screen uses the same components.",
      screens: [
        {
          image: screen("avera"),
          alt: "Avera dashboard with today's tasks, a cash position chart, and the payment schedule",
        },
      ],
    },
    {
      id: "kanso",
      title: "Kanso",
      description:
        "A productivity app and its landing page. Kanso is Japanese for simplicity, so each screen only shows what it needs: your tasks and your progress.",
      screens: [
        {
          image: screen("kanso"),
          alt: "Kanso landing page explaining task lists and project progress",
        },
      ],
    },
  ],
};
