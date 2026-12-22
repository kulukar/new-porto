import { HIP_HEIGHT, type Point } from "@/features/character/rig";

/**
 * Measures of the outdoor cinema. One unit is one pixel when the cloth is
 * `width` wide, with the origin at its top left corner. The painted images in
 * public/images/playground are cut to the same measures.
 */
export interface CinemaLayout {
  name: "wide" | "tall";
  width: number;
  height: number;
  /** How thick ropes and hems are, compared with the wide layout. */
  detail: number;
  /** From the edge of the cloth to the picture on it. */
  inset: number;
  /** The poles stand this far outside the cloth, the crossbar above it. */
  poles: number;
  bar: number;
  ties: { top: number; side: number };
  /** The canvas with the projector and the character. */
  crewBox: Box;
  /** Where the character's feet are, and their size. */
  crew: Point & { scale: number };
  /** The stand's top in crew units, and how far the projector points up. */
  pivot: Point;
  tilt: number;
  reel: Point;
  crank: Point;
  /** The two ends of the light's edge on the cloth. */
  lit: readonly [Point, Point];
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The rig is drawn a little larger than on the bridge. */
export const BODY_SCALE = 1.25;
export const HIP_Y = -HIP_HEIGHT * BODY_SCALE;
/** The projector's lens, from the pivot, when it points straight ahead. */
const LENS: Point = { x: 63, y: -26.5 };

const WIDE_HEIGHT = 829 * 0.625;
const TALL_HEIGHT = 345 * 0.625;

/** From xl the crew stands to the left of the screen. */
export const WIDE: CinemaLayout = {
  name: "wide",
  width: 829,
  height: WIDE_HEIGHT,
  detail: 1,
  inset: 22,
  poles: 26,
  bar: 26,
  ties: { top: 8, side: 5 },
  crewBox: { x: -480, y: 60, width: 500, height: 720 },
  crew: { x: -381, y: WIDE_HEIGHT + 222, scale: 1.08 },
  pivot: { x: 48, y: HIP_Y + 10 },
  tilt: -0.2,
  reel: { x: 81, y: HIP_Y - 74 },
  crank: { x: 8, y: HIP_Y - 30 },
  lit: [
    { x: 4, y: 16 },
    { x: 4, y: WIDE_HEIGHT - 10 },
  ],
};

/** Below xl they stand in front of it. */
export const TALL: CinemaLayout = {
  name: "tall",
  width: 345,
  height: TALL_HEIGHT,
  detail: 0.62,
  inset: 11,
  poles: 6,
  bar: 15,
  ties: { top: 5, side: 3 },
  crewBox: { x: -10, y: TALL_HEIGHT - 30, width: 365, height: 226 },
  crew: { x: 132, y: TALL_HEIGHT + 176, scale: 0.68 },
  pivot: { x: 56, y: HIP_Y + 10 },
  tilt: -0.42,
  reel: { x: 92, y: HIP_Y - 76 },
  crank: { x: 8, y: HIP_Y - 23 },
  lit: [
    { x: 6, y: TALL_HEIGHT + 2 },
    { x: 339, y: TALL_HEIGHT + 2 },
  ],
};

export function turnAround({ x, y }: Point, angle: number): Point {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

/** Where the light starts, in the units of the cloth. */
export function getLens({ crew, pivot, tilt }: CinemaLayout): Point {
  const lens = turnAround(LENS, tilt);
  return {
    x: crew.x + (pivot.x + lens.x) * crew.scale,
    y: crew.y + (pivot.y + lens.y) * crew.scale,
  };
}
