"use client";

import Image from "next/image";
import { type KeyboardEvent, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { VariantImage } from "@/components/ui/VariantImage";
import type { PlaygroundContent } from "@/domain/portfolio";
import { cn } from "@/lib/cn";

interface PlaygroundSectionProps {
  content: PlaygroundContent;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-text)";

const PANEL_ID = "playground-screen";
const tabId = (id: string) => `playground-tab-${id}`;

function Projector() {
  return (
    <svg
      viewBox="0 0 72 94"
      aria-hidden="true"
      className="cinema-projector z-10"
    >
      <path
        d="M14 40 4 92M54 40l10 52"
        stroke="#3b2d1f"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect y="2" width="64" height="42" rx="5" fill="#5b4630" />
      <rect y="2" width="64" height="6" rx="3" fill="#8b6d49" />
      <circle cx="20" cy="26" r="9" fill="#33261a" />
      <circle cx="62" cy="17" r="9" fill="#fff3c9" className="max-xl:hidden" />
      <circle cx="35" cy="9" r="9" fill="#fff3c9" className="xl:hidden" />
    </svg>
  );
}

/** The last stop of the walk: an outdoor cinema on the night meadow. */
export function PlaygroundSection({ content }: PlaygroundSectionProps) {
  const { experiments } = content;
  const [active, setActive] = useState(0);
  const [screen, setScreen] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const current = experiments[active];
  const count = current.screens.length;

  function pick(index: number) {
    if (index === active) return;
    setActive(index);
    setScreen(0);
  }

  function step(delta: number) {
    setScreen((screen + delta + count) % count);
  }

  function handleTabKey(event: KeyboardEvent) {
    const last = experiments.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
    tabsRef.current
      ?.querySelectorAll<HTMLButtonElement>("[role=tab]")
      [next]?.focus();
  }

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="work-scene-dark relative flex items-center overflow-x-clip xl:min-h-svh"
    >
      <div aria-hidden="true" className="cinema-meadow">
        <VariantImage
          set={content.meadow}
          alt=""
          fill
          sizes="(max-width: 767px) 90vw, 100vw"
          className="object-cover object-[50%_72%]"
        />
      </div>
      <Container className="relative grid pt-16 pb-36 sm:pb-44 xl:grid-cols-12 xl:grid-rows-[auto_1fr] xl:gap-x-10 xl:pt-20 xl:pb-40">
        <div className="work-copy relative xl:col-span-4">
          <h2
            id="playground-heading"
            className="font-hand text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[0.95] text-(--work-text)"
          >
            {content.heading}
          </h2>
          <p className="mt-3 max-w-[34ch] text-lg leading-normal text-pretty text-(--work-text)">
            {content.description}
          </p>
        </div>

        <div className="cinema z-10 mt-10 max-xl:max-w-3xl xl:col-span-8 xl:col-start-5 xl:row-span-2 xl:row-start-1 xl:mt-4">
          <div className="cinema-stage">
            <span aria-hidden="true" className="cinema-pole right-full" />
            <span aria-hidden="true" className="cinema-pole left-full" />
            <div
              key={`${current.id}-${screen}`}
              aria-hidden="true"
              className="cinema-beam cinema-flicker"
            />
            <div
              id={PANEL_ID}
              role="tabpanel"
              aria-labelledby={tabId(current.id)}
              className="cinema-cloth"
            >
              {experiments.map((experiment, experimentIndex) =>
                experiment.screens.map(({ image, alt }, screenIndex) => {
                  const isCurrent = experimentIndex === active;
                  // Later screens only load once their concept is picked.
                  if (!isCurrent && screenIndex > 0) return null;
                  return (
                    <VariantImage
                      key={image.path}
                      set={image}
                      alt={alt}
                      fill
                      sizes="(max-width: 860px) 92vw, 860px"
                      data-on={isCurrent && screenIndex === screen}
                      className="cinema-picture object-cover object-top"
                    />
                  );
                }),
              )}
            </div>

            {count > 1 && (
              <div className="absolute top-full left-0 z-10 mt-1.5 flex items-center text-(--work-text) xl:mt-3">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous screen"
                  className={cn("size-11 cursor-pointer text-lg", FOCUS_RING)}
                >
                  ←
                </button>
                <span
                  aria-live="polite"
                  className="min-w-9 text-center text-sm font-medium tabular-nums"
                >
                  {screen + 1} / {count}
                </span>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next screen"
                  className={cn("size-11 cursor-pointer text-lg", FOCUS_RING)}
                >
                  →
                </button>
              </div>
            )}

            <span aria-hidden="true" className="cinema-character-shade" />
            <Image
              src={content.characterSrc}
              alt=""
              width={692}
              height={1093}
              sizes="(max-width: 768px) 25vw, 190px"
              className="cinema-character"
            />
            <Projector />
          </div>
        </div>

        <div className="relative z-10 mt-6 xl:col-span-4 xl:row-start-2 xl:mt-8">
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Concepts"
            onKeyDown={handleTabKey}
            className="flex gap-x-7 xl:flex-col xl:items-start"
          >
            {experiments.map(({ id, title }, index) => {
              const selected = index === active;
              return (
                <button
                  key={id}
                  id={tabId(id)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={PANEL_ID}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => pick(index)}
                  className={cn(
                    "min-h-11 cursor-pointer font-hand text-[1.875rem] leading-none decoration-2 underline-offset-8 transition-colors xl:min-h-12 xl:text-[2.25rem]",
                    selected
                      ? "text-[#fff3b0] underline"
                      : "text-(--work-text) hover:text-[#fff3b0]",
                    FOCUS_RING,
                  )}
                >
                  {title}
                </button>
              );
            })}
          </div>
          {/* Stacked, so the page keeps its height when the concept changes. */}
          <div className="mt-3 grid max-w-[44ch] xl:max-w-[30ch]">
            {experiments.map(({ id, description }, index) => (
              <p
                key={id}
                className={cn(
                  "col-start-1 row-start-1 text-base leading-normal text-pretty text-(--work-text)",
                  index !== active && "invisible",
                )}
              >
                {description}
              </p>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
