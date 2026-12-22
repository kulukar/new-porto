import type { ContactContent } from "@/domain/portfolio";

export const contactContent: ContactContent = {
  heading: "Say hi, and tell me what you're building.",
  description:
    "I'm open to freelance work and new opportunities. If you just want to talk about design or frontend, that's fine too.",
  email: "sarehazispanegar@gmail.com",
  socialLabel: "Find me around",
  socialLinks: [
    {
      platform: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/sarehazispanegar/",
    },
    {
      platform: "dribbble",
      label: "Dribbble",
      href: "https://dribbble.com/sarehazispanegar",
    },
    {
      platform: "behance",
      label: "Behance",
      href: "https://www.behance.net/sarehazispanegar",
    },
    {
      platform: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/sarehazispanegar/",
    },
    {
      platform: "github",
      label: "GitHub",
      href: "https://github.com/sarehazispanegar",
    },
  ],
  copyright: "Sareh Azis Panegar",
  sky: { path: "/images/work/meadow-night", widths: [640, 1080, 1536] },
};
