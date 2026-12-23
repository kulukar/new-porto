"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import type { ActionLink, NavItem, SiteBrand } from "@/domain/navigation";
import { cn } from "@/lib/cn";
import { animateScrollTo } from "@/lib/smoothScroll";
import { getVisibleElementById } from "@/lib/visibleElement";

interface NavbarProps {
  brand: SiteBrand;
  navigation: readonly NavItem[];
  resumeAction?: ActionLink;
  activeHref?: string;
  tone?: "light" | "dark";
}

function ExternalArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BrushUnderline() {
  return (
    <svg
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className="h-full w-full"
    >
      <path
        d="M1.5 5.2C18 3.1 34 3.6 50 3.9S83 3.2 98.6 3.4c.6 0 .9.5.6 1-.3.4-.8.6-1.3.6C82 5.6 66 6.3 50 6.4S17 6.9 2.2 7.1c-.9 0-1.5-.6-1.4-1.2.1-.4.4-.6.7-.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar({
  brand,
  navigation,
  resumeAction,
  activeHref = "/",
  tone = "light",
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showBottomDock, setShowBottomDock] = useState(false);
  const [currentHref, setCurrentHref] = useState(activeHref);
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isDarkHeader = tone === "dark";

  useEffect(() => {
    const updateScrollState = () => {
      const heroEl = getVisibleElementById("hero");
      const pastHero = heroEl
        ? heroEl.getBoundingClientRect().bottom <= 80
        : window.scrollY > 140;

      setShowBottomDock(pastHero);
      if (pastHero) {
        setMenuOpen(false);
      }

      const markerY = window.innerHeight * 0.42;
      const sections: Array<{ id: string; href: string }> = [
        { id: "contact", href: "#contact" },
        ...(heroEl ? [{ id: "work", href: "/work" }] : []),
      ];

      for (const section of sections) {
        const el = getVisibleElementById(section.id);
        if (el && el.getBoundingClientRect().top <= markerY) {
          setCurrentHref(section.href);
          return;
        }
      }

      setCurrentHref(activeHref);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [activeHref]);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = ({ target }: PointerEvent) => {
      if (!(target instanceof Node)) return;
      if (menuRef.current?.contains(target)) return;
      // The button closes the menu itself.
      if (menuButtonRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function handleBackToTop() {
    animateScrollTo(0);
  }

  return (
    <>
      <header
        className={cn(
          "absolute inset-x-0 top-0 z-30 overflow-x-clip",
          !isDarkHeader && "daypart-ink",
        )}
      >
        <Container className="flex h-20 items-center justify-between gap-4">
          <BrandLogo brand={brand} tone={tone} />

          <div className="hidden items-center gap-2.5 md:flex">
            <nav
              aria-label="Main navigation"
              className={cn(
                isDarkHeader &&
                  "rounded-full border border-white/12 bg-charcoal-900/75 p-1 backdrop-blur-md",
              )}
            >
              <ul
                className={cn(
                  "flex items-center",
                  isDarkHeader ? "gap-0.5" : "gap-1",
                )}
              >
                {navigation.map((item) => {
                  const isActive = item.href === activeHref;

                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "relative inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2",
                          isDarkHeader
                            ? cn(
                                "focus-visible:outline-brand-600",
                                isActive
                                  ? "text-surface-0"
                                  : "text-surface-0/70 hover:bg-charcoal-800/60 hover:text-surface-0",
                              )
                            : cn(
                                "focus-visible:outline-ink-950 [text-shadow:0_1px_12px_rgb(255_255_255/70%)]",
                                isActive
                                  ? "text-ink-950"
                                  : "text-ink-950/65 hover:text-ink-950",
                              ),
                        )}
                      >
                        {isActive &&
                          (isDarkHeader ? (
                            <motion.span
                              layoutId="top-nav-active-pill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full bg-charcoal-800"
                            />
                          ) : (
                            <motion.span
                              layoutId="top-nav-active-brush"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              aria-hidden="true"
                              className="absolute inset-x-3 -bottom-0.5 h-[7px] text-ink-950/90"
                            >
                              <BrushUnderline />
                            </motion.span>
                          ))}
                        <span className="relative z-10">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {resumeAction && (
              <a
                href={resumeAction.href}
                target={resumeAction.external ? "_blank" : undefined}
                rel={resumeAction.external ? "noopener noreferrer" : undefined}
                className={cn(
                  "inline-flex min-h-[38px] items-center gap-1.5 px-[21px] text-sm font-medium transition-[background-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] motion-reduce:active:scale-100",
                  isDarkHeader
                    ? "rounded-[10px] bg-brand-600 text-surface-0 hover:bg-brand-700 focus-visible:outline-brand-600"
                    : "rounded-full bg-ink-950 text-cream-50 hover:bg-charcoal-800 focus-visible:outline-ink-950",
                )}
              >
                <span>{resumeAction.label}</span>
                <ExternalArrowIcon />
              </a>
            )}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className={cn(
              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:hidden",
              isDarkHeader
                ? "border-white/12 bg-charcoal-900/75 text-surface-0 hover:bg-charcoal-800"
                : "border-ink-950/10 bg-cream-50/70 text-ink-950 hover:bg-cream-50",
            )}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path
                  d="M5 5L15 15M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </Container>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden"
            >
              <Container>
                <nav
                  ref={menuRef}
                  id="mobile-navigation"
                  aria-label="Mobile navigation"
                  className={cn(
                    "rounded-2xl border backdrop-blur-xl",
                    isDarkHeader
                      ? "border-white/12 bg-charcoal-900/90 p-3"
                      : "border-ink-950/8 bg-cream-50/95 px-5 pt-2 pb-5 shadow-[0_18px_40px_rgb(60_48_20/14%)]",
                  )}
                >
                  <ul
                    className={cn(
                      "flex flex-col",
                      isDarkHeader ? "gap-1" : "divide-y divide-ink-950/8",
                    )}
                  >
                    {navigation.map((item) => {
                      const isActive = item.href === activeHref;

                      return (
                        <li key={item.label}>
                          <Link
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            onClick={() => setMenuOpen(false)}
                            className={cn(
                              "flex items-center font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2",
                              isDarkHeader
                                ? cn(
                                    "min-h-11 rounded-xl px-3.5 text-sm focus-visible:outline-brand-600",
                                    isActive
                                      ? "bg-charcoal-800 text-surface-0"
                                      : "text-surface-0/80 hover:bg-charcoal-800/60",
                                  )
                                : cn(
                                    "min-h-14 text-lg focus-visible:outline-ink-950",
                                    isActive
                                      ? "text-ink-950"
                                      : "text-ink-950/60 hover:text-ink-950",
                                  ),
                            )}
                          >
                            {isDarkHeader ? (
                              item.label
                            ) : (
                              <span className="relative">
                                {item.label}
                                {isActive && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute inset-x-0 -bottom-1.5 h-[7px] text-ink-950/90"
                                  >
                                    <BrushUnderline />
                                  </span>
                                )}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  {resumeAction && (
                    <div
                      className={cn(
                        isDarkHeader
                          ? "mt-2 border-t border-white/10 pt-2"
                          : "mt-3",
                      )}
                    >
                      <a
                        href={resumeAction.href}
                        target={resumeAction.external ? "_blank" : undefined}
                        rel={
                          resumeAction.external
                            ? "noopener noreferrer"
                            : undefined
                        }
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          "flex items-center justify-center gap-1.5 px-4 font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2",
                          isDarkHeader
                            ? "min-h-11 rounded-xl bg-brand-600 text-sm text-surface-0 hover:bg-brand-700 focus-visible:outline-brand-600"
                            : "min-h-12 rounded-full bg-ink-950 text-base text-cream-50 hover:bg-charcoal-800 focus-visible:outline-ink-950",
                        )}
                      >
                        <span>{resumeAction.label}</span>
                        <ExternalArrowIcon />
                      </a>
                    </div>
                  )}
                </nav>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-2.5 sm:bottom-6">
        <AnimatePresence>
          {showBottomDock && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="pointer-events-auto max-w-full rounded-full border border-white/15 bg-charcoal-950/92 p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.55)] backdrop-blur-xl"
            >
              <nav
                aria-label="Floating bottom navigation"
                className="flex items-center gap-1 overflow-x-auto sm:gap-1.5"
              >
                <ul className="flex items-center gap-0.5 sm:gap-1">
                  {navigation.map((item) => {
                    const isActive = item.href === currentHref;

                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "relative inline-flex min-h-9 items-center rounded-full px-2.5 py-1.5 text-xs max-[350px]:px-1.5 font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:min-h-9 sm:px-3.5 sm:text-sm",
                            isActive
                              ? "text-ink-950"
                              : "text-surface-0/75 hover:bg-white/10 hover:text-surface-0",
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="bottom-dock-active-pill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full bg-surface-0 shadow-[0_1px_4px_rgba(0,0,0,0.22)]"
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="relative z-10 ml-1.5 h-1.5 w-1.5 rounded-full bg-brand-600 max-[380px]:hidden"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <span
                  aria-hidden="true"
                  className="mx-0.5 h-4 w-px shrink-0 bg-white/12 sm:mx-1"
                />

                {resumeAction && (
                  <a
                    href={resumeAction.href}
                    target={resumeAction.external ? "_blank" : undefined}
                    rel={
                      resumeAction.external ? "noopener noreferrer" : undefined
                    }
                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-surface-0 transition-colors duration-150 hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0 sm:px-4 sm:text-sm"
                  >
                    <span>{resumeAction.label}</span>
                    <span className="max-[380px]:hidden">
                      <ExternalArrowIcon />
                    </span>
                  </a>
                )}

                <motion.button
                  type="button"
                  onClick={handleBackToTop}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  aria-label="Scroll back to top"
                  className="hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 sm:inline-flex bg-white/8 text-surface-0 transition-colors duration-150 hover:border-white/35 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-0"
                >
                  <ArrowUpIcon />
                </motion.button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
