import {
  ANKLE_HEIGHT,
  getHand,
  HIP_HEIGHT,
  type Face,
  type Point,
  type Pose,
} from "@/features/character/rig";
import { mix } from "@/features/home/splash/motion";

const FOOT_Y = HIP_HEIGHT - ANKLE_HEIGHT;

/** Units of the rig, with the hip at 0 and facing right. */
function createPose(changes: Partial<Pose>): Pose {
  return {
    hip: { x: 0, y: 0 },
    facing: 1,
    turn: 1,
    lean: 0,
    head: 0,
    breath: 0,
    face: "smile",
    feet: [
      { x: -9, y: FOOT_Y, angle: 0 },
      { x: 10, y: FOOT_Y, angle: 0 },
    ],
    hands: [
      { x: -14, y: -6 },
      { x: 26, y: -6 },
    ],
    raised: [true, true],
    load: { count: 0, angle: 0, lift: 0 },
    ...changes,
  };
}

export function mixPoses(from: Pose, to: Pose, share: number): Pose {
  const mixPoint = (a: Point, b: Point) => ({
    x: mix(a.x, b.x, share),
    y: mix(a.y, b.y, share),
  });
  const mixFoot = (side: 0 | 1) => ({
    ...mixPoint(from.feet[side], to.feet[side]),
    angle: mix(from.feet[side].angle, to.feet[side].angle, share),
  });
  return {
    ...to,
    lean: mix(from.lean, to.lean, share),
    head: mix(from.head, to.head, share),
    face: share > 0.3 ? to.face : from.face,
    feet: [mixFoot(0), mixFoot(1)],
    hands: [
      mixPoint(from.hands[0], to.hands[0]),
      mixPoint(from.hands[1], to.hands[1]),
    ],
  };
}

/** Runs with one hand reaching for the string. */
export function getRunPose(stride: number, time: number, face: Face) {
  const getFoot = (phase: number) => {
    const lift = Math.max(0, -Math.sin(phase));
    return {
      x: Math.cos(phase) * 27 - 2,
      y: FOOT_Y - lift * 20,
      angle: lift * 40,
    };
  };
  return createPose({
    lean: 17,
    head: -9,
    face,
    feet: [getFoot(stride), getFoot(stride + Math.PI)],
    hands: [
      { x: -46 + Math.sin(stride) * 5, y: -41 + Math.cos(stride) * 6 },
      { x: 47 + Math.sin(time * 13) * 4, y: -68 + Math.cos(time * 13) * 5 },
    ],
  });
}

export const LEAP_POSE = createPose({
  face: "gasp",
  lean: 20,
  head: -14,
  feet: [
    { x: -34, y: FOOT_Y - 10, angle: 42 },
    { x: -14, y: FOOT_Y - 4, angle: 30 },
  ],
  hands: [
    { x: -48, y: -46 },
    { x: 48, y: -80 },
  ],
});

/** `string` is where the hero holds the string. */
export function getCheerPose(time: number, string: Point, isInAir: boolean) {
  return createPose({
    lean: -3,
    head: Math.sin(time * 7) * 6 - 4,
    feet: [
      { x: -12, y: FOOT_Y - (isInAir ? 6 : 0), angle: isInAir ? 20 : 0 },
      { x: 14, y: FOOT_Y - (isInAir ? 9 : 0), angle: isInAir ? 20 : 0 },
    ],
    hands: [
      { x: -46, y: -62 },
      { x: string.x, y: string.y - 4 },
    ],
  });
}

export function getStartledPose(time: number, string: Point) {
  return createPose({
    face: "gasp",
    lean: -4,
    head: -5 + Math.sin(time * 2.6) * 2,
    hands: [
      { x: -40, y: -44 },
      { x: string.x - 2, y: string.y + 6 },
    ],
  });
}

/** The fist that holds the string, a little above the end of the arm. */
export function getStringHand(pose: Pose): Point {
  const hand = getHand(pose, 1);
  return { x: hand.x + 1, y: hand.y - 4 };
}
