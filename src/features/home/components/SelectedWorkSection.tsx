"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import type { ProjectSlot, SelectedWorkContent } from "@/domain/portfolio";
import { cn } from "@/lib/cn";

interface SelectedWorkSectionProps {
  content: SelectedWorkContent;
}

function rotateProjects(
  projects: readonly ProjectSlot[],
  offset: number,
): ProjectSlot[] {
  if (!projects.length) return [];
  return projects.map((_, i) => projects[(i + offset) % projects.length]!);
}

export function SelectedWorkSection({ content }: SelectedWorkSectionProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [hasPointerPos, setHasPointerPos] = useState(false);
  const projects = content.projects;

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 360, damping: 32 });
  const smoothY = useSpring(cursorY, { stiffness: 360, damping: 32 });

  const columns = useMemo(
    () => [
      {
        id: "col-1",
        items: rotateProjects(projects, 0),
        animClass: "animate-marquee-up",
        hideOnMobile: false,
      },
      {
        id: "col-2",
        items: rotateProjects(projects, 1),
        animClass: "animate-marquee-down",
        hideOnMobile: false,
      },
      {
        id: "col-3",
        items: rotateProjects(projects, 2),
        animClass: "animate-marquee-up-slow",
        hideOnMobile: true,
      },
    ],
    [projects],
  );

  const hoveredProject =
    hoveredSlug !== null
      ? (projects.find((item) => item.slug === hoveredSlug) ?? null)
      : null;

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const cardWidth = 340;
    const cardHeight = 140;
    const nextX = Math.min(
      event.clientX + 22,
      window.innerWidth - cardWidth - 16,
    );
    const nextY = Math.max(
      24,
      Math.min(event.clientY - 56, window.innerHeight - cardHeight - 96),
    );
    cursorX.set(nextX);
    cursorY.set(nextY);
    if (!hasPointerPos) {
      setHasPointerPos(true);
    }
  }

  return (
    <section
      id="work"
      aria-label="Selected work gallery"
      className="relative isolate overflow-hidden bg-charcoal-950 py-14 sm:py-18 lg:py-22"
    >
      {content.backgroundSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <Image
            src={content.backgroundSrc}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[50%_24%] opacity-65 brightness-[0.88] saturate-[0.9] sm:object-[50%_22%] lg:object-[50%_20%]"
          />

          <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_45%,rgba(17,19,24,0.2)_0%,rgba(17,19,24,0.62)_72%,rgba(17,19,24,0.92)_100%)]" />

          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-charcoal-950 via-charcoal-950/65 to-transparent sm:h-32" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-charcoal-950 via-charcoal-950/80 to-transparent sm:h-36" />
        </div>
      )}

      <div className="relative mx-auto w-full max-w-[1680px] px-3 sm:px-6 lg:px-10">
        <div
          onPointerMove={handlePointerMove}
          onMouseLeave={() => {
            setHoveredSlug(null);
            setHasPointerPos(false);
          }}
          className="group/wall relative h-[540px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_12%,black_88%,transparent_100%)] sm:h-[640px] lg:h-[700px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-12 bg-gradient-to-r from-charcoal-950/85 to-transparent lg:block xl:w-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-12 bg-gradient-to-l from-charcoal-950/85 to-transparent lg:block xl:w-20"
          />

          <div className="grid h-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:gap-8">
            {columns.map((column) => (
              <div
                key={column.id}
                className={cn(
                  "h-full overflow-hidden",
                  column.hideOnMobile && "hidden md:block",
                )}
              >
                <div
                  className={cn(
                    "flex flex-col group-hover/wall:[animation-play-state:paused] group-focus-within/wall:[animation-play-state:paused]",
                    column.animClass,
                  )}
                >
                  {[0, 1].map((loopCopy) => (
                    <ul
                      key={loopCopy}
                      aria-hidden={loopCopy === 1 ? "true" : undefined}
                      className="flex flex-col gap-4 pb-4 sm:gap-6 sm:pb-6 lg:gap-8 lg:pb-8"
                    >
                      {column.items.map((project, index) => {
                        const isHovered = hoveredSlug === project.slug;
                        const isDimmed = hoveredSlug !== null && !isHovered;

                        return (
                          <li
                            key={`${column.id}-${loopCopy}-${project.slug}-${index}`}
                            className={cn(
                              "transition-opacity duration-200 motion-reduce:transition-none",
                              isDimmed ? "opacity-40" : "opacity-100",
                            )}
                          >
                            <Link
                              href={`/work/${project.slug}`}
                              prefetch
                              tabIndex={loopCopy === 1 ? -1 : undefined}
                              aria-label={`${project.title} — View case study`}
                              onMouseEnter={() => setHoveredSlug(project.slug)}
                              onFocus={() => {
                                setHasPointerPos(false);
                                setHoveredSlug(project.slug);
                              }}
                              onBlur={() => setHoveredSlug(null)}
                              className={cn(
                                "group relative block aspect-[16/10] w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
                              )}
                            >
                              {project.cover && (
                                <VariantImage
                                  set={project.cover}
                                  alt={loopCopy === 1 ? "" : project.imageAlt}
                                  fill
                                  sizes="(max-width: 768px) 48vw, 33vw"
                                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                />
                              )}

                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-2.5 pt-8 md:hidden"
                              >
                                <p className="truncate text-xs font-semibold text-surface-0">
                                  {project.title}
                                </p>
                                <p className="mt-0.5 truncate text-[10px] font-medium text-brand-100">
                                  View case study →
                                </p>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Link
          href="/work"
          onMouseEnter={() => {
            setHoveredSlug(null);
            setHasPointerPos(false);
          }}
          className="group absolute right-5 bottom-3 z-20 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-charcoal-950/75 px-4 py-2 text-xs font-medium text-surface-0 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-150 hover:-translate-y-px hover:border-surface-0 hover:bg-surface-0 hover:text-ink-950 active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:right-8 sm:bottom-4 lg:right-14 lg:bottom-5"
        >
          <span>All work</span>
          <span
            aria-hidden="true"
            className="text-[11px] opacity-60 tabular-nums"
          >
            {projects.length}
          </span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            <path
              d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>

      <AnimatePresence>
        {hoveredProject && hasPointerPos && (
          <motion.div
            key="cursor-preview"
            aria-hidden="true"
            style={{ left: smoothX, top: smoothY }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            className="pointer-events-none fixed z-40 hidden w-[340px] items-center gap-3.5 rounded-2xl border border-white/15 bg-charcoal-950/90 p-2.5 text-surface-0 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-xl md:flex"
          >
            <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[8px] border border-white/10 bg-charcoal-900">
              {hoveredProject.cover && (
                <VariantImage
                  set={hoveredProject.cover}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover object-center"
                />
              )}
            </div>

            <div className="min-w-0 flex-1 pr-1">
              <span className="block truncate text-[10px] font-medium tracking-[0.05em] uppercase text-surface-0/55">
                {hoveredProject.discipline}
              </span>
              <p className="mt-0.5 truncate text-sm font-semibold text-surface-0">
                {hoveredProject.title}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-[1.4] text-surface-0/75">
                {hoveredProject.shortDescription}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-brand-100">
                <span>View case study</span>
                <span>→</span>
              </p>
            </div>
          </motion.div>
        )}

        {hoveredProject && !hasPointerPos && (
          <motion.div
            key="focus-preview"
            aria-hidden="true"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            className="pointer-events-none fixed inset-x-0 top-6 z-40 hidden justify-center px-4 md:flex"
          >
            <div className="flex w-full max-w-md items-center gap-3.5 rounded-2xl border border-white/15 bg-charcoal-950/90 p-2.5 text-surface-0 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-xl">
              <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[8px] border border-white/10 bg-charcoal-900">
                {hoveredProject.cover && (
                  <VariantImage
                    set={hoveredProject.cover}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover object-center"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1 pr-1">
                <span className="block truncate text-[10px] font-medium tracking-[0.05em] uppercase text-surface-0/55">
                  {hoveredProject.discipline}
                </span>
                <p className="mt-0.5 truncate text-sm font-semibold text-surface-0">
                  {hoveredProject.title}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-brand-100">
                  <span>Press Enter for case study</span>
                  <span>→</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
