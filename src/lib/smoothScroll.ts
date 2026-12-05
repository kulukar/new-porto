"use client";

import { animate, type AnimationPlaybackControls } from "motion/react";

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

let activeScrollAnimation: AnimationPlaybackControls | null = null;
let virtualTargetY: number | null = null;

export function cancelSmoothScroll() {
  if (activeScrollAnimation) {
    activeScrollAnimation.stop();
    activeScrollAnimation = null;
  }
  virtualTargetY = null;
}

export function getMaxScrollY(): number {
  return Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
}

export function getCurrentTargetScrollY(): number {
  return virtualTargetY ?? window.scrollY;
}

export function animateScrollTo(
  targetY: number,
  options?: { duration?: number; ease?: [number, number, number, number] },
) {
  const clamped = Math.max(0, Math.min(targetY, getMaxScrollY()));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    cancelSmoothScroll();
    window.scrollTo({ top: clamped, behavior: "auto" });
    return;
  }

  if (activeScrollAnimation) {
    activeScrollAnimation.stop();
    activeScrollAnimation = null;
  }

  virtualTargetY = clamped;
  const startY = window.scrollY;

  if (Math.abs(clamped - startY) < 1) {
    window.scrollTo({ top: clamped, behavior: "instant" });
    virtualTargetY = null;
    return;
  }

  activeScrollAnimation = animate(startY, clamped, {
    duration: options?.duration ?? 0.68,
    ease: options?.ease ?? SMOOTH_EASE,
    onUpdate: (latest) => {
      window.scrollTo({ top: latest, behavior: "instant" });
    },
    onComplete: () => {
      activeScrollAnimation = null;
      virtualTargetY = null;
    },
  });
}
