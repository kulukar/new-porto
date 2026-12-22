import type { HeroContent } from "@/domain/portfolio";

export const heroContent: HeroContent = {
  title: "Nothing lost between design and code.",
  description:
    "Product designer from Indonesia who also builds the frontend with AI.\nFewer handoffs, so what I design is what ships.",
  artwork: {
    width: 1536,
    height: 2730,
    sky: {
      path: "/images/hero/hero-sky-cloudy",
      widths: [640, 1080, 1536],
      placeholder:
        "data:image/webp;base64,UklGRsAAAABXRUJQVlA4ILQAAAAwBACdASoQABwAPrVInkmnJCKhMAgA4BaJbACdL1yBeMbumBMJUXqj2AAA+dhw7eWPdXHqw33odTy+1sq9ePtesRxmjNpa2XkqY0kQibMYlwnll/nkiEMmtbfmiD6lvk8TomXbZv/CseA9+YF8wfgJGA3mtF0Khe8QnDRb/a/VCB2J2/NAgzvZTOZAQ4avS7QBCaTIG9CKSDkKiuU2t8tzruCzPwoFzhZHIX5tNO/YF+ugAAA=",
    },
    skyRimSrc: "/images/hero/hero-sky-rim.webp",
    meadow: { path: "/images/hero/hero-meadow", widths: [640, 1080, 1536] },
    trees: { path: "/images/hero/hero-trees", widths: [400, 788] },
    treesBox: { left: 48.7, top: 43.15, width: 51.3, height: 17.11 },
    characterSrc: "/images/hero/hero-character.webp",
    characterAlt:
      "Illustrated portrait of Sareh Azis Panegar standing and making a peace sign in a sunlit green meadow",
    characterHoverSrc: "/images/hero/hero-character-wave.webp",
    characterHoverAlt:
      "Illustrated portrait of Sareh Azis Panegar smiling and waving in a sunlit green meadow",
  },
  greeting: {
    id: "greeting",
    message: "Hi, I'm Sareh. Click me!",
  },
  moodReactions: {
    day: { id: "mood-day", message: "Good day for a walk." },
    night: { id: "mood-night", message: "Still up? Me too." },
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
      id: "flowers",
      message: "Click the grass. Something might grow.",
    },
    {
      id: "resume",
      message: "Resume's up top if you're curious.",
    },
    {
      id: "work",
      message: "Want to see my work?",
      href: "/work",
    },
  ],
};
