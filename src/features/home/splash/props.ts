import type { Point } from "@/features/character/rig";
import { getTailPoint, SAIL_CENTER, TAIL_BOWS } from "@/features/home/kite";
import {
  clamp,
  type Context,
  createRandom,
  easeOut,
} from "@/features/home/splash/motion";

const INK = "#111318";
const PAPER = "#fffaf0";

export function drawShadow(
  context: Context,
  { x, y }: Point,
  radius: number,
  opacity: number,
) {
  context.save();
  context.translate(x, y - 2);
  context.scale(1, 0.15);
  const shade = context.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius);
  shade.addColorStop(0, `rgb(35 55 15 / ${opacity})`);
  shade.addColorStop(1, "rgb(35 55 15 / 0)");
  context.fillStyle = shade;
  context.beginPath();
  context.arc(0, 0, radius, 0, 7);
  context.fill();
  context.restore();
}

/** Dust and grass that fly up from the feet. `share` runs from 0 to 1. */
export function drawPuff(
  context: Context,
  { x, y }: Point,
  share: number,
  { size, isNight }: { size: number; isNight: boolean },
) {
  if (share <= 0 || share >= 1) return;
  const random = createRandom(77);
  const [dust, grass] = isNight
    ? ["rgb(150 156 170)", "rgb(80 104 72)"]
    : ["rgb(255 250 232)", "rgb(150 185 70)"];
  context.save();
  context.globalAlpha = (isNight ? 0.5 : 0.85) * (1 - share);
  for (let index = 0; index < 12; index++) {
    const angle = Math.PI * (1 + random());
    const distance = (30 + 70 * random()) * easeOut(share) * size;
    const radius = (5 + 9 * random()) * size * (1 - share * 0.5);
    context.fillStyle = index % 3 ? dust : grass;
    context.beginPath();
    context.ellipse(
      x + Math.cos(angle) * distance * 1.3,
      y + Math.sin(angle) * distance * 0.55 - 6,
      radius,
      radius * (index % 3 ? 0.9 : 0.4),
      angle,
      0,
      7,
    );
    context.fill();
  }
  context.restore();
}

interface Kite extends Point {
  width: number;
  tilt: number;
  /** How far the waves have run along the tail. */
  phase: number;
}

export function drawKite(
  context: Context,
  sail: CanvasImageSource,
  [red, cream]: readonly [string, string],
  kite: Kite,
) {
  const { x, y, width, tilt, phase } = kite;
  const point = (share: number) =>
    getTailPoint({ ...kite, scale: 1 }, phase, share);

  context.save();
  context.strokeStyle = red;
  context.lineWidth = 2.5;
  context.lineCap = "round";
  context.beginPath();
  for (let index = 0; index <= 12; index++) {
    const { x: tailX, y: tailY } = point(index / 12);
    context.lineTo(tailX, tailY);
  }
  context.stroke();

  context.strokeStyle = "rgb(59 42 36 / 0.45)";
  context.lineWidth = 1;
  context.lineJoin = "round";
  TAIL_BOWS.forEach((share, index) => {
    const here = point(share);
    const before = point(share - 0.04);
    context.save();
    context.translate(here.x, here.y);
    context.rotate(-Math.atan2(here.x - before.x, here.y - before.y));
    context.scale(width / 150, width / 150);
    context.fillStyle = index % 2 === 0 ? cream : red;
    for (const side of [-12, 12]) {
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(side, -7);
      context.lineTo(side, 7);
      context.closePath();
      context.fill();
      context.stroke();
    }
    context.restore();
  });

  const height = (width * 4) / 3;
  context.translate(x, y);
  context.rotate((tilt * Math.PI) / 180);
  /** The page turns the sail around the middle of its box. */
  context.translate(0, height * (0.5 - SAIL_CENTER));
  context.drawImage(sail, -width / 2, -height / 2, width, height);
  context.restore();
}

/** The two strokes of the string in the hero, along any path. */
export function strokeString(context: Context, trace: () => void) {
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  for (const [color, width] of [
    ["rgb(38 48 74 / 0.5)", 3.2],
    [PAPER, 1.8],
  ] as const) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    trace();
    context.stroke();
  }
  context.restore();
}

export function drawHeldString(context: Context, kite: Point, hand: Point) {
  const reach = Math.hypot(kite.x - hand.x, kite.y - hand.y);
  strokeString(context, () => {
    context.moveTo(kite.x, kite.y);
    context.quadraticCurveTo(
      (kite.x + hand.x) / 2 - reach * 0.02,
      (kite.y + hand.y) / 2 + reach * 0.07,
      hand.x,
      hand.y,
    );
  });
}

interface Tag {
  at: Point;
  percent: number;
  angle: number;
  scale: number;
  opacity: number;
  time: number;
  isNarrow: boolean;
  isNight: boolean;
  family: string;
}

/** The scrap of paper on the tail that says how far the page is. */
export function drawTag(context: Context, tag: Tag) {
  const { at, percent, angle, scale, opacity, time, isNarrow } = tag;
  if (opacity <= 0) return;
  const width = isNarrow ? 92 : 138;
  const height = isNarrow ? 52 : 76;
  const flutter = Math.sin(time * 10) * height * 0.06;

  context.save();
  context.globalAlpha = opacity;
  context.translate(at.x, at.y);
  context.rotate(angle);
  context.scale(scale, scale);

  const trace = () => {
    context.beginPath();
    context.moveTo(-width / 2, 0);
    context.lineTo(width / 2, 2);
    for (let index = 0; index <= 8; index++) {
      const across = width / 2 - (index / 8) * width + flutter;
      context.lineTo(across, height + (index % 2 ? -3 : 2));
    }
    context.closePath();
  };
  context.translate(0, 4);
  context.fillStyle = "rgb(30 30 20 / 0.2)";
  trace();
  context.fill();
  context.translate(0, -4);
  context.fillStyle = tag.isNight ? "#f3e9cf" : PAPER;
  context.strokeStyle = "rgb(60 45 30 / 0.35)";
  context.lineWidth = 1.5;
  trace();
  context.fill();
  context.stroke();

  context.fillStyle = "#d8482f";
  context.beginPath();
  context.arc(0, height * 0.1, 3.5, 0, 7);
  context.fill();

  context.fillStyle = INK;
  context.font = `${isNarrow ? 36 : 54}px ${tag.family}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(`${percent}%`, flutter / 2, height * 0.57);
  context.restore();
}

interface Shout {
  text: string;
  /** The tip of the bubble, right above the hair. */
  at: Point;
  size: number;
  /** 0 for a calm line, 1 for one that trembles. */
  tremble: number;
  scale: number;
  opacity: number;
  time: number;
  /** The width of the screen, which the bubble stays in. */
  width: number;
  shift: number;
  family: string;
}

export function drawShout(context: Context, shout: Shout) {
  const { text, at, size, tremble, scale, time, width } = shout;
  context.save();
  context.font = `${size}px ${shout.family}`;
  const bubbleWidth = context.measureText(text).width + size * 1.3;
  const bubbleHeight = size * 1.75;
  const margin = bubbleWidth / 2 + 10;
  const x = clamp(at.x + shout.shift, margin, width - margin);
  const tail = clamp(
    at.x - x,
    -bubbleWidth / 2 + bubbleHeight * 0.6,
    bubbleWidth / 2 - bubbleHeight * 0.6,
  );

  context.globalAlpha = shout.opacity;
  context.translate(x, at.y);
  context.rotate(-0.05 + Math.sin(time * 34) * 0.035 * tremble);
  context.scale(scale, scale);
  const trace = () => {
    context.beginPath();
    context.roundRect(
      -bubbleWidth / 2,
      -bubbleHeight,
      bubbleWidth,
      bubbleHeight,
      bubbleHeight * 0.46,
    );
    /** Clockwise like the bubble, or the overlap would become a hole. */
    context.moveTo(tail + 9, -3);
    context.lineTo(tail - 3, size * 0.55);
    context.lineTo(tail - 9, -3);
    context.closePath();
  };
  context.translate(0, 4);
  context.fillStyle = "rgb(40 40 20 / 0.16)";
  trace();
  context.fill();
  context.translate(0, -4);
  context.fillStyle = PAPER;
  trace();
  context.fill();

  context.fillStyle = INK;
  context.textAlign = "left";
  context.textBaseline = "middle";
  let left = -bubbleWidth / 2 + size * 0.65;
  [...text].forEach((letter, index) => {
    const lift = Math.sin(time * 22 + index * 0.9) * size * 0.07 * tremble;
    context.fillText(letter, left, -bubbleHeight / 2 + 1 + lift);
    left += context.measureText(letter).width;
  });
  context.restore();
}

interface Word {
  at: Point;
  size: number;
  angle: number;
  opacity: number;
  family: string;
}

/** A word without a bubble, with a light rim so it reads on the painting. */
export function drawWord(
  context: Context,
  word: string,
  { at, size, angle, opacity, family }: Word,
) {
  if (opacity <= 0) return;
  context.save();
  context.globalAlpha = opacity;
  context.translate(at.x, at.y);
  context.rotate(angle);
  context.font = `${size}px ${family}`;
  context.textAlign = "center";
  context.lineJoin = "round";
  context.lineWidth = size * 0.16;
  context.strokeStyle = "rgb(255 252 240 / 0.85)";
  context.fillStyle = INK;
  context.strokeText(word, 0, 0);
  context.fillText(word, 0, 0);
  context.restore();
}
