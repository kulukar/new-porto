import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { VariantImage } from "@/components/ui/VariantImage";
import { type LightboxImage, ZoomableImage } from "@/components/ui/ZoomableImage";
import type {
  CaseStudyVisualSystem,
  ProjectSlot,
} from "@/domain/portfolio";
import { LiveDemo } from "@/features/case-study/components/LiveDemo";
import { cn } from "@/lib/cn";

const WIDE = "(max-width: 1360px) 92vw, 1264px";
const HALF = "(max-width: 1023px) 92vw, 600px";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="font-hand text-[clamp(1.625rem,2.4vw,2.125rem)] leading-none">
        {title}
      </h3>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function VisualSystem({ fonts, colors }: CaseStudyVisualSystem) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
      <ul className="grid content-start gap-6">
        {fonts.map(({ name, usage }) => (
          <li key={name}>
            <p className="text-2xl font-semibold">{name}</p>
            <p className="mt-1 text-base text-cream-50/80">{usage}</p>
          </li>
        ))}
      </ul>
      <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {colors.map(({ name, hex, usage }) => (
          <li key={name} className="flex gap-3.5">
            <span
              aria-hidden="true"
              className="size-11 shrink-0 rounded-full border-2 border-cream-50/70"
              style={{ backgroundColor: hex }}
            />
            <span className="leading-snug">
              <span className="block font-medium">{name}</span>
              <span className="block font-mono text-sm text-cream-50/75">{hex}</span>
              <span className="block text-sm text-cream-50/80">{usage}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function getDiagrams({ title, userFlowSrc, wireframeSrc }: ProjectSlot) {
  const diagrams: LightboxImage[] = [];
  if (userFlowSrc) {
    diagrams.push({
      src: userFlowSrc,
      alt: `${title} user flow diagram`,
      title: "User flow",
      width: 1536,
      height: 1024,
    });
  }
  if (wireframeSrc) {
    diagrams.push({
      src: wireframeSrc,
      alt: `${title} wireframe screens`,
      title: "Wireframes",
      width: 2880,
      height: 1800,
    });
  }
  return diagrams;
}

/** Below the water: the working material for whoever wants to see all of it. */
export function CaseStudyArchive({
  project,
  next,
}: {
  project: ProjectSlot;
  next: ProjectSlot;
}) {
  const { screens = [], visualSystem, redesign } = project.caseStudy ?? {};
  const diagrams = getDiagrams(project);
  const images = screens.map(({ imageSrc, imageAlt, title }) => ({
    src: imageSrc,
    alt: imageAlt,
    title,
    width: 2880,
    height: 1800,
  }));
  const hasMaterial = diagrams.length > 0 || screens.length > 0 || visualSystem;

  return (
    <div className="case-deep text-cream-50">
      <Container>
        {redesign?.demo && <LiveDemo demo={redesign.demo} />}

        {hasMaterial && (
          <section aria-labelledby="archive" className="mb-24 space-y-20 md:mb-32 md:space-y-28">
            <h2
              id="archive"
              className="font-hand text-[clamp(2.125rem,3.6vw,3.25rem)] leading-none"
            >
              Under the surface
            </h2>

            {diagrams.map((image) => (
              <Block key={image.src} title={image.title ?? ""}>
                <ZoomableImage images={[image]} sizes={WIDE} className="h-auto w-full" />
              </Block>
            ))}

            {screens.length > 0 && (
              <Block title="Every screen">
                <ul className="grid gap-x-12 gap-y-14 lg:grid-cols-2">
                  {screens.map(({ imageSrc, title, body }, index) => (
                    <li key={imageSrc}>
                      <ZoomableImage
                        images={images}
                        index={index}
                        sizes={HALF}
                        className="h-auto w-full"
                      />
                      <h4 className="mt-5 text-xl leading-snug font-semibold">{title}</h4>
                      <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-pretty text-cream-50/85">
                        {body}
                      </p>
                    </li>
                  ))}
                </ul>
              </Block>
            )}

            {visualSystem && (
              <Block title="Type and color">
                <VisualSystem {...visualSystem} />
              </Block>
            )}
          </section>
        )}

        <Link
          href={`/work/${next.slug}`}
          prefetch
          className="group flex flex-col gap-6 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-cream-50 sm:flex-row sm:items-center sm:gap-10"
        >
          <VariantImage
            set={next.lineShot.image}
            alt=""
            width={next.lineShot.width}
            height={next.lineShot.height}
            sizes="(max-width: 639px) 70vw, 320px"
            className={cn(
              "h-auto w-4/5 max-w-80 transition-transform duration-300 group-hover:-translate-y-1.5",
              next.lineShot.kind === "window"
                ? "work-shot-window rounded-md"
                : "work-shot-phones",
            )}
          />
          <span>
            <span className="block text-base">Next project</span>
            <span className="mt-1 block font-hand text-[clamp(2.125rem,4vw,3.5rem)] leading-none text-balance underline-offset-8 group-hover:underline">
              {next.title} <span aria-hidden="true">→</span>
            </span>
          </span>
        </Link>
      </Container>
    </div>
  );
}
