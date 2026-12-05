"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import type { ProjectSlot } from "@/domain/portfolio";
import { cn } from "@/lib/cn";

interface WorkArchiveClientProps {
  projects: readonly ProjectSlot[];
}

type ViewMode = "grid" | "list";

const FILTERS = ["All", "Web Design", "Mobile Design"] as const;
type FilterValue = (typeof FILTERS)[number];

function matchesFilter(project: ProjectSlot, filter: FilterValue): boolean {
  if (filter === "All") return true;
  const isMobile = project.discipline.toLowerCase().includes("mobile");
  return filter === "Mobile Design" ? isMobile : !isMobile;
}

export function WorkArchiveClient({ projects }: WorkArchiveClientProps) {
  const [selectedFilter, setSelectedFilter] = useState<FilterValue>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [hasPointer, setHasPointer] = useState(false);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 380, damping: 34 });
  const smoothY = useSpring(cursorY, { stiffness: 380, damping: 34 });

  const filteredProjects = useMemo(
    () => projects.filter((project) => matchesFilter(project, selectedFilter)),
    [projects, selectedFilter],
  );

  const hoveredProject =
    hoveredSlug !== null
      ? (filteredProjects.find((item) => item.slug === hoveredSlug) ?? null)
      : null;

  function handleListPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const previewWidth = 320;
    const previewHeight = 200;
    const nextX = Math.min(
      event.clientX + 28,
      window.innerWidth - previewWidth - 20,
    );
    const nextY = Math.max(
      24,
      Math.min(
        event.clientY - previewHeight / 2,
        window.innerHeight - previewHeight - 96,
      ),
    );
    cursorX.set(nextX);
    cursorY.set(nextY);
    if (!hasPointer) {
      setHasPointer(true);
    }
  }

  return (
    <div className="mt-10 sm:mt-14">
      <div className="flex items-center justify-between gap-6 border-b border-white/10">
        <div
          role="tablist"
          aria-label="Filter projects by discipline"
          className="-mb-px flex items-center gap-6 overflow-x-auto sm:gap-8"
        >
          {FILTERS.map((filter) => {
            const isActive = selectedFilter === filter;

            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedFilter(filter)}
                className={cn(
                  "relative shrink-0 cursor-pointer py-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
                  isActive
                    ? "text-surface-0"
                    : "text-white/55 hover:text-white/80",
                )}
              >
                {filter}
                {isActive && (
                  <motion.span
                    layoutId="work-tab-underline"
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-surface-0"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="View mode"
          className="hidden shrink-0 items-center gap-2 text-sm sm:flex"
        >
          <button
            type="button"
            aria-pressed={viewMode === "grid"}
            onClick={() => {
              setViewMode("grid");
              setHoveredSlug(null);
              setHasPointer(false);
            }}
            className={cn(
              "cursor-pointer py-3.5 font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
              viewMode === "grid"
                ? "text-surface-0"
                : "text-white/55 hover:text-white/75",
            )}
          >
            Grid
          </button>
          <span aria-hidden="true" className="text-white/20">
            /
          </span>
          <button
            type="button"
            aria-pressed={viewMode === "list"}
            onClick={() => {
              setViewMode("list");
              setHoveredSlug(null);
              setHasPointer(false);
            }}
            className={cn(
              "cursor-pointer py-3.5 font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
              viewMode === "list"
                ? "text-surface-0"
                : "text-white/55 hover:text-white/75",
            )}
          >
            List
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "grid" ? (
          <motion.div
            key="grid-view"
            role="tabpanel"
            aria-label={`${selectedFilter} projects`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="mt-10 grid grid-cols-1 gap-y-12 sm:mt-12 md:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:gap-x-12 lg:gap-y-18"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <motion.article
                  layout
                  key={project.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{
                    type: "spring",
                    stiffness: 360,
                    damping: 32,
                    delay: Math.min(index * 0.03, 0.14),
                  }}
                  className="group"
                >
                  <Link
                    href={`/work/${project.slug}`}
                    prefetch
                    aria-label={`${project.title} — View case study`}
                    className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      {project.cover && (
                        <VariantImage
                          set={project.cover}
                          alt={project.imageAlt}
                          fill
                          loading={index < 2 ? "eager" : "lazy"}
                          sizes="(max-width: 768px) 96vw, 48vw"
                          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                      )}
                    </div>

                    <div className="mt-3.5 flex items-baseline justify-between gap-4">
                      <h2 className="truncate text-base font-medium tracking-[-0.01em] text-surface-0 transition-colors duration-150 group-hover:text-brand-100 sm:text-lg">
                        {project.title}
                      </h2>
                      {project.period && (
                        <span className="shrink-0 text-xs text-white/55 tabular-nums">
                          {project.period}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 truncate text-xs text-white/50 sm:text-sm">
                      {project.client ?? project.discipline}
                    </p>
                  </Link>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="list-view"
            role="tabpanel"
            aria-label={`${selectedFilter} projects list`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            onPointerMove={handleListPointerMove}
            onMouseLeave={() => {
              setHoveredSlug(null);
              setHasPointer(false);
            }}
          >
            <ul className="divide-y divide-white/10 border-b border-white/10">
              {filteredProjects.map((project) => {
                const isHovered = hoveredSlug === project.slug;
                const isDimmed = hoveredSlug !== null && !isHovered;

                return (
                  <li
                    key={project.slug}
                    className={cn(
                      "transition-opacity duration-200 motion-reduce:transition-none",
                      isDimmed ? "md:opacity-35" : "opacity-100",
                    )}
                  >
                    <Link
                      href={`/work/${project.slug}`}
                      prefetch
                      onMouseEnter={() => setHoveredSlug(project.slug)}
                      onFocus={() => {
                        setHasPointer(false);
                        setHoveredSlug(project.slug);
                      }}
                      onBlur={() => setHoveredSlug(null)}
                      className="group grid grid-cols-1 items-baseline gap-1.5 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:grid-cols-12 md:gap-4 md:py-6"
                    >
                      <span className="text-lg font-medium tracking-[-0.015em] text-surface-0 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand-100 md:col-span-5 md:text-xl">
                        {project.title}
                      </span>

                      <span className="text-sm text-white/55 md:col-span-3">
                        {project.client ?? "Independent"}
                      </span>

                      <span className="text-sm text-white/55 md:col-span-2">
                        {project.discipline}
                      </span>

                      <span className="text-xs text-white/55 tabular-nums md:col-span-2 md:text-right">
                        {project.period ?? "—"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <AnimatePresence>
              {hoveredProject && hoveredProject.cover && hasPointer && (
                <motion.div
                  key={hoveredProject.slug}
                  aria-hidden="true"
                  style={{ left: smoothX, top: smoothY }}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
                  className="pointer-events-none fixed z-40 hidden w-[320px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)] md:block"
                >
                  <div className="relative aspect-[16/10] w-full">
                    <VariantImage
                      set={hoveredProject.cover}
                      alt=""
                      fill
                      sizes="320px"
                      className="object-cover object-center"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
