"use client";

import {
  type MotionValue,
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { type ReactNode, type RefObject, useRef } from "react";
import { Container } from "@/components/ui/Container";
import { VariantImage } from "@/components/ui/VariantImage";
import type {
  FeaturedProject,
  ProjectSlot,
  SelectedWorkContent,
} from "@/domain/portfolio";
import { cn } from "@/lib/cn";

interface SelectedWorkSectionProps {
  content: SelectedWorkContent;
  /** What follows on the same night meadow. */
  children?: ReactNode;
  /** The end of the walk, where the view rises back up to the hills. */
  lastStop?: ReactNode;
}

/** Where the view sits on the painting, as a share of its height. */
const PAN_START = 0.05;
const PAN_END = 0.5;
const PAN_AFTER = 0.15;
const PAN_LAST_STOP = -0.21;
/** The next sky fades in while one project hands over to the next. */
const SKY_FADE = [0.32, 0.64];
/** Phones never need more than the 1080px painting. */
const SKY_SIZES = "(max-width: 767px) 90vw, max(100vw, 96vh)";

const FIREFLIES = [
  [8, 62],
  [16, 78],
  [23, 48],
  [31, 88],
  [38, 66],
  [47, 82],
  [55, 54],
  [62, 91],
  [69, 70],
  [77, 45],
  [84, 84],
  [92, 60],
] as const;

function useSkyFade(target: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "start start"],
  });
  return useTransform(scrollYProgress, SKY_FADE, [0, 1]);
}

interface SkyProps {
  skies: SelectedWorkContent["skies"];
  progress: MotionValue<number>;
  after: MotionValue<number>;
  lastStop: MotionValue<number>;
  dusk: MotionValue<number>;
  night: MotionValue<number>;
}

function Sky({ skies, progress, after, lastStop, dusk, night }: SkyProps) {
  const transform = useTransform(() => {
    const share =
      (PAN_START +
        (PAN_END - PAN_START) * progress.get() +
        PAN_AFTER * after.get() +
        PAN_LAST_STOP * lastStop.get()) *
      100;
    return `translateY(max(-${share}%, 100svh - 100%))`;
  });
  const layers = [
    { id: "day", opacity: 1 },
    { id: "dusk", opacity: dusk },
    { id: "night", opacity: night },
  ] as const;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div style={{ transform }} className="work-painting">
          {layers.map(({ id, opacity }) => (
            <motion.div
              key={id}
              style={{ opacity }}
              className={cn("absolute inset-0", `work-sky-${id}`)}
            >
              <VariantImage
                set={skies[id]}
                alt=""
                fill
                sizes={SKY_SIZES}
                className="object-cover"
              />
            </motion.div>
          ))}
        </motion.div>
        <motion.div
          style={{ opacity: night }}
          className="work-sky-night absolute inset-0"
        >
          {FIREFLIES.map(([left, top], index) => (
            <span
              key={left}
              className="work-firefly"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                animationDelay: `${index * -0.9}s`,
              }}
            />
          ))}
        </motion.div>
      </div>
      <div className="work-sky-top absolute inset-x-0 top-0 h-[45svh]" />
    </div>
  );
}

interface SceneProps {
  featured: FeaturedProject;
  project: ProjectSlot;
  index: number;
  sceneRef?: RefObject<HTMLLIElement | null>;
}

function Scene({ featured, project, index, sceneRef }: SceneProps) {
  const ownRef = useRef<HTMLLIElement>(null);
  const ref = sceneRef ?? ownRef;
  const { shot } = featured;
  const isFirst = index === 0;
  const flipped = index % 2 === 1;

  const enter = useScroll({ target: ref, offset: ["start end", "start start"] });
  const leave = useScroll({ target: ref, offset: ["end end", "end start"] });
  const opacity = useTransform(() => {
    const shown = isFirst ? 1 : (enter.scrollYProgress.get() - 0.5) / 0.22;
    const hidden = (leave.scrollYProgress.get() - 0.26) / 0.22;
    return Math.min(1, Math.max(0, Math.min(shown, 1 - hidden)));
  });
  const drift = useTransform(
    () =>
      (isFirst ? 0 : (1 - enter.scrollYProgress.get()) * 90) -
      leave.scrollYProgress.get() * 60,
  );

  return (
    <li
      ref={ref}
      className={cn(
        "work-scene relative min-h-[115svh] md:min-h-[130svh]",
        !isFirst && "work-scene-dark",
      )}
    >
      <motion.div
        style={{ opacity }}
        className="top-0 flex min-h-svh items-center focus-within:opacity-100! [@media(min-height:600px)]:sticky"
      >
        <Container
          className={cn(
            "grid items-center gap-6 pb-24 md:grid-cols-12 md:gap-10 lg:gap-14",
            isFirst ? "pt-22 md:pt-36" : "pt-10 md:pt-16",
          )}
        >
          <motion.div
            style={{ y: drift }}
            className={cn(
              "work-drift relative z-10 md:col-span-7 lg:col-span-8",
              flipped && "md:order-2",
            )}
          >
            <VariantImage
              set={shot.image}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(max-width: 767px) 92vw, 800px"
              style={{
                maxWidth: `calc(var(--shot-height) * ${shot.width / shot.height})`,
              }}
              className={cn(
                "work-shot mx-auto h-auto w-full [--shot-height:36svh] md:[--shot-height:64svh]",
                shot.kind === "window"
                  ? "work-shot-window rounded-lg md:rounded-xl"
                  : "work-shot-phones",
              )}
            />
          </motion.div>

          <div
            className={cn(
              "work-copy relative z-0 md:col-span-5 lg:col-span-4",
              flipped && "md:order-1",
            )}
          >
            <h3 className="font-hand text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[0.95] text-(--work-text)">
              <Link
                href={`/work/${project.slug}`}
                prefetch
                className="work-link focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-(--work-text)"
              >
                {project.title}
              </Link>
            </h3>
            <p className="mt-3 max-w-[40ch] text-lg leading-[1.5] text-pretty text-(--work-text) md:mt-5 lg:text-xl">
              {featured.summary}
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 text-sm leading-normal font-medium text-(--work-muted) md:mt-6">
              <span>{project.caseStudy?.role}</span>
              <span>{project.period}</span>
            </p>
            <Link
              href={`/work/${project.slug}`}
              tabIndex={-1}
              aria-hidden="true"
              className="work-link group mt-2 inline-flex min-h-11 items-center gap-2 text-base font-medium text-(--work-text) md:mt-4"
            >
              <span className="underline decoration-[1.5px] underline-offset-[6px]">
                View case study
              </span>
              <span className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
                →
              </span>
            </Link>
          </div>
        </Container>
      </motion.div>
    </li>
  );
}

export function SelectedWorkSection({
  content,
  children,
  lastStop,
}: SelectedWorkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const lastStopRef = useRef<HTMLDivElement>(null);
  const duskSceneRef = useRef<HTMLLIElement>(null);
  const nightSceneRef = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: after } = useScroll({
    target: afterRef,
    offset: ["start end", "end end"],
  });
  const { scrollYProgress: lastStopProgress } = useScroll({
    target: lastStopRef,
    offset: ["start end", "start start"],
  });
  const dusk = useSkyFade(duskSceneRef);
  const night = useSkyFade(nightSceneRef);
  const sceneRefs = [undefined, duskSceneRef, nightSceneRef];

  const scenes = content.featured.flatMap((featured) => {
    const project = content.projects.find(({ slug }) => slug === featured.slug);
    return project ? [{ featured, project }] : [];
  });

  return (
    <div className="relative isolate overflow-clip bg-(--work-top)">
      <Sky
        skies={content.skies}
        progress={scrollYProgress}
        after={after}
        lastStop={lastStopProgress}
        dusk={dusk}
        night={night}
      />

      <section
        ref={sectionRef}
        id="work"
        aria-labelledby="work-heading"
        className="relative"
      >
        <div className="work-scene absolute inset-x-0 top-0 z-10">
          <Container className="flex flex-wrap items-end justify-between gap-x-8 pt-8 md:pt-14">
            <h2
              id="work-heading"
              className="font-hand text-[clamp(2.25rem,4vw,3.25rem)] leading-none text-(--work-text)"
            >
              {content.heading}
            </h2>
            <Link
              href="/work"
              className="group inline-flex min-h-11 items-center gap-2 text-base font-medium text-(--work-text) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-text)"
            >
              All {content.projects.length} projects
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            </Link>
          </Container>
        </div>

        <ol>
          {scenes.map(({ featured, project }, index) => (
            <Scene
              key={project.slug}
              featured={featured}
              project={project}
              index={index}
              sceneRef={sceneRefs[index]}
            />
          ))}
        </ol>
      </section>

      <div ref={afterRef}>{children}</div>
      <div ref={lastStopRef}>{lastStop}</div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-16 w-full text-charcoal-950 sm:h-24 lg:h-32"
      >
        <path
          fill="currentColor"
          d="M0 96C150 62 300 58 470 82S800 128 980 92 1290 20 1440 34V140H0Z"
        />
      </svg>
    </div>
  );
}
