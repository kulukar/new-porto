"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { CharacterThought, HeroArtwork } from "@/domain/portfolio";
import { GrassTuft } from "@/features/home/components/GrassTuft";
import {
  PETAL_BURST_EVENT,
  type PetalBurst,
} from "@/features/home/components/HeroPetals";
import { cn } from "@/lib/cn";
import { DAYPART_PICK_EVENT, type Daypart } from "@/lib/daypart";

interface CharacterBubbleProps {
  artwork: HeroArtwork;
  greeting: CharacterThought;
  moodReactions: Record<Daypart, CharacterThought>;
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

const GREETING_DELAY_MS = 2300;
const MOOD_REACTION_DELAY_MS = 700;
const SPOKEN_MS = 3200;
const HOVER_CLOSE_DELAY_MS = 220;

let hasGreeted = false;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CharacterBubble({
  artwork,
  greeting,
  moodReactions,
  thoughts,
}: CharacterBubbleProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const spokenTimers = useRef<number[]>([]);
  const hoverTimer = useRef(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  /** A line the character says on its own: the greeting or a mood reaction. */
  const [spoken, setSpoken] = useState<CharacterThought | null>(null);

  const isOpenByVisitor = isHovered || isPinned;
  const isOpen = isOpenByVisitor || spoken !== null;
  const activeThought = isOpenByVisitor ? thoughts[activeIndex] : spoken;

  const hop = useCallback(() => {
    if (!buttonRef.current || prefersReducedMotion()) return;
    animate(
      buttonRef.current,
      { y: [0, -10, 0] },
      { duration: 0.42, ease: "easeOut" },
    );
  }, []);

  const clearSpokenTimers = useCallback(() => {
    spokenTimers.current.forEach((timer) => window.clearTimeout(timer));
    spokenTimers.current = [];
  }, []);

  const stopSpeaking = useCallback(() => {
    clearSpokenTimers();
    setSpoken(null);
  }, [clearSpokenTimers]);

  const say = useCallback(
    (thought: CharacterThought, delay: number) => {
      clearSpokenTimers();
      spokenTimers.current = [
        window.setTimeout(() => {
          setSpoken(thought);
          hop();
        }, delay),
        window.setTimeout(() => setSpoken(null), delay + SPOKEN_MS),
      ];
    },
    [clearSpokenTimers, hop],
  );

  const close = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    stopSpeaking();
    setIsHovered(false);
    setIsPinned(false);
  }, [stopSpeaking]);

  useEffect(() => {
    if (!hasGreeted) say(greeting, GREETING_DELAY_MS);
    const greeted = window.setTimeout(() => {
      hasGreeted = true;
    }, GREETING_DELAY_MS);

    const handleDaypartPick = (event: Event) => {
      const daypart = (event as CustomEvent<Daypart>).detail;
      say(moodReactions[daypart], MOOD_REACTION_DELAY_MS);
    };
    window.addEventListener(DAYPART_PICK_EVENT, handleDaypartPick);

    return () => {
      window.clearTimeout(greeted);
      window.clearTimeout(hoverTimer.current);
      clearSpokenTimers();
      window.removeEventListener(DAYPART_PICK_EVENT, handleDaypartPick);
    };
  }, [clearSpokenTimers, greeting, moodReactions, say]);

  useEffect(() => {
    if (!isPinned) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [close, isPinned]);

  function handleClick() {
    stopSpeaking();
    if (isOpenByVisitor) {
      setActiveIndex((index) => (index + 1) % thoughts.length);
    }
    setIsPinned(true);
    hop();

    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    window.dispatchEvent(
      new CustomEvent<PetalBurst>(PETAL_BURST_EVENT, {
        detail: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 4 },
      }),
    );
  }

  /** Touch also sends these events, but there a tap opens the bubble instead. */
  function handlePointerEnter(event: ReactPointerEvent) {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    setIsHovered(true);
  }

  /** The short wait lets the pointer cross the gap to the link in the bubble. */
  function handlePointerLeave(event: ReactPointerEvent) {
    if (event.pointerType !== "mouse") return;
    hoverTimer.current = window.setTimeout(
      () => setIsHovered(false),
      HOVER_CLOSE_DELAY_MS,
    );
  }

  return (
    <div
      ref={rootRef}
      className="pointer-events-auto absolute right-[7%] bottom-[5%] z-20 sm:bottom-[8%] lg:right-[9%] lg:bottom-[9%]"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setIsPinned(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          buttonRef.current?.focus();
          close();
        }
      }}
    >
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
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        animate={{ scale: isOpen ? 1.02 : 1 }}
        transition={{ type: "spring", stiffness: 360, damping: 24 }}
        aria-expanded={isOpen}
        aria-controls="character-speech-bubble"
        aria-label="Talk to Sareh character illustration"
        className="hero-character group relative block aspect-[692/1093] w-[112px] origin-bottom cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 max-sm:[@media(max-height:700px)]:w-[94px] sm:w-[140px] lg:w-[164px]"
      >
        <span
          className={cn(
            "absolute inset-0 block",
            !isOpen && "hero-character-idle",
          )}
        >
          <span
            className={cn(
              CHARACTER_LAYER_CLASS,
              "hero-pose-rest z-0 ease-out",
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
              "hero-pose-wave z-10 duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]",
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
        </span>
      </motion.button>

      <GrassTuft className="hero-grass pointer-events-none absolute bottom-[-1.5%] left-[8%] h-[13%] w-[86%]" />

      <div aria-live="polite">
        <AnimatePresence>
          {isOpen && activeThought && (
            <motion.div
              id="character-speech-bubble"
              initial={{ opacity: 0, y: 10, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="absolute -right-3.5 bottom-full mb-1.5 w-max max-w-[34vw] origin-bottom-right rounded-[14px] border border-line-200 bg-surface-0 px-3.5 py-2.5 shadow-(--shadow-soft) sm:right-0 sm:mb-3 sm:max-w-[300px] lg:-right-4"
            >
              <motion.p
                key={activeThought.id}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="text-[13px] leading-[1.4] font-medium text-ink-950"
              >
                {activeThought.href ? (
                  <Link
                    href={activeThought.href}
                    className="relative z-10 -mx-3.5 -my-2.5 block rounded-[14px] px-3.5 py-3 text-brand-600 underline decoration-[1.5px] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                  >
                    {activeThought.message}
                  </Link>
                ) : (
                  activeThought.message
                )}
              </motion.p>

              <span
                aria-hidden="true"
                className="absolute right-14 -bottom-1.5 h-2.5 w-2.5 rotate-45 border-r border-b border-line-200 bg-surface-0 sm:right-10 lg:right-20"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
