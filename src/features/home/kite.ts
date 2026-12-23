import type { Point } from "@/features/character/rig";

/** The kite of the hero, shared by the page and the splash that hands it over. */
export const KITE_REST_TILT = -10;
/** The middle and the lower tip of the sail, as a share of its height. */
export const SAIL_CENTER = 0.455;
const SAIL_TIP = 0.952;
/** Keeps the kite below the header. */
const HEADER_SPACE = 92;
/** The tail waves at this pace, in radians per second. */
export const TAIL_PACE = 2.4;
export const TAIL_BOWS = [0.34, 0.66, 0.98] as const;

interface Size {
  width: number;
  height: number;
}

export function getKiteWidth({ width, height }: Size) {
  return Math.min(96, Math.max(46, Math.min(width * 0.062, height * 0.105)));
}

/** Where the kite hangs in the air, before the wind moves it. */
export function getKiteRest(hero: Size, hand: Point): Point {
  const isNarrow = hero.width < 640;
  const height = (getKiteWidth(hero) * 4) / 3;
  return {
    x: hand.x - hero.width * (isNarrow ? 0.09 : 0.155),
    y: Math.max(
      HEADER_SPACE + height * SAIL_CENTER,
      hand.y - hero.height * (isNarrow ? 0.3 : 0.38),
    ),
  };
}

/** How far the wind has moved the resting kite, some seconds in. */
export function getKiteSway(time: number): Point {
  return {
    x: Math.sin(time * 0.62) * 7 + Math.sin(time * 1.13) * 3,
    y: Math.sin(time * 0.81 + 1) * 6,
  };
}

interface TailKite extends Point {
  width: number;
  /** In degrees. */
  tilt: number;
  scale: number;
}

/** A point on the tail, from 0 at the sail to 1 at the loose end. */
export function getTailPoint(
  { x, y, width, tilt, scale }: TailKite,
  phase: number,
  share: number,
): Point {
  const angle = (tilt * Math.PI) / 180;
  const tip = ((SAIL_TIP - SAIL_CENTER) * width * 4 * scale) / 3;
  const length = width * 0.85 * scale;
  const wave = Math.sin(share * 5.5 - phase) - Math.sin(-phase);
  return {
    x:
      x -
      Math.sin(angle) * tip +
      (wave * width * 0.1 * scale - Math.sin(angle) * length * 0.5) * share,
    y: y + Math.cos(angle) * tip + share * length,
  };
}
