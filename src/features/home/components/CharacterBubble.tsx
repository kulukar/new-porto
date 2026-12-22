"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { type CSSProperties, useEffect, useState } from "react";
import type { CharacterThought, HeroArtwork } from "@/domain/portfolio";
import { GrassTuft } from "@/features/home/components/GrassTuft";
import { cn } from "@/lib/cn";

interface CharacterBubbleProps {
  artwork: HeroArtwork;
  greeting: CharacterThought;
  thoughts: readonly CharacterThought[];
}

const CHARACTER_LAYER_CLASS =
  "absolute inset-0 transition-opacity will-change-[opacity] motion-reduce:transition-none";

function silhouette(src: string) {
  return { "--silhouette": `url("${src}")` } as CSSProperties;
}

/** Shade on the far side and a lit edge on the side that faces the sun or moon. */
function CharacterLight({ src }: { src: string }) {
  return (
    <span aria-hidden="true" style={silhouette(src)}>
      <span className="hero-character-shade absolute inset-0" />
      <span className="hero-character-lit absolute inset-0" />
      <span className="hero-character-rim absolute inset-0" />
    </span>
  );
}

const GREETING_START_MS = 2300;
const GREETING_MS = 3000;

let hasGreeted = false;

export function CharacterBubble({
  artwork,
  greeting,
  thoughts,
}: CharacterBubbleProps) {
  const [isGreeting, setIsGreeting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const isOpenByVisitor = isHovered || isPinned;
  const isOpen = isOpenByVisitor || isGreeting;
  const activeThought = isOpenByVisitor
    ? (thoughts[activeIndex] ?? thoughts[0])
    : greeting;

  useEffect(() => {
    if (hasGreeted) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = window.setTimeout(() => {
      hasGreeted = true;
      setIsGreeting(true);
    }, GREETING_START_MS);
    const end = window.setTimeout(
      () => setIsGreeting(false),
      GREETING_START_MS + GREETING_MS,
    );
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(end);
    };
  }, []);

  function handleClick() {
    setIsGreeting(false);
    if (!isOpenByVisitor) {
      setIsPinned(true);
      return;
    }

    if (thoughts.length > 1) {
      setActiveIndex((prev) => (prev + 1) % thoughts.length);
      setIsPinned(true);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      setIsGreeting(false);
      setIsHovered(false);
      setIsPinned(false);
    }
  }

  return (
    <div
      className="pointer-events-auto absolute right-[7%] bottom-[5%] z-20 sm:bottom-[8%] lg:right-[9%] lg:bottom-[9%]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence>
        {isOpen && activeThought && (
          <motion.div
            id="character-speech-bubble"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="pointer-events-none absolute right-0 bottom-full mb-1.5 w-max max-w-[220px] origin-bottom-right sm:mb-3 rounded-[14px] border border-line-200 bg-surface-0 px-3.5 py-2.5 shadow-(--shadow-soft) sm:max-w-[240px]"
          >
            <motion.p
              key={activeThought.id}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="text-[13px] leading-[1.4] font-medium text-ink-950"
            >
              {activeThought.message}
            </motion.p>

            <span
              aria-hidden="true"
              className="absolute right-10 -bottom-1.5 h-2.5 w-2.5 rotate-45 border-r border-b border-line-200 bg-surface-0 lg:right-16"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isOpen && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.85 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute bottom-full left-[56%] mb-2 -translate-x-1/2 rounded-full border border-line-200 bg-surface-0 px-2.5 py-1.5 shadow-(--shadow-soft)"
          >
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((dotIndex) => (
                <motion.span
                  key={dotIndex}
                  animate={{ y: [0, -3.5, 0], opacity: [0.45, 1, 0.45] }}
                  transition={{
                    duration: 1.05,
                    repeat: Infinity,
                    delay: dotIndex * 0.16,
                    ease: "easeInOut",
                  }}
                  className="h-1.5 w-1.5 rounded-full bg-brand-600"
                />
              ))}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <span
        aria-hidden="true"
        className="hero-character-glow pointer-events-none absolute -inset-x-[70%] -top-[15%] -bottom-[22%]"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[91.5%] left-[14%] h-[9%] w-[115%] rotate-[-7deg]"
        style={{
          background:
            "radial-gradient(closest-side at 34% 50%, rgb(38 66 20 / 62%), rgb(50 82 24 / 34%) 55%, transparent)",
        }}
      />

      <span
        aria-hidden="true"
        className="hero-character-shadow pointer-events-none absolute inset-0"
        style={silhouette(artwork.characterSrc)}
      />

      <motion.button
        type="button"
        onClick={handleClick}
        onFocus={() => setIsHovered(true)}
        onBlur={() => {
          setIsHovered(false);
          setIsPinned(false);
        }}
        onKeyDown={handleKeyDown}
        animate={{
          scale: isOpen ? 1.02 : 1,
          y: isGreeting ? [0, -9, 0] : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 360,
          damping: 24,
          y: { duration: 0.45, ease: "easeOut" },
        }}
        aria-expanded={isOpen}
        aria-controls="character-speech-bubble"
        aria-label="Talk to Sareh character illustration"
        className="hero-character group relative block aspect-[692/1093] w-[112px] origin-bottom cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 sm:w-[140px] lg:w-[164px]"
      >
        <span
          className={cn(
            CHARACTER_LAYER_CLASS,
            "z-0 ease-out",
            isOpen
              ? "opacity-0 duration-200 delay-75"
              : "opacity-100 duration-200 delay-0",
          )}
        >
          <Image
            src={artwork.characterSrc}
            alt={artwork.characterAlt}
            fill
            unoptimized
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="object-contain select-none"
          />
          <CharacterLight src={artwork.characterSrc} />
        </span>

        <span
          aria-hidden={!isOpen}
          className={cn(
            CHARACTER_LAYER_CLASS,
            "z-10 duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]",
            isOpen ? "opacity-100" : "opacity-0",
          )}
        >
          <Image
            src={artwork.characterHoverSrc}
            alt={artwork.characterHoverAlt}
            fill
            unoptimized
            loading="eager"
            decoding="sync"
            className="object-contain select-none"
          />
          <CharacterLight src={artwork.characterHoverSrc} />
        </span>
      </motion.button>

      <GrassTuft className="hero-grass pointer-events-none absolute bottom-[-1.5%] left-[8%] h-[13%] w-[86%]" />
    </div>
  );
}
