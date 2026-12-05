"use client";

import { useEffect } from "react";
import {
  animateScrollTo,
  cancelSmoothScroll,
  getCurrentTargetScrollY,
} from "@/lib/smoothScroll";

function isNestedScrollable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest("[role='dialog']")) return true;

  let current: HTMLElement | null = target;
  while (current && current !== document.body) {
    const style = window.getComputedStyle(current);
    const overflowY = style.overflowY;
    const canScrollY =
      (overflowY === "auto" || overflowY === "scroll") &&
      current.scrollHeight > current.clientHeight + 2;
    if (canScrollY) return true;
    current = current.parentElement;
  }
  return false;
}

export function SmoothScroll() {
  useEffect(() => {
    const reducedMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleWheel = (event: WheelEvent) => {
      if (reducedMedia.matches) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (isNestedScrollable(event.target)) return;

      const delta =
        event.deltaMode === 1
          ? event.deltaY * 32
          : event.deltaMode === 2
            ? event.deltaY * window.innerHeight
            : event.deltaY;

      if (Math.abs(delta) < 0.5) return;

      event.preventDefault();
      const base = getCurrentTargetScrollY();
      animateScrollTo(base + delta * 1.05, { duration: 0.52 });
    };

    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = (event.target as HTMLElement | null)?.closest("a[href]");
      if (!(target instanceof HTMLAnchorElement)) return;
      if (target.target === "_blank" || target.hasAttribute("download")) return;

      const url = new URL(target.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname || !url.hash) return;

      const sectionEl = document.getElementById(url.hash.slice(1));
      if (!sectionEl) return;

      event.preventDefault();
      const top =
        sectionEl.getBoundingClientRect().top + window.scrollY;
      animateScrollTo(top, { duration: 0.78 });
      if (window.location.hash) {
        window.history.replaceState(null, "", url.pathname + url.search);
      }
    };

    const handleTouchOrKeyInterrupt = () => {
      cancelSmoothScroll();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "PageUp" ||
        e.key === "PageDown" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === " "
      ) {
        cancelSmoothScroll();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    document.addEventListener("click", handleAnchorClick, true);
    window.addEventListener("touchstart", handleTouchOrKeyInterrupt, {
      passive: true,
    });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelSmoothScroll();
      window.removeEventListener("wheel", handleWheel);
      document.removeEventListener("click", handleAnchorClick, true);
      window.removeEventListener("touchstart", handleTouchOrKeyInterrupt);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
