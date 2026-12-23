"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type {
  CharacterPose,
  CharacterThought,
  HeroArtwork,
} from "@/domain/portfolio";
import { GrassTuft } from "@/features/home/components/GrassTuft";
import { HeroKite } from "@/features/home/components/HeroKite";
import {
  PETAL_BURST_EVENT,
  type PetalBurst,
} from "@/features/home/components/HeroPetals";
import { cn } from "@/lib/cn";
import { DAYPART_PICK_EVENT, type Daypart } from "@/lib/daypart";
import { isSplashPlaying, SPLASH_END_EVENT } from "@/lib/splash";

interface CharacterBubbleProps {
  artwork: HeroArtwork;
  greeting: CharacterThought;
  moodReactions: Record<Daypart, CharacterThought>;
  thoughts: readonly CharacterThought[];
}

const POSES: readonly CharacterPose[] = ["hold", "gasp", "talk"];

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
/** After the splash the character is already there, so the wait is short. */
const SPLASH_GREETING_DELAY_MS = 800;
const MOOD_REACTION_DELAY_MS = 700;
const SPOKEN_MS = 3200;
/** How long the surprise lasts before the character talks. */
const GASP_MS = 950;
/** The bubble closes by itself, so the next kite can go up. */
const TALK_MS = 7000;
const NEW_KITE_DELAY_MS = 900;
/** The time a loose kite needs to leave the sky. */
const FLY_OFF_MS = 3600;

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
  const handRef = useRef<HTMLSpanElement>(null);
  const spokenTimers = useRef<number[]>([]);
  const gaspTimer = useRef(0);
  const slippedAt = useRef(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [isKiteLoose, setIsKiteLoose] = useState(false);
  const [isGasping, setIsGasping] = useState(false);
  const [flight, setFlight] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  /** A line the character says on its own: the greeting or a mood reaction. */
  const [spoken, setSpoken] = useState<CharacterThought | null>(null);

  const isOpen = isTalking || spoken !== null;
  const activeThought = isTalking ? thoughts[activeIndex] : spoken;
  const pose: CharacterPose = isGasping
    ? "gasp"
    : isKiteLoose
      ? "talk"
      : "hold";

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

  const stopTalking = useCallback(() => {
    setIsTalking(false);
    setActiveIndex((index) => (index + 1) % thoughts.length);
  }, [thoughts.length]);

  useEffect(() => {
    let greeted = 0;
    const greet = (delay: number) => {
      if (hasGreeted) return;
      say(greeting, delay);
      greeted = window.setTimeout(() => {
        hasGreeted = true;
      }, delay);
    };
    const handleSplashEnd = () => {
      hop();
      greet(SPLASH_GREETING_DELAY_MS);
    };
    if (isSplashPlaying()) {
      window.addEventListener(SPLASH_END_EVENT, handleSplashEnd, { once: true });
    } else {
      greet(GREETING_DELAY_MS);
    }

    const handleDaypartPick = (event: Event) => {
      const daypart = (event as CustomEvent<Daypart>).detail;
      say(moodReactions[daypart], MOOD_REACTION_DELAY_MS);
    };
    window.addEventListener(DAYPART_PICK_EVENT, handleDaypartPick);

    return () => {
      window.clearTimeout(greeted);
      window.clearTimeout(gaspTimer.current);
      clearSpokenTimers();
      window.removeEventListener(DAYPART_PICK_EVENT, handleDaypartPick);
      window.removeEventListener(SPLASH_END_EVENT, handleSplashEnd);
    };
  }, [clearSpokenTimers, greeting, hop, moodReactions, say]);

  useEffect(() => {
    if (!isTalking) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) stopTalking();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isTalking, stopTalking]);

  /** Each new line starts the wait again. Pointing at the bubble holds it. */
  useEffect(() => {
    if (!isTalking || isHovered) return;
    const timer = window.setTimeout(() => {
      const isLinkFocused = document.activeElement?.closest(
        "#character-speech-bubble",
      );
      if (!isLinkFocused) stopTalking();
    }, TALK_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isHovered, isTalking, stopTalking]);

  useEffect(() => {
    if (!isKiteLoose || isGasping || isTalking) return;
    const flownFor = performance.now() - slippedAt.current;
    const timer = window.setTimeout(
      () => {
        setFlight((count) => count + 1);
        setIsKiteLoose(false);
      },
      Math.max(NEW_KITE_DELAY_MS, FLY_OFF_MS - flownFor),
    );
    return () => window.clearTimeout(timer);
  }, [isGasping, isKiteLoose, isTalking]);

  function burstPetals() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    window.dispatchEvent(
      new CustomEvent<PetalBurst>(PETAL_BURST_EVENT, {
        detail: {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 4,
        },
      }),
    );
  }

  function handleClick() {
    if (isGasping) return;
    stopSpeaking();
    hop();
    burstPetals();

    if (isKiteLoose) {
      if (isTalking) setActiveIndex((index) => (index + 1) % thoughts.length);
      setIsTalking(true);
      return;
    }

    slippedAt.current = performance.now();
    setIsKiteLoose(true);
    setIsGasping(true);
    gaspTimer.current = window.setTimeout(() => {
      setIsGasping(false);
      setIsTalking(true);
    }, GASP_MS);
  }

  return (
    <>
      <HeroKite
        sails={artwork.kites}
        flight={flight}
        isLoose={isKiteLoose}
        isTugged={isHovered}
        handRef={handRef}
      />
      <div
        ref={rootRef}
        className="hero-figure pointer-events-auto absolute right-[7%] bottom-[5%] z-20 sm:bottom-[8%] lg:right-[9%] lg:bottom-[9%]"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setIsHovered(true);
        }}
        onPointerLeave={() => setIsHovered(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isTalking) {
            buttonRef.current?.focus();
            stopTalking();
          }
        }}
      >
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
          style={silhouette(artwork.characterSrcs[pose])}
        />

        <motion.button
          ref={buttonRef}
          type="button"
          onClick={handleClick}
          animate={{ scale: isOpen ? 1.02 : 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          aria-expanded={isOpen}
          aria-controls="character-speech-bubble"
          aria-label={isKiteLoose ? "Talk to Sareh" : "Let go of Sareh's kite"}
          className="hero-character group relative block aspect-[692/1093] w-[112px] origin-bottom cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 max-sm:[@media(max-height:700px)]:w-[94px] sm:w-[140px] lg:w-[164px]"
        >
          <span
            className={cn(
              "absolute inset-0 block",
              !isOpen && "hero-character-idle",
            )}
          >
            {POSES.map((name) => (
              <span
                key={name}
                aria-hidden={name !== pose}
                className={cn(
                  "hero-pose absolute inset-0",
                  name === pose ? "hero-pose-active" : "opacity-0",
                )}
              >
                <Image
                  src={artwork.characterSrcs[name]}
                  alt={artwork.characterAlt}
                  fill
                  unoptimized
                  loading="eager"
                  decoding="sync"
                  fetchPriority={name === "hold" ? "high" : "low"}
                  className="object-contain select-none"
                />
                <CharacterLight src={artwork.characterSrcs[name]} />
              </span>
            ))}
            <span
              ref={handRef}
              aria-hidden="true"
              className="absolute top-[19.4%] left-[14.6%]"
            />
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
                className="hero-bubble absolute -right-3.5 bottom-full mb-3 w-max max-w-[34vw] origin-bottom-right px-3.5 pt-2.5 pb-3 sm:right-0 sm:mb-4 sm:max-w-none sm:whitespace-nowrap sm:px-5 sm:pt-3 sm:pb-3.5 lg:-right-4"
              >
                <motion.p
                  key={activeThought.id}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="font-hand text-[17px] leading-[1.15] text-pretty text-ink-950 sm:text-[21px]"
                >
                  {activeThought.href ? (
                    <Link
                      href={activeThought.href}
                      className="relative z-10 -mx-3.5 -mt-2.5 -mb-3 block rounded-[18px] px-3.5 pt-2.5 pb-3 underline decoration-[1.5px] underline-offset-4 hover:decoration-[2.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-950 sm:-mx-5 sm:-mt-3 sm:-mb-3.5 sm:px-5 sm:pt-3 sm:pb-3.5"
                    >
                      {activeThought.message}
                    </Link>
                  ) : (
                    activeThought.message
                  )}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
