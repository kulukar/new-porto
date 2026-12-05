import type { Metadata } from "next";
import Image from "next/image";
import { Navbar } from "@/components/layout/Navbar";
import { MotionFade } from "@/components/motion/MotionFade";
import { ContactSection } from "@/components/layout/ContactSection";
import { Container } from "@/components/ui/Container";
import { contactContent } from "@/data/contact";
import { siteConfig } from "@/data/site";
import { selectedWorkContent } from "@/data/work";
import { pageMetadata } from "@/lib/metadata";
import { WorkArchiveClient } from "@/features/work/components/WorkArchiveClient";

export const metadata: Metadata = pageMetadata({
  title: `Work — ${siteConfig.brand.name}`,
  description: "Product design and frontend projects by Sareh Azis Panegar.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <div className="sakuga-on-dark relative flex min-h-screen flex-col overflow-x-clip bg-charcoal-950 text-surface-0">
      <Navbar
        brand={siteConfig.brand}
        navigation={siteConfig.navigation}
        resumeAction={siteConfig.resumeAction}
        activeHref="/#work"
        tone="dark"
      />

      {selectedWorkContent.backgroundSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[380px] sm:h-[440px]"
        >
          <Image
            src={selectedWorkContent.backgroundSrc}
            alt=""
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover object-[50%_18%] opacity-40 brightness-[0.82] saturate-[0.88]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal-950/35 via-charcoal-950/75 to-charcoal-950" />
        </div>
      )}

      <main className="relative z-10 flex-1 pt-28 pb-20 sm:pt-36 sm:pb-28">
        <Container>
          <MotionFade className="flex items-baseline justify-between gap-6">
            <h1 className="font-title text-[clamp(3rem,7.5vw,6rem)] font-normal leading-[0.9] tracking-[0.01em] text-surface-0">
              ALL WORK
            </h1>

            <span className="font-mono text-xs text-white/45 tabular-nums sm:text-sm">
              {String(selectedWorkContent.projects.length).padStart(2, "0")}
            </span>
          </MotionFade>

          <WorkArchiveClient projects={selectedWorkContent.projects} />
        </Container>
      </main>

      <ContactSection content={contactContent} />
    </div>
  );
}
