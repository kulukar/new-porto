"use client";

import { useRef } from "react";
import { toggleDaypart } from "@/lib/daypart";

const REVEAL_MS = 900;

function Craters() {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full blur-[1.5px]"
    >
      <g fill="#98a2c6" opacity="0.42">
        <path d="M36 21C47 15 59 22 56 33C52 43 37 44 31 35C28 29 30 24 36 21Z" />
        <path d="M69 41C78 37 88 44 85 54C81 62 69 60 66 52C64 47 65 43 69 41Z" />
        <path d="M20 53C27 49 34 54 32 62C29 68 20 67 17 61C16 57 17 55 20 53Z" />
        <path d="M49 63C56 60 63 65 60 72C57 78 47 76 45 70C44 67 45 65 49 63Z" />
      </g>
    </svg>
  );
}

/**
 * Sun and moon in the hero sky. It is also the button that swaps the mood.
 * Both faces are in the markup and globals.css shows the one that fits, so the
 * button has the right face and name before React loads.
 */
export function HeroCelestial() {
  const buttonRef = useRef<HTMLButtonElement>(null);

  function handleClick() {
    const button = buttonRef.current;
    const root = document.documentElement;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!button || reduced || !document.startViewTransition) {
      toggleDaypart();
      return;
    }

    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.height / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    root.classList.add("daypart-reveal");
    const transition = document.startViewTransition(toggleDaypart);
    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: REVEAL_MS,
            easing: "cubic-bezier(0.45, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove("daypart-reveal"));
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      className="hero-celestial daypart-ink group pointer-events-auto absolute cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-950"
    >
      <span className="hero-sun">
        <span aria-hidden="true" className="hero-disc hero-disc-sun" />
        <span aria-hidden="true" className="hero-disc-cloud" />
        <span className="hero-celestial-label">Switch to night</span>
      </span>
      <span className="hero-moon">
        <span aria-hidden="true" className="hero-disc hero-disc-moon">
          <Craters />
        </span>
        <span aria-hidden="true" className="hero-disc-cloud" />
        <span className="hero-celestial-label">Switch to morning</span>
      </span>
    </button>
  );
}
