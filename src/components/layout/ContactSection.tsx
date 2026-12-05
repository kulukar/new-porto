"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import {
  SakugaToast,
  type SakugaToastHandle,
} from "@/components/ui/SakugaToast";
import type { ContactContent } from "@/domain/portfolio";
import { animateScrollTo } from "@/lib/smoothScroll";

interface ContactSectionProps {
  content: ContactContent;
}

const AMBIENT_FIREFLIES = [
  { id: "f1", left: "14%", bottom: "18%", size: 4, duration: 4.8, delay: 0.2 },
  { id: "f2", left: "31%", bottom: "11%", size: 5, duration: 5.6, delay: 1.1 },
  { id: "f3", left: "58%", bottom: "16%", size: 4, duration: 4.4, delay: 0.6 },
  { id: "f4", left: "74%", bottom: "9%", size: 5, duration: 5.2, delay: 1.8 },
  { id: "f5", left: "88%", bottom: "22%", size: 3, duration: 4.9, delay: 0.9 },
] as const;

function SocialPlatformBadge({
  iconSrc,
}: {
  iconSrc?: string;
}) {
  if (iconSrc) {
    return (
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-0/95 p-1 shadow-sm ring-1 ring-white/25">
        <Image
          src={iconSrc}
          alt=""
          width={24}
          height={24}
          className="h-6 w-6 object-contain transition-transform duration-200 group-hover:scale-105"
        />
      </span>
    );
  }

  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-0/95 text-brand-600 shadow-sm ring-1 ring-white/25">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
        <path d="M14 2v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h4" />
      </svg>
    </span>
  );
}

export function ContactSection({ content }: ContactSectionProps) {
  const toastRef = useRef<SakugaToastHandle | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(content.email);
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
      toastRef.current?.show("Email copied");
    } catch {
      toastRef.current?.show("Copy unavailable here.");
    }
  }

  function handleBackToTop() {
    animateScrollTo(0);
  }

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative isolate overflow-hidden bg-charcoal-950 text-surface-0"
    >
      {content.backgroundSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <Image
            src={content.backgroundSrc}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[50%_92%] opacity-80 brightness-[0.82] contrast-[1.04] sm:object-[50%_88%] lg:object-[50%_86%]"
          />

          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-charcoal-950 via-charcoal-950/80 to-transparent sm:h-44" />

          <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_58%,rgba(17,19,24,0.34)_0%,rgba(17,19,24,0.68)_75%,rgba(17,19,24,0.88)_100%)]" />

          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#090d11]/90 via-[#090d11]/45 to-transparent" />

          {AMBIENT_FIREFLIES.map((fly) => (
            <motion.span
              key={fly.id}
              style={{
                left: fly.left,
                bottom: fly.bottom,
                width: fly.size,
                height: fly.size,
              }}
              animate={{
                y: [0, -14, -4, 0],
                x: [0, 7, -5, 0],
                opacity: [0.25, 0.9, 0.45, 0.25],
                scale: [0.9, 1.2, 0.95, 0.9],
              }}
              transition={{
                duration: fly.duration,
                delay: fly.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute rounded-full bg-[#fef08a] shadow-[0_0_12px_2px_rgba(254,240,138,0.75)]"
            />
          ))}
        </div>
      )}

      <Container className="relative z-10 pt-20 pb-28 sm:pt-28 sm:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-charcoal-950/65 px-3.5 py-1.5 backdrop-blur-md">
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.3, 1], opacity: [0.95, 0.5, 0.95] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#4ade80]"
            />
            <span className="text-xs font-medium text-surface-0/90">
              {content.statusText}
            </span>
          </div>

          <h2
            id="contact-heading"
            className="mt-7 max-w-4xl text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.03] font-semibold tracking-[-0.03em] [text-shadow:0_4px_24px_rgba(0,0,0,0.45)]"
          >
            <span className="block text-surface-0">{content.headingLead}</span>
            <span className="block whitespace-pre-line text-surface-0/55">
              {content.headingMuted}
            </span>
          </h2>

          <div className="mt-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <p className="max-w-[44ch] text-sm leading-[1.6] text-surface-0/80 sm:text-base [text-shadow:0_2px_12px_rgba(0,0,0,0.45)]">
              {content.description}
            </p>

            <motion.a
              href={content.ctaHref}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="group inline-flex w-fit items-center gap-3 rounded-full bg-surface-0 py-2 pr-2 pl-5 text-sm font-medium text-ink-950 shadow-[0_14px_34px_rgba(0,0,0,0.35)] transition-colors hover:bg-surface-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
            >
              <span>{content.ctaLabel}</span>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink-950 text-surface-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </motion.a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 grid gap-10 border-t border-white/15 pt-10 lg:mt-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12"
        >
          <div>
            <p className="text-xs font-medium text-surface-0/70">
              {content.emailLabel}
            </p>

            <div className="mt-3 flex max-w-md items-center justify-between gap-2 rounded-2xl border border-white/15 bg-charcoal-950/65 p-2 pl-4 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.3)]">
              <div className="flex min-w-0 items-center gap-2.5">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="shrink-0 text-surface-0/65"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <a
                  href={`mailto:${content.email}`}
                  className="truncate text-sm font-medium text-surface-0 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
                >
                  {content.email}
                </a>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleCopyEmail}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-surface-0 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>{copied ? "Copied" : "Copy"}</span>
              </motion.button>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-surface-0/70">
              {content.socialLabel}
            </p>

            <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
              {content.socialLinks.map((item) => (
                <li key={item.platform}>
                  <motion.a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="group flex items-center justify-between gap-3 rounded-xl border-b border-white/12 bg-charcoal-950/35 px-3 py-2.5 backdrop-blur-sm transition-colors duration-200 hover:border-white/30 hover:bg-charcoal-950/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
                  >
                    <span className="flex items-center gap-3">
                      <SocialPlatformBadge iconSrc={item.iconSrc} />
                      <span className="text-sm font-medium text-surface-0/90 transition-colors group-hover:text-surface-0">
                        {item.label}
                      </span>
                    </span>

                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                      className="text-surface-0/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-surface-0"
                    >
                      <path
                        d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/12 pt-6 text-xs text-surface-0/65 sm:flex-row sm:items-center">
          <p>{content.copyright}</p>

          <div className="flex items-center gap-4">
            <span>Designed in Figma, built with Next.js.</span>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleBackToTop}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-charcoal-950/55 px-2.5 py-1 text-surface-0/85 backdrop-blur-sm transition-colors hover:border-white/35 hover:text-surface-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
            >
              <span>{content.backToTopLabel}</span>
              <span aria-hidden="true">↑</span>
            </motion.button>
          </div>
        </div>
      </Container>

      <SakugaToast
        ref={toastRef}
        className="fixed bottom-24 left-5 z-50 sm:bottom-8 sm:left-6"
      />
    </footer>
  );
}
