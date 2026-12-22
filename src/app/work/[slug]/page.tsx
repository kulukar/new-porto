import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactSection } from "@/components/layout/ContactSection";
import { DaypartSync } from "@/components/layout/DaypartSync";
import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { InlineScript } from "@/components/ui/InlineScript";
import { contactContent } from "@/data/contact";
import {
  getProjectBySlug,
  getProjectPosition,
  getProjectSlugParams,
} from "@/data/projects";
import { siteConfig } from "@/data/site";
import { Bridge } from "@/features/case-study/components/Bridge";
import {
  CaseStudyArrival,
  CaseStudyDecisionStop,
  CaseStudyHeader,
  CaseStudyProblem,
} from "@/features/case-study/components/BridgeSections";
import { CaseStudyArchive } from "@/features/case-study/components/CaseStudyArchive";
import { daypartScript } from "@/lib/daypart";
import { pageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return getProjectSlugParams();
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return pageMetadata({
    title: `${project.title} — ${siteConfig.brand.name}`,
    description: project.shortDescription,
    path: `/work/${project.slug}`,
    useSiteImage: false,
  });
}

export default function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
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

      <main className="work-scene line-scene case-page flex-1">
        <Suspense fallback={<div className="min-h-svh" />}>
          <CaseStudyContent params={params} />
        </Suspense>
      </main>

      <div className="footer-after-meadow">
        <ContactSection content={contactContent} />
      </div>
    </div>
  );
}

async function CaseStudyContent({
  params,
}: {
  params: PageProps<"/work/[slug]">["params"];
}) {
  const { slug } = await params;
  const position = getProjectPosition(slug);
  const caseStudy = position?.project.caseStudy;

  if (!position || !caseStudy) {
    notFound();
  }

  const { project, next } = position;

  return (
    <>
      <div data-bridge-page="" className="relative isolate text-(--work-text)">
        <div aria-hidden="true" className="case-sky">
          <div className="case-sky-view">
            <div className="bridge-painting" />
          </div>
        </div>

        <Container className="pt-26 md:pt-30">
          <CaseStudyHeader project={project} caseStudy={caseStudy} />
          <CaseStudyProblem caseStudy={caseStudy} />
          {caseStudy.decisions.map((decision, index) => (
            <CaseStudyDecisionStop
              key={decision.title}
              decision={decision}
              index={index}
            />
          ))}
          <div data-stop="">
            <CaseStudyArrival caseStudy={caseStudy} />
          </div>
        </Container>

        <Bridge decisions={caseStudy.decisions} />
      </div>

      <CaseStudyArchive project={project} next={next} />
    </>
  );
}
