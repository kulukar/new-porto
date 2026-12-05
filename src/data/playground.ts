import type { PlaygroundContent } from "@/domain/portfolio";

export const playgroundContent: PlaygroundContent = {
  heading: "PLAYGROUND",
  description:
    "Personal UI concepts and experiments. Drag or zoom the canvas, and click a screen to see it up close.",
  experiments: [
    {
      id: "avera",
      frameLabel: "Avera",
      category: "Digital Product Concept",
      title: "Avera",
      description:
        "A finance dashboard concept with a cash position overview and an upcoming schedule. I built a small design system for it first, so every screen uses the same components.",
      images: ["/images/experiments/avera.webp"],
      imageAlt:
        "Avera web application UI showing financial dashboard overview, cash position chart, and upcoming schedule",
      aspect: "16/10",
      dimensions: "3200 × 2000",
      initialX: 16,
      initialY: 36,
      width: 380,
    },
    {
      id: "kanso",
      frameLabel: "Kanso",
      category: "Product Exploration",
      title: "Kanso",
      description:
        "A productivity app and its landing page. Kanso is Japanese for simplicity, so each screen only shows what it needs: your tasks and your progress.",
      images: ["/images/experiments/kanso.webp"],
      imageAlt:
        "Kanso productivity web app and landing page UI showing clean task management cards and progress bars",
      aspect: "16/10",
      dimensions: "3200 × 2000",
      initialX: 428,
      initialY: 142,
      width: 380,
    },
    {
      id: "forma",
      frameLabel: "Forma",
      category: "Marketplace Concept · 6 Screens",
      title: "Forma",
      description:
        "A website where furniture designers and makers can show their work and get found by clients. Six screens, including a sofa customizer.",
      images: [
        "/images/experiments/forma-1.webp",
        "/images/experiments/forma-2.webp",
        "/images/experiments/forma-3.webp",
        "/images/experiments/forma-4.webp",
        "/images/experiments/forma-5.webp",
        "/images/experiments/forma-6.webp",
      ],
      imageAlt:
        "Forma website showcase for furniture designers and makers featuring interior landing views and tactile sofa customization",
      aspect: "4/3",
      dimensions: "3200 × 2400",
      initialX: 840,
      initialY: 28,
      width: 360,
    },
  ],
};
