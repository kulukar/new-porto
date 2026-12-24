import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import { type LightboxImage, ZoomableImage } from "@/components/ui/ZoomableImage";
import type { RedesignPageContent } from "@/domain/portfolio";
import { DemoButton } from "@/features/redesign/components/DemoButton";
import { FloatingBack } from "@/features/redesign/components/FloatingBack";
import { STAGE_LINK } from "@/features/redesign/components/StageHeader";
import { cn } from "@/lib/cn";

const EDGE = "px-5 sm:px-8 lg:px-[5vw]";
const HEADING = "font-hand text-[clamp(2.125rem,3.6vw,3.25rem)] leading-none text-balance";

/** The width of a full desktop screen in the design file. Everything else is
    drawn to the same scale, so a dialog looks as small as it really is. */
const SCREEN_WIDTH = 1440;

function Screens({ groups }: { groups: RedesignPageContent["frameGroups"] }) {
  const images: LightboxImage[] = groups.flatMap(({ frames }) =>
    frames.map(({ src, title, width, height }) => ({
      src,
      title,
      alt: title,
      width,
      height,
    })),
  );
  const starts = groups.map((_, index) =>
    groups.slice(0, index).reduce((sum, { frames }) => sum + frames.length, 0),
  );

  return (
    <section aria-labelledby="screens" className={cn(EDGE, "pt-28 md:pt-40")}>
      <h2 id="screens" className={cn(HEADING, "scroll-mt-10")}>
        All {images.length} screens
      </h2>
      {groups.map(({ title, body, frames }, groupIndex) => (
        <div key={title} className="mt-16 first-of-type:mt-10 md:mt-24">
          <h3 className="text-2xl font-semibold tracking-tight text-balance md:text-[1.75rem]">
            {title}
          </h3>
          <p className="mt-2 max-w-[62ch] text-lg leading-relaxed text-pretty opacity-80">
            {body}
          </p>
          <ul
            className={cn(
              "redesign-frames",
              frames.every(({ width }) => width < 500) && "redesign-phones",
            )}
          >
            {frames.map(({ src, title: name, width }, index) => (
              <li key={src} style={{ "--scale": width / SCREEN_WIDTH } as CSSProperties}>
                <ZoomableImage
                  images={images}
                  index={starts[groupIndex] + index}
                  sizes={
                    width < 1000 ? "(max-width: 767px) 60vw, 22vw" : "(max-width: 767px) 92vw, 44vw"
                  }
                  className="redesign-frame"
                />
                <p className="mt-3 text-base">{name}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** A redesign on a page of its own: the product first, then all of its screens. */
export function RedesignPage({
  redesign: { title, points, frameGroups, demo, project, next },
  stage,
  className,
}: {
  redesign: RedesignPageContent;
  stage: ReactNode;
  className?: string;
}) {
  return (
    <main className={cn("min-h-svh overflow-x-clip pb-16 md:pb-24", className)}>
      <div id="stage">{stage}</div>
      <FloatingBack href={project.href} label={project.title} />

      <section aria-label="What changed" className={cn(EDGE, "pt-24 md:pt-36")}>
        {points.map(({ title: heading, body, picture }) => (
          <div
            key={heading}
            className="mt-20 grid items-center gap-8 first:mt-0 md:mt-32 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[6vw]"
          >
            <div>
              <h2 className={HEADING}>{heading}</h2>
              <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-pretty">{body}</p>
            </div>
            <VariantImage
              set={picture.image}
              alt={picture.alt}
              width={picture.width}
              height={picture.height}
              sizes="(max-width: 1023px) 92vw, 58vw"
              className={cn(
                "mx-auto h-auto w-full",
                picture.kind === "window" && "rounded-xl",
              )}
              style={{ maxWidth: `calc(80svh * ${picture.width / picture.height})` }}
            />
          </div>
        ))}
      </section>

      {frameGroups.length > 0 && <Screens groups={frameGroups} />}

      <nav
        aria-label={`More about ${title}`}
        className={cn(EDGE, "mt-28 flex flex-wrap items-center gap-x-10 gap-y-5 md:mt-40")}
      >
        <DemoButton demo={demo} className={STAGE_LINK}>
          Open the full dashboard
        </DemoButton>
        <Link href={project.href} className={STAGE_LINK}>
          The original {project.title}
        </Link>
        <Link href={next.href} className={STAGE_LINK}>
          Next redesign: {next.title} <span aria-hidden="true">→</span>
        </Link>
        <Link href="/work" className={STAGE_LINK}>
          All work
        </Link>
      </nav>
    </main>
  );
}
