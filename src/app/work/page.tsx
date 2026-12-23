import type { Metadata } from "next";
import { ContactSection } from "@/components/layout/ContactSection";
import { DaypartSync } from "@/components/layout/DaypartSync";
import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { InlineScript } from "@/components/ui/InlineScript";
import { VariantImage } from "@/components/ui/VariantImage";
import { contactContent } from "@/data/contact";
import { siteConfig } from "@/data/site";
import { selectedWorkContent } from "@/data/work";
import { ProjectLine } from "@/features/work/components/ProjectLine";
import { RedesignLine } from "@/features/work/components/RedesignLine";
import { cn } from "@/lib/cn";
import { daypartScript } from "@/lib/daypart";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: `Work — ${siteConfig.brand.name}`,
  description: "Product design and frontend projects by Sareh Azis Panegar.",
  path: "/work",
});

/** By day the meadow turns to dusk and night just above the footer. */
const PAINTINGS = [
  { id: "day", className: "work-sky-day" },
  { id: "dusk", className: "work-sky-dusk line-painting-dusk" },
  { id: "night", className: "line-painting-night" },
] as const;

export default function WorkPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-charcoal-950">
      <InlineScript html={daypartScript} />
      <DaypartSync />
      <Navbar
        brand={siteConfig.brand}
        navigation={siteConfig.navigation}
        resumeAction={siteConfig.resumeAction}
        activeHref="/work"
      />

      <main className="work-scene line-scene relative isolate flex-1 pt-26 pb-80 md:pt-32 md:pb-96">
        <div
          aria-hidden="true"
          className="line-paintings pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          {PAINTINGS.map(({ id, className }) => (
            <VariantImage
              key={id}
              set={selectedWorkContent.skies[id]}
              alt=""
              fill
              sizes="(max-width: 767px) 180vw, 100vw"
              className={cn("line-painting object-cover", className)}
            />
          ))}
          <div className="work-sky-bottom absolute inset-x-0 bottom-0 h-60" />
        </div>

        <Container>
          <div className="grid w-fit *:[grid-area:1/1]">
            <span aria-hidden="true" className="line-halo" />
            <div>
              <h1 className="font-hand text-[clamp(3rem,5vw,4.5rem)] leading-[0.95] text-(--work-text)">
                All work
              </h1>
              <p className="mt-2 text-base text-pretty text-(--work-text) md:text-lg">
                Dashboards, a mobile app, and websites. 2024 to 2026.
              </p>
            </div>
          </div>

          <ProjectLine projects={selectedWorkContent.projects} />
          <RedesignLine content={selectedWorkContent.redesigns} />
        </Container>
      </main>

      <div className="footer-after-meadow">
        <ContactSection content={contactContent} />
      </div>
    </div>
  );
}
