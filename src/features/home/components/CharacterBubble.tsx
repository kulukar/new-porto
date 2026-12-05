"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import type { CharacterThought, HeroArtwork } from "@/domain/portfolio";
import { GrassTuft } from "@/features/home/components/GrassTuft";
import { cn } from "@/lib/cn";

interface CharacterBubbleProps {
  artwork: HeroArtwork;
  thoughts: readonly CharacterThought[];
}

const SPRITE_BASE_CLASS =
  "absolute top-[-290.93%] left-[-177.05%] h-[550.40%] w-[435.13%] max-w-none select-none will-change-[opacity]";

export function CharacterBubble({ artwork, thoughts }: CharacterBubbleProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const isOpen = isHovered || isPinned;
  const activeThought = thoughts[activeIndex] ?? thoughts[0];

  function handleClick() {
    if (!isOpen) {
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
      setIsHovered(false);
      setIsPinned(false);
    }
  }

  return (
    <div
      className="pointer-events-auto absolute right-4 bottom-4 z-20 sm:right-8 sm:bottom-8 lg:right-14 lg:bottom-10"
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
            className="pointer-events-none absolute right-2 bottom-full mb-3 w-max max-w-[220px] origin-bottom-right rounded-[14px] border border-line-200 bg-surface-0 px-3.5 py-2.5 shadow-(--shadow-soft) sm:right-4 sm:max-w-[240px]"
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
              className="absolute right-8 -bottom-1.5 h-2.5 w-2.5 rotate-45 border-r border-b border-line-200 bg-surface-0 sm:right-10"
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
            className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-line-200 bg-surface-0 px-2.5 py-1.5 shadow-(--shadow-soft)"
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
        className="pointer-events-none absolute -inset-x-[2%] top-[90.5%] h-[10%]"
        style={{
          background:
            "radial-gradient(closest-side, rgb(30 52 16 / 50%), transparent)",
        }}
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
        animate={{ y: isOpen ? -4 : 0, scale: isOpen ? 1.02 : 1 }}
        transition={{ type: "spring", stiffness: 360, damping: 24 }}
        aria-expanded={isOpen}
        aria-controls="character-speech-bubble"
        aria-label="Talk to Sareh character illustration"
        className="hero-character-grade group relative block aspect-[353/496] w-[135px] origin-bottom cursor-pointer overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 sm:w-[175px] lg:w-[220px]"
      >
        <Image
          src={artwork.characterSrc}
          alt={artwork.characterAlt}
          width={1536}
          height={2730}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          sizes="(max-width: 640px) 600px, (max-width: 1024px) 780px, 980px"
          className={cn(
            SPRITE_BASE_CLASS,
            "z-0 transition-opacity ease-out motion-reduce:transition-none",
            isOpen
              ? "opacity-0 duration-200 delay-75"
              : "opacity-100 duration-200 delay-0",
          )}
        />

        <Image
          src={artwork.characterHoverSrc}
          alt={artwork.characterHoverAlt}
          aria-hidden={!isOpen}
          width={1536}
          height={2730}
          loading="eager"
          decoding="sync"
          sizes="(max-width: 640px) 600px, (max-width: 1024px) 780px, 980px"
          className={cn(
            SPRITE_BASE_CLASS,
            "z-10 transition-opacity duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isOpen ? "opacity-100" : "opacity-0",
          )}
        />
      </motion.button>

      <GrassTuft className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
