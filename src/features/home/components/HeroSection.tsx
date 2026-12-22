"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import {
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  useRef,
  useState,
} from "react";
import { Container } from "@/components/ui/Container";
import { VariantImage } from "@/components/ui/VariantImage";
import type { HeroArtwork, HeroContent } from "@/domain/portfolio";
import { CharacterBubble } from "@/features/home/components/CharacterBubble";
import { HeroPetals } from "@/features/home/components/HeroPetals";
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
      className="relative isolate flex min-h-[100svh] w-full flex-col justify-start overflow-hidden bg-surface-0"
    >
      <div
        aria-hidden="true"
        style={{ containerType: "size" }}
        className="pointer-events-none absolute inset-0 [--art-y:0.52] sm:[--art-y:0.56] lg:[--art-y:0.58]"
      >
        <div className="absolute" style={artBoxStyle(artwork)}>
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
          <div ref={groundRef} className="absolute inset-0">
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
          </div>
        </div>

        <div className="hero-sky-scrim absolute inset-0" />
      </div>

      <HeroPetals className="pointer-events-none absolute inset-0 z-[5] h-full w-full" />

      <div className="pointer-events-none absolute inset-0 z-20">
        <CharacterBubble artwork={artwork} thoughts={content.thoughts} />
      </div>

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

      <Container className="relative z-30 pt-[clamp(5.5rem,14svh,9rem)] pb-16">
        <motion.div style={{ opacity: copyOpacity }}>
          <motion.div
            data-hero-copy
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex max-w-5xl flex-col items-center text-center [text-shadow:0_2px_20px_rgba(255,255,255,0.65)]"
          >
            <h1
              id="hero-heading"
              className="font-hand text-[clamp(3.25rem,min(7.2vw,12svh),6.5rem)] font-normal leading-[0.98] text-ink-950"
            >
              {content.title.map((line) => (
                <span key={line} className="block">
                  {line}{" "}
                </span>
              ))}
            </h1>

            <p className="mt-4 max-w-[40ch] text-[15px] leading-[1.5] font-normal text-balance text-ink-950/90 sm:text-lg lg:mt-5 lg:text-xl">
              {content.description}
            </p>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
