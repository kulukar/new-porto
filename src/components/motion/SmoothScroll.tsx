"use client";

import { useEffect } from "react";
import { animateScrollTo, cancelSmoothScroll } from "@/lib/smoothScroll";

export function SmoothScroll() {
  useEffect(() => {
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
      const top = sectionEl.getBoundingClientRect().top + window.scrollY;
      animateScrollTo(top, { duration: 0.78 });
      if (window.location.hash) {
        window.history.replaceState(null, "", url.pathname + url.search);
      }
    };

    const handleUserScroll = () => {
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

    window.addEventListener("wheel", handleUserScroll, { passive: true });
    document.addEventListener("click", handleAnchorClick, true);
    window.addEventListener("touchstart", handleUserScroll, {
      passive: true,
    });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelSmoothScroll();
      window.removeEventListener("wheel", handleUserScroll);
      document.removeEventListener("click", handleAnchorClick, true);
      window.removeEventListener("touchstart", handleUserScroll);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
