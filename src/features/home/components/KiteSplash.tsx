"use client";

import { useEffect, useRef } from "react";
import type { HeroKiteSail } from "@/domain/portfolio";
import {
  Chase,
  CHASE_SECONDS,
  getStoryPercent,
  HOLD_AT,
  TAKEOVER,
} from "@/features/home/splash/chase";
import { tint } from "@/features/home/splash/motion";
import {
  cancelSplash,
  getSplashPhase,
  getSplashPictures,
  setSplashPhase,
  SPLASH_END_EVENT,
  SPLASH_PATIENCE_MS,
} from "@/lib/splash";

const FADE_MS = 260;
/** A stutter may not stretch the story, a tab in the background may. */
const MAX_STEP = 0.2;
/** A device that needs longer than this for a picture goes to the page. */
const SLOW_STEP = 0.15;
const SLOW_LIMIT = 8;
const MAX_RATIO = 2;
/** The light on the character and on the places at night. */
const NIGHT_FIGURE = "#d6dbea";
const NIGHT_PLACES = "#767f9e";
const SKIP_EVENTS = ["pointerdown", "keydown", "wheel", "touchmove"] as const;

async function loadPicture(src: string) {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  return picture;
}

/** The share of the hero's own pictures that are here, from 0 to 1. */
function getHeroProgress() {
  const pictures = [
    ...document.querySelectorAll<HTMLImageElement>(
      "#hero .hero-clouds img, #hero .hero-ground img, #hero .hero-character img",
    ),
  ];
  if (pictures.length === 0) return 1;
  return pictures.filter((picture) => picture.complete).length / pictures.length;
}

/** The chase before the hero. Plays once per visit, see lib/splash. */
export function KiteSplash({ sail }: { sail: HeroKiteSail }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const hero = document.querySelector<HTMLElement>("#hero");
    const character = hero?.querySelector(".hero-character");
    if (getSplashPhase() !== "wait") return;
    if (!root || !canvas || !context || !hero || !character) {
      cancelSplash();
      return;
    }

    const page = document.documentElement;
    let frame = 0;
    let fadeTimer = 0;
    let isOver = false;

    function release() {
      isOver = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(fadeTimer);
      for (const type of SKIP_EVENTS) window.removeEventListener(type, skip);
      window.removeEventListener("resize", skip);
      page.style.removeProperty("--splash-x");
      /** Gives the memory of a full-screen layer back. */
      canvas!.width = 0;
    }

    /** The real character stands where the drawn one stood. */
    function takeOver() {
      if (getSplashPhase() === "done") return;
      setSplashPhase("done");
      page.style.removeProperty("--splash-x");
      window.dispatchEvent(new Event(SPLASH_END_EVENT));
    }

    function skip() {
      const phase = getSplashPhase();
      if (isOver || phase === "skip") return;
      if (phase === "act" || phase === "done") {
        takeOver();
        release();
        return;
      }
      cancelAnimationFrame(frame);
      page.style.removeProperty("--splash-x");
      setSplashPhase("skip");
      fadeTimer = window.setTimeout(() => {
        takeOver();
        release();
      }, FADE_MS);
    }

    for (const type of SKIP_EVENTS) {
      window.addEventListener(type, skip, { passive: true });
    }
    window.addEventListener("resize", skip);

    function play([parts, places, meadow, kite]: HTMLImageElement[]) {
      if (isOver || getSplashPhase() !== "wait") return;

      const { clientWidth: width, clientHeight: height } = root!;
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO);
      const isNight = page.dataset.daypart === "night";
      const place = character!.getBoundingClientRect();
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      const chase = new Chase(context!, {
        width,
        height,
        ratio,
        isNight,
        hero: { width: hero!.clientWidth, height: hero!.clientHeight },
        character: place,
        parts: isNight ? tint(parts, NIGHT_FIGURE) : parts,
        sheet: isNight ? tint(places, NIGHT_PLACES) : places,
        litSheet: places,
        meadow,
        sail: isNight ? tint(kite, NIGHT_FIGURE) : kite,
        sailColors: sail.colors,
        family: getComputedStyle(root!).fontFamily,
      });

      let time = 0;
      let held = 0;
      let last = 0;
      let percent = 0;
      let slowFrames = 0;

      function tick(now: number) {
        const step = last ? Math.min(MAX_STEP, (now - last) / 1000) : 0;
        last = now;
        slowFrames = step > SLOW_STEP ? slowFrames + 1 : 0;
        if (slowFrames > SLOW_LIMIT) {
          skip();
          return;
        }

        const loaded = getHeroProgress();
        const isWaiting = loaded < 1 && held * 1000 < SPLASH_PATIENCE_MS;
        if (isWaiting && time + step > HOLD_AT) {
          held += time + step - HOLD_AT;
          time = HOLD_AT;
        } else {
          time += step;
        }
        if (time >= CHASE_SECONDS) {
          release();
          return;
        }

        /** Never ahead of what is really here, and never back. */
        const target = Math.min(
          getStoryPercent(time),
          time > HOLD_AT ? 100 : 10 + loaded * 90,
        );
        percent = Math.max(percent, target);

        const offset = chase.getPageOffset(time);
        if (time >= TAKEOVER) {
          takeOver();
        } else if (offset === 0) {
          setSplashPhase("act");
          page.style.removeProperty("--splash-x");
        } else if (offset > -width) {
          page.style.setProperty("--splash-x", `${offset.toFixed(2)}px`);
          setSplashPhase("page");
        } else {
          setSplashPhase("chase");
        }

        const current = character!.getBoundingClientRect();
        const slid = offset > -width ? offset : 0;
        chase.draw({
          time,
          held,
          percent: Math.round(percent),
          drift: {
            x: current.left - slid - place.left,
            y: current.top - place.top,
          },
        });
        frame = requestAnimationFrame(tick);
      }

      frame = requestAnimationFrame(tick);
    }

    const { parts, places, meadow } = getSplashPictures();
    Promise.all([parts, places, meadow, sail.src].map(loadPicture))
      .then(play)
      .catch(() => {
        if (isOver || getSplashPhase() !== "wait") return;
        release();
        cancelSplash();
      });

    return () => {
      release();
      if (getSplashPhase()) setSplashPhase("done");
    };
  }, [sail]);

  return (
    <div ref={rootRef} className="splash font-hand">
      <canvas ref={canvasRef} aria-hidden="true" />
      <button type="button" className="splash-skip">
        <span className="splash-skip-click">Click to skip</span>
        <span className="splash-skip-tap">Tap to skip</span>
      </button>
    </div>
  );
}
