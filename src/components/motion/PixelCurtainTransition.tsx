"use client";

import { motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cancelSmoothScroll } from "@/lib/smoothScroll";
import { getVisibleElementById } from "@/lib/visibleElement";

type CurtainPhase = "idle" | "covering" | "revealing";

interface IrisGeometry {
  x: number;
  y: number;
  radius: number;
}

const IRIS_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PixelCurtainTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const maskId = useId();
  const [phase, setPhase] = useState<CurtainPhase>("idle");
  const [iris, setIris] = useState<IrisGeometry>({
    x: 0,
    y: 0,
    radius: 1600,
  });

  const phaseRef = useRef<CurtainPhase>("idle");
  const prevPathnameRef = useRef(pathname);
  const pendingHashRef = useRef<string | null>(null);
  /** Set by a click on a link, so Back and Forward keep their scroll position. */
  const isLinkNavigationRef = useRef(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function updatePhase(next: CurtainPhase) {
    phaseRef.current = next;
    setPhase(next);
  }

  function clearTimers() {
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
  }

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if ("noCurtain" in anchor.dataset) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      if (phaseRef.current === "covering") {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      clearTimers();
      cancelSmoothScroll();

      const originX =
        event.clientX > 0 ? event.clientX : Math.round(window.innerWidth / 2);
      const originY =
        event.clientY > 0 ? event.clientY : Math.round(window.innerHeight / 2);
      const maxX = Math.max(originX, window.innerWidth - originX);
      const maxY = Math.max(originY, window.innerHeight - originY);
      const coverRadius = Math.ceil(Math.hypot(maxX, maxY)) + 32;

      setIris({ x: originX, y: originY, radius: coverRadius });
      pendingHashRef.current = url.hash || null;
      isLinkNavigationRef.current = true;
      updatePhase("covering");

      const targetHref = `${url.pathname}${url.search}`;
      navTimerRef.current = setTimeout(() => {
        router.push(targetHref);
      }, 880);

      fallbackTimerRef.current = setTimeout(() => {
        if (phaseRef.current === "covering") {
          const centerRadius =
            Math.ceil(
              Math.hypot(window.innerWidth / 2, window.innerHeight / 2),
            ) + 32;
          setIris({
            x: Math.round(window.innerWidth / 2),
            y: Math.round(window.innerHeight / 2),
            radius: centerRadius,
          });
          updatePhase("revealing");
          revealTimerRef.current = setTimeout(() => {
            updatePhase("idle");
          }, 940);
        }
      }, 2800);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [router]);

  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      updatePhase("idle");
      return;
    }

    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    if (navTimerRef.current) clearTimeout(navTimerRef.current);

    cancelSmoothScroll();
    const targetHash = pendingHashRef.current;
    pendingHashRef.current = null;
    const isLinkNavigation = isLinkNavigationRef.current;
    isLinkNavigationRef.current = false;

    const syncTimer = setTimeout(() => {
      if (targetHash) {
        const hashEl = getVisibleElementById(targetHash.slice(1));
        if (hashEl) {
          hashEl.scrollIntoView({ behavior: "instant", block: "start" });
        }
      } else if (isLinkNavigation) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }

      const centerRadius =
        Math.ceil(Math.hypot(window.innerWidth / 2, window.innerHeight / 2)) +
        32;
      setIris({
        x: Math.round(window.innerWidth / 2),
        y: Math.round(window.innerHeight / 2),
        radius: centerRadius,
      });
      updatePhase("revealing");
    }, 140);

    revealTimerRef.current = setTimeout(() => {
      updatePhase("idle");
    }, 1080);

    return () => {
      clearTimeout(syncTimer);
    };
  }, [pathname]);

  if (phase === "idle") return null;

  if (phase === "covering") {
    return (
      <motion.div
        key="iris-cover"
        aria-hidden="true"
        initial={{ clipPath: `circle(0px at ${iris.x}px ${iris.y}px)` }}
        animate={{
          clipPath: `circle(${iris.radius}px at ${iris.x}px ${iris.y}px)`,
        }}
        transition={{ duration: 0.85, ease: IRIS_EASE }}
        className="pointer-events-auto fixed inset-0 z-[100] bg-charcoal-950"
      />
    );
  }

  return (
    <svg
      key="iris-reveal"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] h-full w-full"
    >
      <defs>
        <mask id={maskId}>
          <rect width="100%" height="100%" fill="white" />
          <motion.circle
            cx="50%"
            cy="50%"
            initial={{ r: 0 }}
            animate={{ r: iris.radius }}
            transition={{ duration: 0.9, ease: IRIS_EASE }}
            fill="black"
          />
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="#111318"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}
