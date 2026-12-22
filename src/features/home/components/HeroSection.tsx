"use client";

import {
  AnimatePresence,
  type MotionValue,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Container } from "@/components/ui/Container";
import { VariantImage } from "@/components/ui/VariantImage";
import type { HeroArtwork, HeroContent } from "@/domain/portfolio";
import { CharacterBubble } from "@/features/home/components/CharacterBubble";
import { HeroCelestial } from "@/features/home/components/HeroCelestial";
import { HeroMood } from "@/features/home/components/HeroMood";
import { HeroPetals } from "@/features/home/components/HeroPetals";
import { HeroSkyLife } from "@/features/home/components/HeroSkyLife";
import { HeroTitle } from "@/features/home/components/HeroTitle";
import {
  MeadowFlower,
  type MeadowFlowerData,
} from "@/features/home/components/MeadowFlower";

interface HeroSectionProps {
  content: HeroContent;
}

const MAX_FLOWERS = 14;
const GRASS_START = 0.62;
const FLOWER_COLORS = ["#ffffff", "#ffe3ec", "#fff4c7"];
const ART_SIZES = "(max-aspect-ratio: 9/16) 57vh, 100vw";
const TREES_SIZES = "(max-aspect-ratio: 9/16) 30vh, 52vw";

function artBoxStyle({ width, height }: HeroArtwork): CSSProperties {
  const boxWidth = `max(100cqw, calc(100cqh * ${width} / ${height}))`;
  const boxHeight = `max(100cqh, calc(100cqw * ${height} / ${width}))`;
  return {
    width: boxWidth,
    height: boxHeight,
    left: `calc((100cqw - ${boxWidth}) / 2)`,
    top: `calc((100cqh - ${boxHeight}) * var(--art-y, 0.58))`,
  };
}

const DRIFT_SPRING = { stiffness: 55, damping: 18 };

/** How far each layer moves with the pointer, in px. Nearer layers move more. */
const DEPTH = { sky: 3, celestial: 5, ground: 8, character: 14 } as const;

function useDepth(x: MotionValue<number>, y: MotionValue<number>, px: number) {
  return {
    x: useTransform(x, (value) => value * -px),
    y: useTransform(y, (value) => value * -px * 0.5),
  };
}

/** Pointer position from -1 to 1. Stays at 0 on touch and with reduced motion. */
function usePointerDrift() {
  const x = useSpring(0, DRIFT_SPRING);
  const y = useSpring(0, DRIFT_SPRING);

  useEffect(() => {
    const allowed = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const handlePointerMove = (event: PointerEvent) => {
      if (!allowed.matches || window.scrollY > window.innerHeight) return;
      x.set((event.clientX / window.innerWidth) * 2 - 1);
      y.set((event.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [x, y]);

  return { x, y };
}

export function HeroSection({ content }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const nextFlowerId = useRef(0);
  const [flowers, setFlowers] = useState<MeadowFlowerData[]>([]);
  const { artwork } = content;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const nightOpacity = useTransform(scrollYProgress, [0.05, 0.8], [0, 1]);
  const edgeOpacity = useTransform(scrollYProgress, [0, 0.35], [0, 1]);
  const copyOpacity = useTransform(scrollYProgress, [0.15, 0.5], [1, 0]);

  const drift = usePointerDrift();
  const skyDepth = useDepth(drift.x, drift.y, DEPTH.sky);
  const celestialDepth = useDepth(drift.x, drift.y, DEPTH.celestial);
  const groundDepth = useDepth(drift.x, drift.y, DEPTH.ground);
  const characterDepth = useDepth(drift.x, drift.y, DEPTH.character);

  function handleClick(event: ReactMouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("a, button, [data-hero-copy]")) return;

    const section = event.currentTarget.getBoundingClientRect();
    if ((event.clientY - section.top) / section.height < GRASS_START) return;

    const ground = groundRef.current?.getBoundingClientRect();
    if (!ground) return;

    const flower: MeadowFlowerData = {
      id: nextFlowerId.current++,
      x: ((event.clientX - ground.left) / ground.width) * 100,
      y: ((event.clientY - ground.top) / ground.height) * 100,
      size: 22 + Math.random() * 14,
      rotate: Math.random() * 72,
      color: FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)],
    };
    setFlowers((current) => [...current.slice(-(MAX_FLOWERS - 1)), flower]);
  }

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      onClick={handleClick}
      className="relative isolate flex min-h-[100svh] w-full flex-col justify-center overflow-clip bg-surface-0"
    >
      <div
        aria-hidden="true"
        style={{ containerType: "size" }}
        className="pointer-events-none absolute inset-0 [--art-y:0.52] sm:[--art-y:0.56] lg:[--art-y:0.58]"
      >
        <div className="absolute" style={artBoxStyle(artwork)}>
          <motion.div style={skyDepth} className="absolute inset-0">
            <div className="hero-clouds absolute inset-0">
              <VariantImage
                set={artwork.sky}
                alt=""
                fill
                loading="eager"
                fetchPriority="high"
                sizes={ART_SIZES}
                className="object-cover"
              />
            </div>
          </motion.div>
          <motion.div
            ref={groundRef}
            style={groundDepth}
            className="hero-ground absolute inset-0"
          >
            <VariantImage
              set={artwork.meadow}
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
              sizes={ART_SIZES}
              className="object-cover"
            />
            <div
              className="hero-trees absolute"
              style={{
                transformOrigin: "50% 100%",
                left: `${artwork.treesBox.left}%`,
                top: `${artwork.treesBox.top}%`,
                width: `${artwork.treesBox.width}%`,
                height: `${artwork.treesBox.height}%`,
              }}
            >
              <VariantImage
                set={artwork.trees}
                alt=""
                fill
                loading="eager"
                sizes={TREES_SIZES}
                className="object-cover"
              />
            </div>
            <AnimatePresence>
              {flowers.map((flower) => (
                <MeadowFlower key={flower.id} flower={flower} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>

        <div className="hero-sky-scrim absolute inset-0" />
      </div>

      <HeroMood />

      <div
        aria-hidden="true"
        style={{ containerType: "size" }}
        className="pointer-events-none absolute inset-0 z-[4] overflow-clip [--art-y:0.52] sm:[--art-y:0.56] lg:[--art-y:0.58]"
      >
        <motion.div
          className="absolute"
          style={{ ...artBoxStyle(artwork), ...skyDepth }}
        >
          <div
            className="hero-clouds hero-cloud-rim absolute inset-0"
            style={
              { "--rim-map": `url("${artwork.skyRimSrc}")` } as CSSProperties
            }
          />
        </motion.div>
      </div>
      <HeroSkyLife />

      <HeroPetals className="pointer-events-none absolute inset-0 z-[5] h-full w-full" />

      <motion.div
        style={celestialDepth}
        className="pointer-events-none absolute inset-0 z-[6]"
      >
        <HeroCelestial />
      </motion.div>

      <motion.div
        style={characterDepth}
        className="pointer-events-none absolute inset-0 z-20"
      >
        <CharacterBubble
          artwork={artwork}
          greeting={content.greeting}
          moodReactions={content.moodReactions}
          thoughts={content.thoughts}
        />
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={{ opacity: nightOpacity }}
        className="hero-night pointer-events-none absolute inset-0 z-[25]"
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: edgeOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-1/4 bg-gradient-to-b from-transparent to-charcoal-950"
      />

      <Container className="daypart-ink pointer-events-none relative z-30 pt-20 pb-36 sm:py-24 lg:py-20">
        <motion.div style={{ opacity: copyOpacity }}>
          <div
            data-hero-copy
            className="mx-auto flex max-w-5xl *:pointer-events-auto flex-col items-center text-center [text-shadow:0_2px_20px_rgba(255,255,255,0.65)]"
          >
            <HeroTitle title={content.title} />

            <p className="hero-description mt-4 max-w-[46ch] text-base leading-[1.45] font-medium text-balance text-ink-950 sm:text-lg md:max-w-none md:whitespace-pre-line lg:mt-5 lg:text-[19px]">
              {content.description}
            </p>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
