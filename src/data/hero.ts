import type { HeroContent } from "@/domain/portfolio";

export const heroContent: HeroContent = {
  title: "SAREH AZIS PANEGAR",
  description:
    "Product designer based in Indonesia. I design in Figma and build the frontend myself, with AI helping, so less gets lost between design and code.",
  artwork: {
    width: 1536,
    height: 2730,
    sky: {
      path: "/images/hero/hero-sky",
      widths: [640, 1080, 1536],
      placeholder:
        "data:image/webp;base64,UklGRsAAAABXRUJQVlA4ILQAAAAwBACdASoQABwAPrVInkmnJCKhMAgA4BaJbACdL1yBeMbumBMJUXqj2AAA+dhw7eWPdXHqw33odTy+1sq9ePtesRxmjNpa2XkqY0kQibMYlwnll/nkiEMmtbfmiD6lvk8TomXbZv/CseA9+YF8wfgJGA3mtF0Khe8QnDRb/a/VCB2J2/NAgzvZTOZAQ4avS7QBCaTIG9CKSDkKiuU2t8tzruCzPwoFzhZHIX5tNO/YF+ugAAA=",
    },
    meadow: { path: "/images/hero/hero-meadow", widths: [640, 1080, 1536] },
    trees: { path: "/images/hero/hero-trees", widths: [400, 788] },
    treesBox: { left: 48.7, top: 43.15, width: 51.3, height: 17.11 },
    characterSrc: "/images/hero/hero-character.webp",
    characterAlt:
      "Illustrated portrait of Sareh Azis Panegar sitting in a sunlit green meadow",
    characterHoverSrc: "/images/hero/hero-character-wave.webp",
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
