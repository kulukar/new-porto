/**
 * Draws the character from jointed parts cut out of the hero art, facing right.
 * Everything here is in the pixels of that art. `POSE_SCALE` turns it into the
 * pixels of the bridge.
 */
export const POSE_SCALE = 0.169;
export const PARTS_SRC = "/images/case-study/character-parts.webp";
export const WOOD_SRC = "/images/case-study/wood.webp";

export interface Point {
  x: number;
  y: number;
}

export type Face = "smile" | "calm" | "effort" | "gasp";

export interface Pose {
  /** The middle of the hips, on the bridge. */
  hip: Point;
  facing: 1 | -1;
  /** How wide they look, below 1 while they turn around. */
  turn: number;
  /** Angles in degrees. Positive leans forward. */
  lean: number;
  head: number;
  breath: number;
  face: Face;
  /** The ankles, near side first. A positive angle points the toes down. */
  feet: readonly [Foot, Foot];
  /** Where the hands reach for, near side first. */
  hands: readonly [Point, Point];
  /** Hands held up in the air, near side first. The near one is behind the body. */
  raised?: readonly [boolean, boolean];
  /** The planks on the far shoulder. */
  load: { count: number; angle: number; lift: number };
}

export interface Foot extends Point {
  angle: number;
}

/** On the sheet: left, top, width, height. In the art: left and top. */
const PARTS = {
  "head-smile": [2, 2, 219, 216, 188, 74],
  "head-calm": [225, 2, 219, 216, 188, 74],
  "head-effort": [448, 2, 219, 216, 188, 74],
  "head-gasp": [2, 334, 219, 216, 188, 74],
  torso: [671, 2, 185, 198, 298, 472],
  thigh: [2, 222, 65, 106, 466, 780],
  "far-thigh": [71, 222, 65, 106, 466, 780],
  shin: [140, 222, 46, 88, 478, 896],
  "far-shin": [190, 222, 46, 88, 478, 896],
  upperarm: [240, 222, 72, 79, 202, 556],
  "far-upperarm": [316, 222, 72, 79, 202, 556],
  forearm: [392, 222, 60, 61, 174, 624],
  "far-forearm": [456, 222, 60, 61, 174, 624],
  /** Seen from the back, thumb on top once the arm is mirrored. */
  fist: [226, 336, 47, 43, 116, 682],
  /** Seen from the side of the palm. */
  "far-fist": [520, 222, 52, 47, 122, 674],
  /** Held up, with the palm to the viewer. */
  "raised-fist": [284, 336, 48, 57, 50, 190],
  shoe: [576, 222, 72, 44, 480, 1056],
  "far-shoe": [652, 222, 72, 44, 480, 1056],
} as const;

type PartName = keyof typeof PARTS;

const HIP: Point = { x: 464, y: 812 };
const HIPS: readonly [Point, Point] = [
  { x: 424, y: 812 },
  { x: 510, y: 808 },
];
const SHOULDERS: readonly [Point, Point] = [
  { x: 330, y: 572 },
  { x: 548, y: 566 },
];
const NECK: Point = { x: 451, y: 492 };
/** Where the planks rest on the far shoulder. */
const LOAD_REST: Point = { x: 560, y: 512 };

const KNEE: Point = { x: 524, y: 943 };
const LEG_TOP: Point = { x: 531, y: 802 };
const ANKLE: Point = { x: 524, y: 1066 };
const ARM_TOP: Point = { x: 308, y: 592 };
const ELBOW: Point = { x: 248, y: 668 };
const HAND: Point = { x: 164, y: 722 };
/** Of the raised fist: the wrist, and a point in the middle of the hand. */
const WRIST: Point = { x: 127, y: 288 };
const RAISED_HAND: Point = { x: 98, y: 240 };
/** From the wrist to the hand, along the forearm. */
const WRIST_LENGTH = 34;

const getLength = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const getAngle = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const LEG = [getLength(LEG_TOP, KNEE), getLength(KNEE, ANKLE)] as const;
const ARM = [getLength(ARM_TOP, ELBOW), getLength(ELBOW, HAND)] as const;

/** From the ankle to the sole, and from the hip to the sole when upright. */
export const ANKLE_HEIGHT = 70 * POSE_SCALE;
export const HIP_HEIGHT = (LEG[0] + LEG[1] + 70) * POSE_SCALE;
export const ARM_REACH = (ARM[0] + ARM[1]) * POSE_SCALE;

const PLANK_SIZE = { width: 136, height: 9.5 };

function rotate({ x, y }: Point, angle: number): Point {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

/** Bends a two-part limb so that its end reaches the target if it can. */
function bend(
  start: Point,
  target: Point,
  [upper, lower]: readonly [number, number],
  side: 1 | -1,
) {
  const angle = getAngle(start, target);
  const distance = Math.min(
    upper + lower - 0.5,
    Math.max(Math.abs(upper - lower) + 8, getLength(start, target)),
  );
  const opening = Math.acos(
    (upper ** 2 + distance ** 2 - lower ** 2) / (2 * upper * distance),
  );
  const turn = angle + opening * side;
  return {
    joint: {
      x: start.x + Math.cos(turn) * upper,
      y: start.y + Math.sin(turn) * upper,
    },
    end: {
      x: start.x + Math.cos(angle) * distance,
      y: start.y + Math.sin(angle) * distance,
    },
  };
}

function drawPart(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  name: PartName,
  pivot: Point,
  at: Point,
  angle: number,
  /** For a limb that bends the other way than in the art: the direction it has
      there. It is mirrored across its own length. */
  mirrored?: number,
) {
  const [left, top, width, height, x, y] = PARTS[name];
  context.save();
  context.translate(at.x, at.y);
  if (mirrored === undefined) {
    context.rotate(angle);
  } else {
    context.rotate(angle + mirrored);
    context.scale(1, -1);
    context.rotate(-mirrored);
  }
  context.drawImage(
    sheet,
    left,
    top,
    width,
    height,
    x - pivot.x,
    y - pivot.y,
    width * 2,
    height * 2,
  );
  context.restore();
}

function drawLoad(
  context: CanvasRenderingContext2D,
  wood: CanvasImageSource,
  count: number,
) {
  const { width, height } = PLANK_SIZE;
  for (let index = 0; index < count; index++) {
    /** Never stacked perfectly. */
    const left = -width * 0.46 + [0, 5, -4, 7, 1, -6][index % 6];
    const top = -(index + 1) * height;
    context.drawImage(wood, 40 + index * 45, 20 + index * 40, 330, 24, left, top, width, height);
    context.fillStyle = "rgb(255 228 176 / 0.5)";
    context.fillRect(left, top, width, 1.6);
    context.fillStyle = "rgb(48 25 10 / 0.55)";
    context.fillRect(left, top + height - 2.6, width, 2.6);
    context.fillStyle = "rgb(236 196 138 / 0.75)";
    context.fillRect(left + width - 3.5, top + 1, 3.5, height - 3);
  }
  if (count < 2) return;
  for (const x of [-34, 44]) {
    context.strokeStyle = "#5a3a1c";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(x, 1);
    context.lineTo(x + 1.5, -count * height - 1);
    context.stroke();
    context.strokeStyle = "#e3c188";
    context.lineWidth = 2;
    context.stroke();
  }
}

/** Where the hand ends up for this pose. The arm is only so long. */
export function getHand(pose: Pick<Pose, "hip" | "facing" | "lean" | "hands">, side: 0 | 1) {
  const shoulder = getShoulder(pose, side);
  const target = pose.hands[side];
  const distance = getLength(shoulder, target);
  const share = distance > ARM_REACH ? ARM_REACH / distance : 1;
  return {
    x: shoulder.x + (target.x - shoulder.x) * share,
    y: shoulder.y + (target.y - shoulder.y) * share,
  };
}

/** Where the far shoulder and the resting planks are for this pose. */
export function getShoulder(pose: Pick<Pose, "hip" | "facing" | "lean">, side: 0 | 1) {
  const { x, y } = SHOULDERS[side];
  const turned = rotate({ x: x - HIP.x, y: y - HIP.y }, toRadians(pose.lean));
  return {
    x: pose.hip.x + turned.x * POSE_SCALE * pose.facing,
    y: pose.hip.y + turned.y * POSE_SCALE,
  };
}

/**
 * Draws one pose. The near arm goes on its own layer, because its hand holds
 * the handrail, which runs in front of the body. Both layers may be the same.
 */
export function drawCharacter(
  back: CanvasRenderingContext2D,
  front: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  /** What the load is made of. Null when they carry nothing. */
  wood: CanvasImageSource | null,
  pose: Pose,
) {
  const lean = toRadians(pose.lean);
  const toArt = (point: Point): Point => ({
    x: ((point.x - pose.hip.x) * pose.facing) / POSE_SCALE,
    y: (point.y - pose.hip.y) / POSE_SCALE,
  });
  const onTorso = (point: Point) =>
    rotate({ x: point.x - HIP.x, y: point.y - HIP.y }, lean);

  const drawLeg = (side: 0 | 1) => {
    const prefix = side === 1 ? "far-" : "";
    const start = rotate(
      { x: HIPS[side].x - HIP.x, y: HIPS[side].y - HIP.y },
      lean * 0.35,
    );
    const { joint, end } = bend(start, toArt(pose.feet[side]), LEG, -1);
    const angle = toRadians(pose.feet[side].angle);
    drawPart(back, sheet, `${prefix}shoe`, ANKLE, end, angle);
    drawPart(back, sheet, `${prefix}shin`, KNEE, joint, getAngle(joint, end) - getAngle(KNEE, ANKLE));
    drawPart(back, sheet, `${prefix}thigh`, LEG_TOP, start, getAngle(start, joint) - getAngle(LEG_TOP, KNEE));
  };

  const drawArm = (context: CanvasRenderingContext2D, side: 0 | 1) => {
    const prefix = side === 1 ? "far-" : "";
    const start = onTorso(SHOULDERS[side]);
    const isRaised = pose.raised?.[side] ?? false;
    /** Behind the body the elbow hangs down, just as in the art. */
    const isBehind = isRaised && side === 0;
    const { joint, end } = bend(start, toArt(pose.hands[side]), ARM, isBehind ? -1 : 1);
    const upper = getAngle(start, joint);
    const lower = getAngle(joint, end);
    /** In the art this arm bends backward. Mirrored, the thumb is on top. */
    const upperRest = getAngle(ARM_TOP, ELBOW);
    const lowerRest = getAngle(ELBOW, HAND);
    const mirror = (rest: number) => (isBehind ? undefined : rest);

    if (isRaised) {
      const wrist = {
        x: end.x - Math.cos(lower) * WRIST_LENGTH,
        y: end.y - Math.sin(lower) * WRIST_LENGTH,
      };
      const rest = getAngle(WRIST, RAISED_HAND);
      drawPart(context, sheet, "raised-fist", WRIST, wrist, lower - rest, mirror(rest));
    }
    drawPart(context, sheet, `${prefix}upperarm`, ARM_TOP, start, upper - upperRest, mirror(upperRest));
    drawPart(context, sheet, `${prefix}forearm`, ELBOW, joint, lower - lowerRest, mirror(lowerRest));
    if (!isRaised) {
      drawPart(context, sheet, `${prefix}fist`, ELBOW, joint, lower - lowerRest, lowerRest);
    }
  };

  const layers = new Set([back, front]);
  for (const context of layers) {
    context.save();
    context.translate(pose.hip.x, pose.hip.y);
    context.scale(pose.facing * pose.turn * POSE_SCALE, POSE_SCALE);
  }

  drawLeg(1);
  const rest = onTorso(LOAD_REST);
  back.save();
  back.translate(rest.x, rest.y - pose.load.lift / POSE_SCALE);
  back.rotate(toRadians(pose.load.angle));
  back.scale(1 / POSE_SCALE, 1 / POSE_SCALE);
  if (wood) drawLoad(back, wood, pose.load.count);
  back.restore();
  drawArm(back, 1);
  drawLeg(0);

  back.save();
  back.rotate(lean);
  back.scale(1 - pose.breath * 0.004, 1 + pose.breath * 0.012);
  drawPart(back, sheet, "torso", HIP, { x: 0, y: 0 }, 0);
  back.restore();

  const neck = onTorso(NECK);
  neck.y -= pose.breath * 4;
  drawPart(back, sheet, `head-${pose.face}`, NECK, neck, toRadians(pose.head));
  drawArm(front, 0);

  for (const context of layers) context.restore();
}
