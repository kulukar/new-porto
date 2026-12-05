import type { HeroContent } from "@/domain/portfolio";

export const heroContent: HeroContent = {
  title: "SAREH AZIS PANEGAR",
  description:
    "Product designer based in Indonesia. I design in Figma and build the frontend myself, with AI helping, so less gets lost between design and code.",
  artwork: {
    skySrc: "/images/hero/hero-sky.webp",
    width: 1536,
    height: 2730,
    groundSrc: "/images/hero/hero-meadow.webp",
    treesSrc: "/images/hero/hero-trees.webp",
    treesBox: { left: 48.7, top: 43.15, width: 51.3, height: 17.11 },
    characterSrc: "/images/hero/hero-karakter.webp",
    characterAlt:
      "Illustrated portrait of Sareh Azis Panegar sitting in a sunlit green meadow",
    characterHoverSrc: "/images/hero/hero-karakter-2.webp",
    characterHoverAlt:
      "Illustrated portrait of Sareh Azis Panegar smiling and waving in a sunlit green meadow",
  },
  thoughts: [
    {
      id: "grass",
      message: "Touch grass? Already on it.",
    },
    {
      id: "flowers",
      message: "Click the grass. Something might grow.",
    },
    {
      id: "craft",
      message: "Figma to code, same hands.",
    },
    {
      id: "resume",
      message: "Resume's up top if you're curious.",
    },
  ],
};
