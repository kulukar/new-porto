import type { Metadata } from "next";
import { ContactSection } from "@/components/layout/ContactSection";
import { DaypartSync } from "@/components/layout/DaypartSync";
import { Navbar } from "@/components/layout/Navbar";
import { InlineScript } from "@/components/ui/InlineScript";
import { aboutContent } from "@/data/about";
import { contactContent } from "@/data/contact";
import { siteConfig } from "@/data/site";
import { KiteScene } from "@/features/about/components/KiteScene";
import { ThinkingSection } from "@/features/about/components/ThinkingSection";
import { daypartScript } from "@/lib/daypart";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: `About — ${siteConfig.brand.name}`,
  description:
    "About Sareh Azis Panegar, a product designer from Indonesia who also builds the frontend.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-charcoal-950">
      <InlineScript html={daypartScript} />
      <DaypartSync />
      <Navbar
        brand={siteConfig.brand}
        navigation={siteConfig.navigation}
        resumeAction={siteConfig.resumeAction}
        activeHref="/about"
      />
      <main className="kite-page relative isolate flex-1 overflow-clip">
        <KiteScene content={aboutContent} />
        <ThinkingSection
          heading={aboutContent.thinkingHeading}
          principles={aboutContent.principles}
        />
        <div
          aria-hidden="true"
          className="work-sky-bottom pointer-events-none absolute inset-x-0 bottom-0 -z-1 h-80"
        />
      </main>
      <div className="footer-after-meadow">
        <ContactSection content={contactContent} />
      </div>
    </div>
  );
}
