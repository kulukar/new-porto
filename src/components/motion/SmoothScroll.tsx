"use client";

import { useEffect } from "react";
import {
  animateScrollTo,
  destroySmoothScroll,
  startSmoothScroll,
} from "@/lib/smoothScroll";
import { getVisibleElementById } from "@/lib/visibleElement";

export function SmoothScroll() {
  useEffect(() => {
    startSmoothScroll();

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
      if (url.pathname !== window.location.pathname) return;

      if (!url.hash) {
        // The router ignores a link to the page you are already on, so take
        // the visitor back to the top instead.
        if (url.search !== window.location.search) return;
        event.preventDefault();
        animateScrollTo(0);
        if (window.location.hash) {
          window.history.replaceState(null, "", url.pathname + url.search);
        }
        return;
      }

      const sectionEl = getVisibleElementById(url.hash.slice(1));
      if (!sectionEl) return;

      event.preventDefault();
      animateScrollTo(sectionEl);
      if (window.location.hash) {
        window.history.replaceState(null, "", url.pathname + url.search);
      }
    };

    document.addEventListener("click", handleAnchorClick, true);

    return () => {
      document.removeEventListener("click", handleAnchorClick, true);
      destroySmoothScroll();
    };
  }, []);

  return null;
}
