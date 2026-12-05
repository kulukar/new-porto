import type { HeroContent } from "@/domain/portfolio";

export const heroContent: HeroContent = {
  title: "SAREH AZIS PANEGAR",
  description:
    "Product designer based in Indonesia. I design in Figma and build the frontend myself, with AI helping, so less gets lost between design and code.",
  artwork: {
    backgroundSrc: "/images/hero/hero-background.png",
    characterSrc: "/images/hero/hero-karakter.png",
    characterAlt:
      "Illustrated portrait of Sareh Azis Panegar sitting in a sunlit green meadow",
    characterHoverSrc: "/images/hero/hero-karakter-2.png",
    characterHoverAlt:
      "Illustrated portrait of Sareh Azis Panegar smiling and waving in a sunlit green meadow",
  },
  thoughts: [
    {
      id: "grass",
      message: "Touch grass? Already on it.",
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
