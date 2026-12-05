import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactSection } from "@/components/layout/ContactSection";
import { Navbar } from "@/components/layout/Navbar";
import { MotionFade } from "@/components/motion/MotionFade";
import { Container } from "@/components/ui/Container";
import { SakugaLinkButton } from "@/components/ui/SakugaLinkButton";
import { VariantImage } from "@/components/ui/VariantImage";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { contactContent } from "@/data/contact";
import {
  getProjectBySlug,
  getProjectPosition,
  getProjectSlugParams,
} from "@/data/projects";
import { siteConfig } from "@/data/site";
import {
  CaseStudyContext,
  CaseStudyDecisions,
  CaseStudyOutcome,
  CaseStudyOverview,
  CaseStudyReflection,
  CaseStudyScope,
  CaseStudyScreens,
  CaseStudyVisualSystemSection,
} from "@/features/work/components/CaseStudySections";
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
    <div className="sakuga-on-dark relative flex min-h-screen flex-col bg-charcoal-950 text-surface-0">
      <Navbar
        brand={siteConfig.brand}
        navigation={siteConfig.navigation}
        resumeAction={siteConfig.resumeAction}
        activeHref="/work"
        tone="dark"
      />

      <main className="flex-1 pt-28 pb-20 sm:pt-32 sm:pb-24">
        <Suspense fallback={<CaseStudyFallback />}>
          <CaseStudyContent params={params} />
        </Suspense>
      </main>

      <ContactSection content={contactContent} />
    </div>
  );
}

function CaseStudyFallback() {
  return (
    <Container className="max-w-5xl">
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-10 w-32 rounded-full bg-white/5" />
        <div className="mt-10 h-4 w-40 rounded bg-white/5" />
        <div className="mt-4 h-14 w-3/4 rounded bg-white/5" />
        <div className="mt-6 h-5 w-full max-w-[62ch] rounded bg-white/5" />
        <div className="mt-12 aspect-[16/10] w-full rounded bg-white/5" />
      </div>
    </Container>
  );
}

async function CaseStudyContent({
  params,
}: {
  params: PageProps<"/work/[slug]">["params"];
}) {
  const { slug } = await params;
  const position = getProjectPosition(slug);

  if (!position) {
    notFound();
  }

  const { project, index, total, next: nextProject } = position;
  const { caseStudy } = project;

  const galleryImages = (project.gallery ?? []).map((src, index) => ({
    src,
    alt: `${project.title} screen ${index + 1}`,
    width: 2880,
    height: 1800,
  }));

  const counterLabel = `${index + 1} / ${total}`;

  return (
    <>
      <Container className="max-w-5xl">
        <MotionFade>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SakugaLinkButton href="/work" variant="secondary">
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true">←</span>
                <span>All Work</span>
              </span>
            </SakugaLinkButton>

            <span className="text-sm font-medium text-surface-0/55 tabular-nums">
              {counterLabel}
            </span>
          </div>

          <header className="mt-8 sm:mt-10">
            <p className="text-sm font-medium text-brand-100">
              {project.discipline}
            </p>

            <h1 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-surface-0">
              {project.title}
            </h1>

            <p className="mt-5 max-w-[62ch] text-base leading-[1.65] text-surface-0/80 sm:text-lg">
              {project.shortDescription}
            </p>

            <CaseStudyOverview project={project} />
          </header>
        </MotionFade>
      </Container>

      {project.cover && (
        <MotionFade
          delay={0.08}
          className="mx-auto mt-10 w-full max-w-[1440px] px-4 sm:mt-14 sm:px-6 lg:px-10"
        >
          <VariantImage
            set={project.cover}
            alt={project.imageAlt}
            width={2880}
            height={1800}
            preload
            sizes="(max-width: 1440px) 96vw, 1440px"
            className="block h-auto w-full"
          />
        </MotionFade>
      )}

      {caseStudy && <CaseStudyContext caseStudy={caseStudy} />}
      {caseStudy?.scope && caseStudy.scope.length > 0 && (
        <CaseStudyScope scope={caseStudy.scope} />
      )}

      {(project.userFlowSrc || project.wireframeSrc) && (
        <section className="mt-16 space-y-16 sm:mt-20 sm:space-y-20">
          {project.userFlowSrc && (
            <div>
              <Container className="max-w-5xl">
                <h2 className="border-t border-white/10 pt-8 text-sm font-medium tracking-[0.06em] uppercase text-white/60">
                  User Flow
                </h2>
              </Container>
              <div className="mx-auto mt-6 w-full max-w-[1440px] px-4 sm:mt-8 sm:px-6 lg:px-10">
                <ZoomableImage
                  images={[
                    {
                      src: project.userFlowSrc,
                      alt: `${project.title} user flow diagram`,
                      title: "User flow",
                      width: 1536,
                      height: 1024,
                    },
                  ]}
                  sizes="(max-width: 1440px) 96vw, 1440px"
                  className="block h-auto w-full"
                />
              </div>
            </div>
          )}

          {project.wireframeSrc && (
            <div>
              <Container className="max-w-5xl">
                <h2 className="border-t border-white/10 pt-8 text-sm font-medium tracking-[0.06em] uppercase text-white/60">
                  Wireframes
                </h2>
              </Container>
              <div className="mx-auto mt-6 w-full max-w-[1440px] px-4 sm:mt-8 sm:px-6 lg:px-10">
                <ZoomableImage
                  images={[
                    {
                      src: project.wireframeSrc,
                      alt: `${project.title} wireframe screens`,
                      title: "Wireframes",
                      width: 2880,
                      height: 1800,
                    },
                  ]}
                  sizes="(max-width: 1440px) 96vw, 1440px"
                  className="block h-auto w-full"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {caseStudy && caseStudy.decisions.length > 0 && (
        <CaseStudyDecisions decisions={caseStudy.decisions} />
      )}

      {caseStudy?.visualSystem && (
        <CaseStudyVisualSystemSection visualSystem={caseStudy.visualSystem} />
      )}

      {caseStudy?.screens && caseStudy.screens.length > 0 ? (
        <CaseStudyScreens screens={caseStudy.screens} />
      ) : (
        project.gallery &&
        project.gallery.length > 0 && (
          <section className="mt-16 sm:mt-20">
            <Container className="max-w-5xl">
              <h2 className="border-t border-white/10 pt-8 text-sm font-medium tracking-[0.06em] uppercase text-white/60">
                Interface Screens
              </h2>
            </Container>

            <div className="mx-auto mt-6 flex w-full max-w-[1440px] flex-col gap-6 px-4 sm:mt-8 sm:gap-10 sm:px-6 lg:gap-12 lg:px-10">
              {project.gallery.map((src, index) => (
                <ZoomableImage
                  key={src}
                  images={galleryImages}
                  index={index}
                  sizes="(max-width: 1440px) 96vw, 1440px"
                  className="block h-auto w-full"
                />
              ))}
            </div>
          </section>
        )
      )}

      {caseStudy?.outcome && <CaseStudyOutcome outcome={caseStudy.outcome} />}
      {caseStudy?.reflection && (
        <CaseStudyReflection reflection={caseStudy.reflection} />
      )}

      {nextProject && nextProject.slug !== project.slug && (
        <Container className="max-w-5xl">
          <div className="mt-16 flex flex-col items-start gap-2 border-t border-white/10 pt-8 sm:mt-20 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-10">
            <span className="text-xs font-medium tracking-[0.06em] uppercase text-white/50">
              Next Project
            </span>
            <Link
              href={`/work/${nextProject.slug}`}
              prefetch
              className="inline-flex min-h-11 items-center gap-2 text-lg font-medium text-surface-0 transition-colors hover:text-brand-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 sm:min-h-0"
            >
              <span>{nextProject.title}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      )}
    </>
  );
}
