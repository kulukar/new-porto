"use client";

import { useEffect, useRef, useState } from "react";
import { FooterCharacter } from "@/components/layout/FooterCharacter";
import { MotionFade } from "@/components/motion/MotionFade";
import { Container } from "@/components/ui/Container";
import { MoonCraters } from "@/components/ui/MoonCraters";
import { VariantImage } from "@/components/ui/VariantImage";
import type { ContactContent } from "@/domain/portfolio";

interface ContactSectionProps {
  content: ContactContent;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream-50";

/** Left and top in percent of the sky, then size in px. */
const STARS = [
  [4, 9, 2],
  [11, 4, 1.5],
  [19, 11, 2],
  [27, 6, 2.5],
  [36, 12, 1.5],
  [44, 5, 2],
  [51, 13, 2],
  [57, 7, 1.5],
  [63, 17, 2.5],
  [68, 5, 2],
  [71, 27, 1.5],
  [88, 6, 2],
  [94, 13, 2.5],
  [97, 24, 1.5],
] as const;

/** Only from md up, where the right half of the sky is free of text. */
const WIDE_STARS = [
  [59, 31, 2],
  [62, 42, 1.5],
  [67, 37, 2],
  [73, 41, 2.5],
  [87, 33, 2],
  [92, 38, 1.5],
  [96, 45, 2],
] as const;

const FIREFLIES = [
  [9, 80],
  [33, 88],
  [58, 78],
  [70, 90],
  [93, 74],
] as const;

type CopyState = "idle" | "copied" | "failed";

const COPY_LABEL: Record<CopyState, string> = {
  idle: "Copy",
  copied: "Copied",
  failed: "Copy failed",
};

function Star({
  star: [left, top, size],
  index,
}: {
  star: readonly [number, number, number];
  index: number;
}) {
  return (
    <span
      className="footer-star"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: size,
        height: size,
        animationDelay: `${index * -1.3}s`,
      }}
    />
  );
}

function NightSky({ content }: ContactSectionProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="footer-veil">
        <div className="footer-painting">
          <VariantImage
            set={content.sky}
            alt=""
            fill
            sizes="(max-width: 767px) 68vh, max(100vw, 92vh)"
            className="footer-art object-cover"
          />
        </div>
      </div>

      {STARS.map((star, index) => (
        <Star key={star[0]} star={star} index={index} />
      ))}
      <div className="max-md:hidden">
        {WIDE_STARS.map((star, index) => (
          <Star key={star[0]} star={star} index={index} />
        ))}
      </div>

      <div className="footer-moon">
        <span className="hero-disc hero-disc-moon">
          <MoonCraters />
        </span>
      </div>
      <span className="footer-shooting-star" />

      {FIREFLIES.map(([left, top], index) => (
        <span
          key={left}
          className="work-firefly"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            animationDelay: `${index * -1.1}s`,
          }}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-[#0b140f]/85 to-transparent" />
    </div>
  );
}

/** The end of every page: the view rises from the meadow to the night sky. */
export function ContactSection({ content }: ContactSectionProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [copyState, setCopyState] = useState<CopyState>("idle");

  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function handleCopyEmail() {
    let result: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(content.email);
    } catch {
      result = "failed";
    }
    setCopyState(result);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopyState("idle"), 2000);
  }

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="footer-sky relative isolate flex min-h-svh flex-col text-cream-50"
    >
      <NightSky content={content} />

      <Container className="flex flex-1 flex-col pt-40 pb-24 md:pt-[max(8rem,20svh)] lg:pb-9">
        <MotionFade inView className="max-w-3xl">
          <h2
            id="contact-heading"
            className="font-hand text-[clamp(2.75rem,6vw,5.375rem)] leading-none text-balance"
          >
            {content.heading}
          </h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-normal text-pretty">
            {content.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={`mailto:${content.email}`}
              className={`font-hand text-[clamp(1.5rem,7.2vw,3rem)] leading-tight whitespace-nowrap text-[#fff3b0] underline decoration-2 underline-offset-8 transition-colors hover:text-cream-50 ${FOCUS_RING}`}
            >
              {content.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className={`min-h-11 min-w-22 cursor-pointer rounded-full border-[1.5px] border-current px-5 text-base font-medium transition-colors hover:bg-cream-50 hover:text-ink-950 ${FOCUS_RING}`}
            >
              <span aria-hidden="true">{COPY_LABEL[copyState]}</span>
              <span className="sr-only">Copy email address</span>
            </button>
            <span role="status" className="sr-only">
              {copyState === "idle" ? "" : COPY_LABEL[copyState]}
            </span>
          </div>

          <ul
            aria-label={content.socialLabel}
            className="mt-6 flex flex-wrap gap-x-8 md:mt-8"
          >
            {content.socialLinks.map(({ platform, label, href }) => (
              <li key={platform}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-11 items-center text-lg font-medium decoration-[1.5px] underline-offset-[6px] hover:underline ${FOCUS_RING}`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </MotionFade>

        {/* Leaves the hill and the character free of text. */}
        <p className="mt-auto pt-56 text-sm md:pt-32">{content.copyright}</p>
      </Container>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="footer-painting">
          <FooterCharacter />
        </div>
      </div>
    </footer>
  );
}
