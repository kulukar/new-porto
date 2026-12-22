"use client";

import Link from "next/link";
import { type CSSProperties, useRef, useState } from "react";
import type { ProjectSlot } from "@/domain/portfolio";
import {
  HungShot,
  LINE_HEADING,
  LineWords,
  RopeStrokes,
  SHEET_LINK,
  SHEET_TITLE,
  StillRope,
} from "@/features/work/components/LineParts";
import { useWindLine } from "@/features/work/hooks/useWindLine";
import { GAP, getHangStyle } from "@/features/work/line";
import { cn } from "@/lib/cn";

/** The first project starts in the middle on phones, on the left from md up. */
const START = { phone: 0, wide: 1 };

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--work-text)";

/** "Nov 2025 – Jan 2026" becomes "2025–2026". */
function getYears(period = "") {
  return [...new Set(period.match(/\d{4}/g))].join("–");
}

/** How many sheets away from the middle, going around the shorter way. */
function getPlace(index: number, middle: number, count: number) {
  const place = (index - middle + count) % count;
  return place > count / 2 ? place - count : place;
}

function HangingProject({
  project,
  index,
  count,
}: {
  project: ProjectSlot;
  index: number;
  count: number;
}) {
  const { lineShot: shot } = project;
  const years = getYears(project.period);
  const style = {
    ...getHangStyle(index, shot),
    "--k-2": getPlace(index, START.phone, count),
    "--k-3": getPlace(index, START.wide, count),
  } as CSSProperties;

  return (
    <li data-wind-item className="line-item wind-item relative" style={style}>
      <StillRope index={index} className="motion-safe:hidden" />

      <div className="line-shot relative mx-auto w-(--share)">
        <HungShot
          shot={shot}
          loading={index < 3 ? "eager" : "lazy"}
          sizes="(max-width: 767px) 68vw, max(27vw, 300px)"
        />
      </div>

      <LineWords className="mx-auto mt-6 w-(--share) max-md:motion-safe:w-full md:mt-7">
        <h3
          className={cn(
            SHEET_TITLE,
            "max-md:motion-safe:text-[1.75rem] max-md:motion-reduce:text-[1.375rem]",
          )}
        >
          <Link
            href={`/work/${project.slug}`}
            prefetch
            draggable={false}
            className={SHEET_LINK}
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-base leading-snug text-pretty text-(--work-text) max-md:motion-reduce:hidden">
          {project.summary}
        </p>
        <p className="mt-2 text-sm font-medium text-(--work-muted) md:mt-2.5">
          {project.contribution}
          {years && (
            <span className="max-md:motion-reduce:hidden"> · {years}</span>
          )}
        </p>
      </LineWords>
    </li>
  );
}

export function ProjectLine({
  projects,
}: {
  projects: readonly ProjectSlot[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [stopped, setStopped] = useState(false);
  const [inView, setInView] = useState<readonly number[]>([]);
  const controls = useWindLine({
    rootRef,
    count: projects.length,
    start: START,
    stopped,
    onView: setInView,
  });

  return (
    <section aria-labelledby="real-projects" className="mt-9 md:mt-10">
      <LineWords className="w-fit">
        <h2 id="real-projects" className={LINE_HEADING}>
          Real projects
        </h2>
        <div className="mt-1 flex flex-wrap items-center gap-x-6 motion-reduce:hidden md:mt-2">
          <ul className="-ml-3.5 flex md:ml-0 md:flex-wrap md:gap-x-6">
            {projects.map((project, index) => {
              const isInView = inView.includes(index);
              return (
                <li key={project.slug}>
                  <button
                    type="button"
                    onClick={() => controls.current?.show(index)}
                    aria-label={`Bring ${project.title} into view`}
                    className={cn(
                      "group flex h-11 cursor-pointer items-center justify-center text-base font-medium text-(--work-text) max-md:w-9",
                      FOCUS_RING,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "line-mark transition-transform duration-300 md:hidden",
                        isInView && "line-mark-on -translate-y-1",
                      )}
                    />
                    <span
                      className={cn(
                        "hidden border-b-3 pt-0.5 transition-colors duration-300 md:block",
                        isInView
                          ? "border-[#ffd84d]"
                          : "border-transparent group-hover:border-(--work-text)",
                      )}
                    >
                      {project.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            aria-pressed={stopped}
            onClick={() => setStopped((current) => !current)}
            className={cn(
              "h-11 cursor-pointer text-sm font-medium text-(--work-muted) underline underline-offset-4 hover:text-(--work-text)",
              FOCUS_RING,
            )}
          >
            Stop the wind
          </button>
        </div>
      </LineWords>

      <div
        ref={rootRef}
        className="wind-line mt-6 motion-reduce:@container motion-reduce:mt-12 md:mt-7"
      >
        <svg
          data-wind-rope
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          className="line-rope pointer-events-none absolute inset-x-0 top-4 h-(--sag) w-full overflow-visible motion-reduce:hidden"
        >
          <RopeStrokes d="M0 0 Q50 200 100 0" />
        </svg>
        <ul
          className="motion-reduce:grid motion-reduce:grid-cols-2 motion-reduce:gap-y-12 md:motion-reduce:grid-cols-3 md:motion-reduce:gap-y-16"
          style={{ columnGap: `${GAP}cqw` }}
        >
          {projects.map((project, index) => (
            <HangingProject
              key={project.slug}
              project={project}
              index={index}
              count={projects.length}
            />
          ))}
        </ul>
        <canvas
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full motion-reduce:hidden"
        />
      </div>
    </section>
  );
}
