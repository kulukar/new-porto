"use client";

import { useRef } from "react";
import { MoonCraters } from "@/components/ui/MoonCraters";
import { toggleDaypart } from "@/lib/daypart";

const REVEAL_MS = 900;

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
          <MoonCraters />
        </span>
        <span aria-hidden="true" className="hero-disc-cloud" />
        <span className="hero-celestial-label">Switch to day</span>
      </span>
    </button>
  );
}
