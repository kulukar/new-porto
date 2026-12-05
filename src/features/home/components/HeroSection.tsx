"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import type { HeroContent } from "@/domain/portfolio";
import { CharacterBubble } from "@/features/home/components/CharacterBubble";

interface HeroSectionProps {
  content: HeroContent;
}

export function HeroSection({ content }: HeroSectionProps) {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-surface-0"
    >
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={content.artwork.backgroundSrc}
          alt=""
          aria-hidden="true"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[50%_52%] sm:object-[50%_56%] lg:object-[50%_58%]"
        />

        <div
          aria-hidden="true"
          className="hero-sky-scrim absolute inset-0"
        />
      </div>

      <Container className="relative z-20 pt-20 pb-36 sm:py-24 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex max-w-5xl flex-col items-center text-center [text-shadow:0_2px_20px_rgba(255,255,255,0.65)]"
        >
          <h1
            id="hero-heading"
            className="font-title text-[clamp(2.75rem,6.67vw,6rem)] font-normal leading-[1.02] tracking-[0.01em] text-ink-950"
          >
            {content.title}
          </h1>

          <p className="mt-4 max-w-[54ch] text-base leading-[1.55] font-normal text-ink-950/90 sm:text-lg lg:mt-5 lg:text-xl lg:leading-[1.5]">
            {content.description}
          </p>
        </motion.div>
      </Container>

      <CharacterBubble artwork={content.artwork} thoughts={content.thoughts} />
    </section>
  );
}
