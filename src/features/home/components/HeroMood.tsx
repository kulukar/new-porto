"use client";

import { useLayoutEffect } from "react";
import { HeroLightBeam } from "@/features/home/components/HeroLightBeam";
import { syncDaypart } from "@/lib/daypart";

const CHECK_INTERVAL_MS = 60_000;

export function HeroMood() {
  useLayoutEffect(() => {
    syncDaypart();
    const timer = window.setInterval(syncDaypart, CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="hero-mood-tint pointer-events-none absolute inset-0 z-[4]"
      />
      <div
        aria-hidden="true"
        className="hero-mood-glow pointer-events-none absolute inset-0 z-[4]"
      />
      <HeroLightBeam />
    </>
  );
}
