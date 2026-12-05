"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import type { AboutContent } from "@/domain/portfolio";
import { cn } from "@/lib/cn";

interface AboutClientProps {
  content: AboutContent;
  resumeHref: string;
}

const ENTER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AboutClient({ content, resumeHref }: AboutClientProps) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [thoughtIndex, setThoughtIndex] = useState(0);

  const isBubbleOpen = isHovered || isPinned;
  const activeThought =
    content.thoughts[thoughtIndex] ?? content.thoughts[0] ?? "";

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 70%", "end 85%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  function handleCharacterClick() {
    if (!isBubbleOpen) {
      setIsPinned(true);
      return;
    }
    if (content.thoughts.length > 1) {
      setThoughtIndex((prev) => (prev + 1) % content.thoughts.length);
      setIsPinned(true);
    }
  }

  return (
    <main className="relative flex-1 bg-charcoal-950 text-surface-0">
      <section
        aria-labelledby="about-heading"
        className="relative isolate overflow-hidden pt-28 sm:pt-36"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <Image
            src="/images/work/selected-work-bg.webp"
            alt=""
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover object-[50%_20%] opacity-40 brightness-[0.82] saturate-[0.88]"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_75%_at_65%_40%,rgba(17,19,24,0.35)_0%,rgba(17,19,24,0.82)_70%,rgba(17,19,24,0.98)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-charcoal-950/85 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-charcoal-950 via-charcoal-950/75 to-transparent" />
        </div>

        <Container>
          <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: ENTER_EASE }}
              className="pb-6 lg:pb-20"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-charcoal-950/60 px-3.5 py-1.5 backdrop-blur-md">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]"
                />
                <span className="text-xs font-medium text-white/85">
                  {content.statusText}
                </span>
              </div>

              <h1
                id="about-heading"
                className="mt-6 font-title text-[clamp(2.5rem,5.4vw,4.75rem)] font-normal leading-[0.96] tracking-[0.01em] text-surface-0"
              >
                {content.heading}
              </h1>

              <p className="mt-6 max-w-[44ch] text-xl leading-[1.48] font-medium tracking-[-0.015em] sm:text-2xl">
                <span className="text-surface-0">{content.leadStart} </span>
                <span className="text-white/60">{content.leadMuted}</span>
              </p>

              <p className="mt-5 max-w-[54ch] text-base leading-7 text-white/75">
                {content.bio}{" "}
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-brand-100 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
                >
                  <span>Read resume</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: ENTER_EASE }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="relative mx-auto flex w-full max-w-65 justify-center sm:max-w-72.5 lg:ml-auto lg:max-w-77.5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-6 top-8 -z-10 bg-[radial-gradient(ellipse_at_50%_52%,rgba(239,243,233,0.22)_0%,rgba(198,211,223,0.1)_48%,transparent_75%)]"
              />

              <AnimatePresence>
                {isBubbleOpen && activeThought && (
                  <motion.div
                    id="about-character-bubble"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 10, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="pointer-events-none absolute bottom-[calc(100%-12px)] left-1/2 z-20 w-max max-w-57.5 -translate-x-1/2 rounded-2xl border border-white/15 bg-charcoal-900/95 px-3.5 py-2.5 text-center shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-md"
                  >
                    <motion.p
                      key={thoughtIndex}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className="text-xs leading-[1.45] font-medium text-surface-0"
                    >
                      {activeThought}
                    </motion.p>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b border-white/15 bg-charcoal-900"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {!isBubbleOpen && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.85 }}
                    transition={{ duration: 0.18 }}
                    className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/15 bg-charcoal-900/90 px-2.5 py-1.5 backdrop-blur-md"
                  >
                    <span className="flex items-center gap-1">
                      {[0, 1, 2].map((dotIndex) => (
                        <motion.span
                          key={dotIndex}
                          animate={{ y: [0, -3, 0], opacity: [0.45, 1, 0.45] }}
                          transition={{
                            duration: 1.05,
                            repeat: Infinity,
                            delay: dotIndex * 0.16,
                            ease: "easeInOut",
                          }}
                          className="h-1.5 w-1.5 rounded-full bg-brand-100"
                        />
                      ))}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={handleCharacterClick}
                onFocus={() => setIsHovered(true)}
                onBlur={() => {
                  setIsHovered(false);
                  setIsPinned(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsHovered(false);
                    setIsPinned(false);
                  }
                }}
                animate={{ y: isBubbleOpen ? -4 : 0 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
                aria-expanded={isBubbleOpen}
                aria-controls="about-character-bubble"
                aria-label="Talk to Sareh character illustration"
                className="relative aspect-3/4 w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
              >
                <Image
                  src={content.portraitSrc}
                  alt={content.portraitAlt}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 75vw, 310px"
                  className="object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]"
                />
              </motion.button>
            </motion.div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="where-worked-heading"
        className="border-t border-white/12 py-16 sm:py-24"
      >
        <Container>
          <div className="max-w-2xl">
            <h2
              id="where-worked-heading"
              className="font-title text-[clamp(2rem,4.4vw,3.5rem)] font-normal leading-[0.98] tracking-[0.01em] text-surface-0"
            >
              {content.workHeading}
            </h2>
            <p className="mt-3 max-w-[54ch] text-base leading-6 text-white/75">
              {content.workLead}
            </p>
          </div>

          <div ref={timelineRef} className="relative mt-14 sm:mt-16">
            <div
              aria-hidden="true"
              className="absolute top-3 bottom-3 left-1.25 w-px bg-white/12"
            />

            <motion.div
              aria-hidden="true"
              style={{ scaleY: smoothProgress }}
              className="absolute top-3 bottom-3 left-1.25 w-0.5 translate-x-[-0.5px] origin-top rounded-full bg-linear-to-b from-brand-600 via-brand-100 to-brand-600/30"
            />

            <ol className="divide-y divide-white/10 border-t border-white/10">
              {content.experiences.map((item) => (
                <li
                  key={item.id}
                  className="relative py-10 pl-8 sm:py-14 sm:pl-12"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-12 left-px h-2.5 w-2.5 rounded-full sm:top-15.5",
                      item.isCurrent
                        ? "bg-emerald-400 ring-4 ring-emerald-400/20"
                        : "border border-white/45 bg-charcoal-950",
                    )}
                  />

                  <div className="grid gap-8 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:gap-14">
                    <div className="lg:sticky lg:top-24 lg:self-start">
                      <p
                        className={cn(
                          "font-mono text-xs tracking-wide tabular-nums",
                          item.isCurrent ? "text-emerald-400" : "text-white/50",
                        )}
                      >
                        {item.period}
                      </p>

                      <h3 className="mt-2.5 text-[22px] leading-snug font-semibold tracking-[-0.015em] text-surface-0">
                        {item.role}
                      </h3>

                      <p className="mt-1.5 text-sm font-medium text-white/75">
                        {item.company}
                      </p>
                    </div>

                    <div className="max-w-[68ch]">
                      <p className="text-lg leading-[1.6] text-white/90">
                        {item.summary}
                      </p>

                      {item.layoutKind === "projects" ? (
                        <dl className="mt-6 divide-y divide-white/8 border-t border-white/10">
                          {item.highlights.map((project) => (
                            <div
                              key={project.label ?? project.text}
                              className="grid gap-2 py-4 sm:grid-cols-[164px_minmax(0,1fr)] sm:gap-6"
                            >
                              <dt className="font-mono text-xs leading-6 text-brand-100 tabular-nums">
                                {project.period}
                              </dt>
                              <dd>
                                {project.label && (
                                  <span className="block text-base font-medium text-surface-0">
                                    {project.label}
                                  </span>
                                )}
                                <span className="mt-1 block text-base leading-6 text-white/75">
                                  {project.text}
                                </span>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <dl className="mt-7 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                          {item.highlights.map((highlight, idx) => (
                            <div key={highlight.label ?? idx}>
                              {highlight.label && (
                                <dt className="text-sm font-medium text-surface-0">
                                  {highlight.label}
                                </dt>
                              )}
                              <dd
                                className={cn(
                                  "text-base leading-6 text-white/72",
                                  highlight.label && "mt-1",
                                )}
                              >
                                {highlight.text}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>
    </main>
  );
}
