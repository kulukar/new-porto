import type { SiteConfig } from "@/domain/navigation";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteConfig: SiteConfig = {
  url: resolveSiteUrl(),
  brand: {
    name: "Sareh Azis Panegar",
    subtitle: "Product Designer ( doing frontend with AI )",
    logoSrc: "/logo/logo.webp",
    inkLogoSrc: "/logo/logo-ink.webp",
    logoAlt: "Sareh Azis Panegar logo",
  },
  title: "Sareh Azis Panegar — Product Designer & Frontend Developer",
  description:
    "Product designer based in Indonesia. I design in Figma and build the frontend myself, with AI helping, so less gets lost between design and code.",
  navigation: [
    { label: "Home", href: "/" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "#contact" },
  ],
  resumeAction: {
    label: "Resume",
    href: "https://drive.google.com/file/d/14dUht8mhHnR39BesTRPwbrPybv1dcV-L/view?usp=sharing",
    external: true,
  },
};
