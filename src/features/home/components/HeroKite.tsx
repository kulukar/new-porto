"use client";

import Image from "next/image";
import { type RefObject, useEffect, useRef } from "react";
import type { HeroKiteSail } from "@/domain/portfolio";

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

const BOWS = [0.34, 0.66, 0.98] as const;
const TAIL_POINTS = 12;
const LAUNCH_SECONDS = 1.9;
const REST_TILT = -10;
/** The middle and the lower tip of the sail, as a share of its height. */
const SAIL_CENTER = 0.455;
const SAIL_TIP = 0.952;
/** Keeps the kite below the header. */
const HEADER_SPACE = 92;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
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

      const width = clamp(
        Math.min(box.width * 0.062, box.height * 0.105),
        46,
        96,
      );
      const height = (width * 4) / 3;
      const isNarrow = box.width < 640;
      climb += ((state.isTugged ? 1 : 0) - climb) * (1 - Math.exp(-6 * step));

      let scale = 1;
      let tilt = REST_TILT + Math.sin(time * 0.75) * 4 - climb * 7;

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
        tilt = REST_TILT - Math.min(age, 1) * 14 + Math.sin(age * 4.2) * 15;
      } else {
        const progress = isStill ? 1 : Math.min(1, age / LAUNCH_SECONDS);
        const rise = 1 - (1 - progress) ** 3;
        const rest = {
          x: hand.x - box.width * (isNarrow ? 0.09 : 0.155),
          y: Math.max(
            HEADER_SPACE + height * SAIL_CENTER,
            hand.y - box.height * (isNarrow ? 0.3 : 0.38),
          ),
        };
        const swayX = Math.sin(time * 0.62) * 7 + Math.sin(time * 1.13) * 3;
        const swayY = Math.sin(time * 0.81 + 1) * 6 - climb * 16;
        kite = {
          x: hand.x + (rest.x - hand.x) * rise + swayX * rise,
          y: hand.y + (rest.y - hand.y) * rise + swayY * rise,
        };
        scale = 0.25 + 0.75 * rise;
        tilt += (1 - rise) * 24;
      }

      const isGone =
        state.isLoose &&
        (isStill || kite.x < -width * 2 || kite.y < -height * 2);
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

      const angle = (tilt * Math.PI) / 180;
      const tip = (SAIL_TIP - SAIL_CENTER) * height * scale;
      const length = width * 0.85 * scale;
      const point = (share: number): Point => {
        const wave = Math.sin(share * 5.5 - time * 2.4) - Math.sin(-time * 2.4);
        return {
          x:
            kite.x -
            Math.sin(angle) * tip +
            (wave * width * 0.1 * scale - Math.sin(angle) * length * 0.5) *
              share,
          y: kite.y + Math.cos(angle) * tip + share * length,
        };
      };
      let tailPath = `M${at(point(0))}`;
      for (let index = 1; index <= TAIL_POINTS; index++) {
        tailPath += `L${at(point(index / TAIL_POINTS))}`;
      }
      tail.setAttribute("d", tailPath);
      bows.forEach((bow, index) => {
        const here = point(BOWS[index]);
        const before = point(BOWS[index] - 0.04);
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

    return () => {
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
        {BOWS.map((position, index) => (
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
