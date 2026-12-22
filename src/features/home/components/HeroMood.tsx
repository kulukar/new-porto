import { DaypartSync } from "@/components/layout/DaypartSync";
import { HeroLightBeam } from "@/features/home/components/HeroLightBeam";

export function HeroMood() {
  return (
    <>
      <DaypartSync />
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
