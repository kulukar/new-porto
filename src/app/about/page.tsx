import type { Metadata } from "next";
import { ContactSection } from "@/components/layout/ContactSection";
import { Navbar } from "@/components/layout/Navbar";
import { aboutContent } from "@/data/about";
import { contactContent } from "@/data/contact";
import { siteConfig } from "@/data/site";
import { AboutClient } from "@/features/about/components/AboutClient";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: `About — ${siteConfig.brand.name}`,
  description:
    "About Sareh Azis Panegar, a product designer from Indonesia who also builds the frontend.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="sakuga-on-dark relative flex min-h-screen flex-col bg-charcoal-950 text-surface-0">
      <Navbar
        brand={siteConfig.brand}
        navigation={siteConfig.navigation}
        resumeAction={siteConfig.resumeAction}
        activeHref="/about"
        tone="dark"
      />

      <AboutClient
        content={aboutContent}
        resumeHref={siteConfig.resumeAction.href}
      />

      <ContactSection content={contactContent} />
    </div>
  );
}
