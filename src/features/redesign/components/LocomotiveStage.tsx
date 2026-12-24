"use client";

import { useEffect, useRef, useState } from "react";
import type { RedesignPageContent } from "@/domain/portfolio";
import { StageHeader } from "@/features/redesign/components/StageHeader";
import { cn } from "@/lib/cn";

/** Ground faults per traction motor in the demo's data, and where its wheel
    sits along the drawing in percent. */
const MOTORS = [
  { faults: 25235, wheel: 13.75, note: "Motor 3 has almost four times as many." },
  { faults: 20467, wheel: 23.6, note: "Motor 3 has almost five times as many." },
  { faults: 99275, wheel: 33.7, note: "More than all the other motors together." },
  { faults: 19969, wheel: 65.3, note: "Motor 3 has almost five times as many." },
  { faults: 19786, wheel: 75.6, note: "The quietest of the five." },
] as const;

const WORST = 2;
const COUNT_MS = 600;

const format = (value: number) => Math.round(value).toLocaleString("en-US");

/** Wide screens show the whole train, so there the track doesn't scroll. */
const canSwipe = (track: HTMLElement) => getComputedStyle(track).overflowX === "auto";

/** Counts from the number on screen to the new one. */
function useCountTo(value: number) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useEffect(() => {
    const from = shown.current;
    if (from === value) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;

    function draw(now: number) {
      const t = isReduced ? 1 : Math.min(1, Math.max(0, now - start) / COUNT_MS);
      shown.current = from + (value - from) * (1 - (1 - t) ** 3);
      if (ref.current) ref.current.textContent = format(shown.current);
      if (t < 1) frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return ref;
}

/** One locomotive at full size. The number above it belongs to the picked wheel. */
export function LocomotiveStage({ redesign }: { redesign: RedesignPageContent }) {
  const [picked, setPicked] = useState(WORST);
  const trackRef = useRef<HTMLDivElement>(null);
  const { faults, note } = MOTORS[picked];
  const numberRef = useCountTo(faults);
  const isWorst = picked === WORST;

  /** Phones see part of the train, so the wheel nearest the middle is picked. */
  function handleScroll() {
    const track = trackRef.current;
    if (!track || !canSwipe(track)) return;
    const middle = ((track.scrollLeft + track.clientWidth / 2) / track.scrollWidth) * 100;
    const distances = MOTORS.map(({ wheel }) => Math.abs(wheel - middle));
    setPicked(distances.indexOf(Math.min(...distances)));
  }

  function bringToMiddle(index: number, behavior: ScrollBehavior) {
    const track = trackRef.current;
    if (!track || !canSwipe(track)) return;
    track.scrollTo({
      left: (MOTORS[index].wheel / 100) * track.scrollWidth - track.clientWidth / 2,
      behavior,
    });
  }

  useEffect(() => bringToMiddle(WORST, "instant"), []);

  function handlePick(index: number) {
    const track = trackRef.current;
    if (track && canSwipe(track)) bringToMiddle(index, "smooth");
    else setPicked(index);
  }

  return (
    <section aria-label="Pick a wheel" className="redesign-stage loco-stage">
      <StageHeader redesign={redesign} />

      <div className="loco-words">
        <p className={cn("loco-number", isWorst && "text-[#d92536]")}>
          <span ref={numberRef}>{format(MOTORS[WORST].faults)}</span>
        </p>
        <p className="loco-note" aria-live="polite">
          <strong className="font-semibold text-[#151517]">
            ground faults on motor {picked + 1}.
          </strong>{" "}
          {note}
        </p>
      </div>

      <div ref={trackRef} onScroll={handleScroll} className="loco-track">
        <div className="loco-train">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/redesigns/locomotive.webp"
            alt="Side view of a diesel locomotive"
            width={1792}
            height={429}
            fetchPriority="high"
            className="block h-auto w-full max-w-none"
          />
          {MOTORS.map(({ wheel, faults: total }, index) => (
            <button
              key={wheel}
              type="button"
              onClick={() => handlePick(index)}
              aria-pressed={index === picked}
              aria-label={`Motor ${index + 1}, ${format(total)} ground faults`}
              className={cn("loco-wheel", index === WORST && "loco-wheel-worst")}
              style={{ left: `${wheel}%` }}
            >
              <span aria-hidden="true">{index + 1}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="loco-hint">
        <span className="lg:hidden">Swipe the train to pick another wheel</span>
        <span className="max-lg:hidden">Pick another wheel</span>
      </p>
    </section>
  );
}
