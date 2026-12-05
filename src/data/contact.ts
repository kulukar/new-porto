import { siteConfig } from "@/data/site";
import type { ContactContent } from "@/domain/portfolio";

export const contactContent: ContactContent = {
  statusText: "Have a project in mind?",
  headingLead: "Say hi,",
  headingMuted: "and tell me\nwhat you're building.",
  description:
    "I'm open to freelance work and new opportunities. If you just want to talk about design or frontend, that's fine too.",
  ctaLabel: "Get in touch",
  ctaHref: "mailto:sarehazispanegar@gmail.com",
  emailLabel: "Or email me directly",
  email: "sarehazispanegar@gmail.com",
  socialLabel: "Find me around",
  socialLinks: [
    {
      platform: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/sarehazispanegar/",
      iconSrc: "/images/social/linkedin.webp",
      external: true,
    },
    {
      platform: "resume",
      label: "Resume",
      href: siteConfig.resumeAction.href,
      external: true,
    },
    {
      platform: "dribbble",
      label: "Dribbble",
      href: "https://dribbble.com/sarehazispanegar",
      iconSrc: "/images/social/dribbble.webp",
      external: true,
    },
    {
      platform: "behance",
      label: "Behance",
      href: "https://www.behance.net/sarehazispanegar",
      iconSrc: "/images/social/behance.webp",
      external: true,
    },
    {
      platform: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/sarehazispanegar/",
      iconSrc: "/images/social/instagram.webp",
      external: true,
    },
    {
      platform: "github",
      label: "GitHub",
      href: "https://github.com/sarehazispanegar",
      iconSrc: "/images/social/github.webp",
      external: true,
    },
  ],
  backToTopLabel: "Back to top",
  copyright: "Sareh Azis Panegar · S4Z Studio",
  backgroundSrc: "/images/work/selected-work-bg.webp",
};
