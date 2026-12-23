import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { ContactSection } from "@/components/layout/ContactSection";
import { InlineScript } from "@/components/ui/InlineScript";
import { contactContent } from "@/data/contact";
import { heroContent } from "@/data/hero";
import { playgroundContent } from "@/data/playground";
import { processContent } from "@/data/process";
import { siteConfig } from "@/data/site";
import { selectedWorkContent } from "@/data/work";
import { HeroSection } from "@/features/home/components/HeroSection";
import { KiteSplash } from "@/features/home/components/KiteSplash";
import { PlaygroundSection } from "@/features/home/components/PlaygroundSection";
import { ProcessSection } from "@/features/home/components/ProcessSection";
import { SelectedWorkSection } from "@/features/home/components/SelectedWorkSection";
import { daypartScript } from "@/lib/daypart";
import { pageMetadata } from "@/lib/metadata";
import { splashScript } from "@/lib/splash";

export const metadata: Metadata = pageMetadata({
  title: siteConfig.title,
  description: siteConfig.description,
  path: "/",
});

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col bg-charcoal-950">
      <InlineScript html={daypartScript} />
      <InlineScript html={splashScript} />
      <KiteSplash sail={heroContent.artwork.kites[0]} />
      <Navbar
        brand={siteConfig.brand}
        navigation={siteConfig.navigation}
        resumeAction={siteConfig.resumeAction}
        activeHref="/"
      />
      <main className="flex-1">
        <HeroSection content={heroContent} />
        <SelectedWorkSection
          content={selectedWorkContent}
          lastStop={<PlaygroundSection content={playgroundContent} />}
        >
          <ProcessSection content={processContent} />
        </SelectedWorkSection>
      </main>
      <div className="footer-after-meadow">
        <ContactSection content={contactContent} />
      </div>
    </div>
  );
}
