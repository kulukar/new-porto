"use client";

import Image from "next/image";
import { type RefObject, useEffect, useRef } from "react";
import type { HeroKiteSail } from "@/domain/portfolio";
import {
  getKiteRest,
  getKiteSway,
  getKiteWidth,
  getTailPoint,
  KITE_REST_TILT,
  SAIL_CENTER,
  TAIL_BOWS,
  TAIL_PACE,
} from "@/features/home/kite";
import { SPLASH_END_EVENT } from "@/lib/splash";

interface HeroKiteProps {
  sails: readonly HeroKiteSail[];
  /** Goes up by one for each new kite, which also picks the next sail. */
  flight: number;
  isLoose: boolean;
  isTugged: boolean;
  handRef: RefObject<HTMLElement | null>;
}

interface Point {
  x: number;
  y: number;
}

const TAIL_POINTS = 12;
const LAUNCH_SECONDS = 1.9;
const at = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** The kite in the character's hand. It slips away once `isLoose` is set. */
export function HeroKite({
  sails,
  flight,
  isLoose,
  isTugged,
  handRef,
}: HeroKiteProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const sailRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ flight, isLoose, isTugged });
  const sail = sails[flight % sails.length];

  useEffect(() => {
    stateRef.current = { flight, isLoose, isTugged };
  }, [flight, isLoose, isTugged]);

  useEffect(() => {
    const layer = layerRef.current;
    const sailElement = sailRef.current;
    if (!layer || !sailElement) return;

    const strings = layer.querySelectorAll<SVGPathElement>("[data-string]");
    const tail = layer.querySelector<SVGPathElement>("[data-tail]")!;
    const bows = layer.querySelectorAll<SVGPathElement>("[data-bow]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let last = 0;
    let time = 0;
    let shown = { flight: stateRef.current.flight, isLoose: false };
    /** Seconds since the launch or since the string slipped. */
    let age = LAUNCH_SECONDS;
    let climb = 0;
    let kite: Point = { x: 0, y: 0 };
    let slippedAt: Point = { x: 0, y: 0 };
    let looseEnd: Point = { x: 0, y: 0 };
    let slack = 0;

    function draw(step: number) {
      const box = layer!.getBoundingClientRect();
      const handBox = handRef.current?.getBoundingClientRect();
      if (!handBox || !box.width) return;

      const state = stateRef.current;
      const isStill = reducedMotion.matches;
      const hand = { x: handBox.left - box.left, y: handBox.top - box.top };

      if (state.flight !== shown.flight || state.isLoose !== shown.isLoose) {
        shown = { flight: state.flight, isLoose: state.isLoose };
        age = 0;
        slippedAt = kite;
        looseEnd = hand;
        slack = Math.hypot(kite.x - hand.x, kite.y - hand.y);
      }
      time += step;
      age += step;

      const width = getKiteWidth(box);
      const isNarrow = box.width < 640;
      climb += ((state.isTugged ? 1 : 0) - climb) * (1 - Math.exp(-6 * step));

      let scale = 1;
      let tilt = KITE_REST_TILT + Math.sin(time * 0.75) * 4 - climb * 7;

      if (state.isLoose) {
        const pace = isNarrow ? 0.8 : 1;
        kite = {
          x: slippedAt.x - box.width * (0.07 * age + 0.05 * age * age) * pace,
          y:
            slippedAt.y -
            box.height * (0.09 * age + 0.02 * age * age) +
            Math.sin(age * 3.1) * 14,
        };
        scale = Math.max(0.4, 1 - age * 0.15);
        tilt = KITE_REST_TILT - Math.min(age, 1) * 14 + Math.sin(age * 4.2) * 15;
      } else {
        const progress = isStill ? 1 : Math.min(1, age / LAUNCH_SECONDS);
        const rise = 1 - (1 - progress) ** 3;
        const rest = getKiteRest(box, hand);
        const sway = getKiteSway(time);
        kite = {
          x: hand.x + (rest.x - hand.x) * rise + sway.x * rise,
          y: hand.y + (rest.y - hand.y) * rise + (sway.y - climb * 16) * rise,
        };
        scale = 0.25 + 0.75 * rise;
        tilt += (1 - rise) * 24;
      }

      const isGone =
        state.isLoose &&
        (isStill || kite.x < -width * 2 || kite.y < -width * 3);
      layer!.style.opacity = isGone ? "0" : "1";
      if (isGone) return;

      sailElement!.style.width = `${width.toFixed(1)}px`;
      sailElement!.style.transform = `translate3d(${kite.x.toFixed(2)}px, ${kite.y.toFixed(2)}px, 0) translate(-50%, ${-SAIL_CENTER * 100}%) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      let string: string;
      if (state.isLoose) {
        const length = slack * scale * 0.8;
        const follow = 1 - Math.exp(-3.4 * step);
        looseEnd = {
          x: looseEnd.x + (kite.x + length * 0.55 - looseEnd.x) * follow,
          y: looseEnd.y + (kite.y + length * 0.8 - looseEnd.y) * follow,
        };
        const wave = Math.min(1, age * 2) * length * 0.16;
        const between = (share: number, side: number) => ({
          x:
            kite.x +
            (looseEnd.x - kite.x) * share +
            Math.sin(age * 5 + side) * wave,
          y:
            kite.y +
            (looseEnd.y - kite.y) * share +
            Math.cos(age * 4 + side) * wave * 0.5,
        });
        string = `M${at(kite)}C${at(between(0.35, 0))} ${at(between(0.7, 2.4))} ${at(looseEnd)}`;
      } else {
        const reach = Math.hypot(kite.x - hand.x, kite.y - hand.y);
        const bend = {
          x: (kite.x + hand.x) / 2 - reach * 0.02,
          y: (kite.y + hand.y) / 2 + reach * (0.07 - climb * 0.05),
        };
        string = `M${at(kite)}Q${at(bend)} ${at(hand)}`;
      }
      for (const path of strings) path.setAttribute("d", string);

      const point = (share: number) =>
        getTailPoint({ ...kite, width, tilt, scale }, time * TAIL_PACE, share);
      let tailPath = `M${at(point(0))}`;
      for (let index = 1; index <= TAIL_POINTS; index++) {
        tailPath += `L${at(point(index / TAIL_POINTS))}`;
      }
      tail.setAttribute("d", tailPath);
      bows.forEach((bow, index) => {
        const here = point(TAIL_BOWS[index]);
        const before = point(TAIL_BOWS[index] - 0.04);
        const turn =
          (-Math.atan2(here.x - before.x, here.y - before.y) * 180) / Math.PI;
        bow.setAttribute(
          "transform",
          `translate(${at(here)}) rotate(${turn.toFixed(1)}) scale(${((width * scale) / 150).toFixed(3)})`,
        );
      });
    }

    function tick(now: number) {
      const step = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      draw(reducedMotion.matches ? 0 : step);
      frame = requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(layer);

    /** The splash hands its kite over exactly where this one starts. */
    function takeOver() {
      time = 0;
      draw(0);
    }
    window.addEventListener(SPLASH_END_EVENT, takeOver);

    return () => {
      window.removeEventListener(SPLASH_END_EVENT, takeOver);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [handRef]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="hero-kite pointer-events-none absolute inset-0 opacity-0"
    >
      <svg
        fill="none"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <path data-string="" className="hero-kite-string-edge" />
        <path data-string="" className="hero-kite-string" />
        <path
          data-tail=""
          stroke={sail.colors[0]}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {TAIL_BOWS.map((position, index) => (
          <path
            key={position}
            data-bow=""
            d="M0 0L-12-7V7ZM0 0L12-7V7Z"
            fill={sail.colors[index % 2 === 0 ? 1 : 0]}
            stroke="#3b2a24"
            strokeOpacity="0.45"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <div
        ref={sailRef}
        className="absolute top-0 left-0 will-change-transform"
      >
        <Image
          src={sail.src}
          alt=""
          width={264}
          height={352}
          unoptimized
          loading="eager"
          draggable={false}
          className="h-auto w-full select-none"
        />
      </div>
    </div>
  );
}
