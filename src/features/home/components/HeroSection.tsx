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

          <motion.a
            href={content.ctaHref}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="group mt-7 inline-flex items-center gap-3 rounded-full bg-ink-950 py-2 pr-2 pl-5 text-sm font-medium text-surface-0 shadow-[0_14px_34px_rgb(17_19_24/22%)] transition-colors [text-shadow:none] hover:bg-charcoal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-950 sm:mt-8 sm:text-base"
          >
            <span>{content.ctaLabel}</span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-0 text-ink-950 transition-transform duration-200 group-hover:translate-y-0.5">
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 3.5V12.5M8 12.5L4 8.5M8 12.5L12 8.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </motion.a>
        </motion.div>
      </Container>

      <CharacterBubble artwork={content.artwork} thoughts={content.thoughts} />
    </section>
  );
}
