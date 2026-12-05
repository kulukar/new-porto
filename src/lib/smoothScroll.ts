"use client";

import Lenis from "lenis";

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - 2 ** (-10 * t));

let lenis: Lenis | null = null;

function isInsideDialog(node: HTMLElement) {
  return node.getAttribute?.("role") === "dialog";
}

export function startSmoothScroll() {
  if (lenis) return lenis;
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.18,
    stopInertiaOnNavigate: true,
    prevent: isInsideDialog,
  });
  return lenis;
}

export function destroySmoothScroll() {
  lenis?.destroy();
  lenis = null;
}

export function pauseSmoothScroll() {
  lenis?.stop();
}

export function resumeSmoothScroll() {
  lenis?.start();
}

export function cancelSmoothScroll() {
  lenis?.reset();
}

export function animateScrollTo(
  target: number | HTMLElement,
  options?: { duration?: number },
) {
  if (lenis) {
    lenis.scrollTo(target, {
      duration: options?.duration ?? 1.1,
      easing: easeOutExpo,
    });
    return;
  }

  const top =
    typeof target === "number"
      ? target
      : target.getBoundingClientRect().top + window.scrollY;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}
