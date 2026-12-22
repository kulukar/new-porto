import type { Point } from "@/features/character/rig";
import type { CinemaLayout } from "@/features/home/cinema/layout";

/** The painted cloth has this much room around it, in units of the detail. */
const MARGIN = 12;
const STRIPS = 56;
/** How far the lower edge moves, and how much of that is left at the top. */
const SWAY = 4.2;
const TOP_SHARE = 0.16;

export interface ClothArt {
  cloth: CanvasImageSource;
  folds: CanvasImageSource;
}

export interface MothShadow extends Point {
  /** How far the wings are open, from 0 to 1. */
  wings: number;
  angle: number;
  opacity: number;
}

const wave = (share: number, time: number) =>
  Math.sin(share * 7.5 - time * 1.5) * 0.62 +
  Math.sin(share * 13 - time * 2.3 + 1.4) * 0.26 +
  Math.sin(share * 3 + time * 0.8) * 0.3;

/** From about 0.35 in a lull to 1 in a gust. */
const getGust = (time: number) =>
  0.68 + 0.32 * Math.sin(time * 0.55 + Math.sin(time * 0.23) * 2);

/** Draws a 16:10 picture on the cloth before the wind moves it. */
export function drawPicture(
  context: CanvasRenderingContext2D,
  layout: CinemaLayout,
  picture: CanvasImageSource,
  opacity: number,
) {
  const { width, height, inset } = layout;
  const across = width - inset * 2;
  context.save();
  context.beginPath();
  context.rect(inset, inset, across, height - inset * 2);
  context.clip();
  context.globalAlpha = opacity;
  context.drawImage(picture, inset, inset, across, across * 0.625);
  context.restore();
}

export function drawClothArt(
  context: CanvasRenderingContext2D,
  { width, height, detail }: CinemaLayout,
  art: CanvasImageSource,
) {
  const margin = MARGIN * detail;
  context.drawImage(
    art,
    -margin,
    -margin,
    width + margin * 2,
    height + margin * 2,
  );
}

function drawRope(
  context: CanvasRenderingContext2D,
  detail: number,
  from: Point,
  to: Point,
  sag = 0,
) {
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.quadraticCurveTo(
    (from.x + to.x) / 2,
    (from.y + to.y) / 2 + sag,
    to.x,
    to.y,
  );
  context.lineCap = "round";
  context.strokeStyle = "#4a3417";
  context.lineWidth = 1.8 * detail + 1.4;
  context.stroke();
  context.strokeStyle = "#cdb27c";
  context.lineWidth = 1.8 * detail;
  context.stroke();
}

function drawEyelet(
  context: CanvasRenderingContext2D,
  detail: number,
  { x, y }: Point,
) {
  context.fillStyle = "#6f5326";
  context.beginPath();
  context.arc(x, y, 3.8 * detail, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#e6cf95";
  context.beginPath();
  context.arc(x - 0.8 * detail, y - 0.8 * detail, 2.4 * detail, 0, Math.PI * 2);
  context.fill();
}

/**
 * Draws the finished cloth in narrow strips that the wind lifts and lowers,
 * shades the waves, and ties it to the frame.
 */
export function drawCloth(
  context: CanvasRenderingContext2D,
  layout: CinemaLayout,
  still: HTMLCanvasElement,
  time: number,
) {
  const { width, height, detail, poles, bar, ties } = layout;
  const margin = MARGIN * detail;
  const full = width + margin * 2;
  const strip = full / STRIPS;
  const sourceStrip = still.width / STRIPS;
  const sway = SWAY * detail * getGust(time);
  const getShift = (x: number, depth: number) =>
    wave(x / width, time) * sway * (TOP_SHARE + (1 - TOP_SHARE) * depth);

  for (let index = 0; index < STRIPS; index++) {
    const x = -margin + index * strip;
    const top = getShift(x + strip / 2, 0);
    const bottom = getShift(x + strip / 2, 1);
    /** A little wider than the strip, so no gaps show between them. */
    const overlap = index === STRIPS - 1 ? 0 : 1;
    context.drawImage(
      still,
      index * sourceStrip,
      0,
      sourceStrip + overlap,
      still.height,
      x,
      -margin + top,
      strip + (overlap * strip) / sourceStrip,
      height + margin * 2 + bottom - top,
    );
  }

  const shade = context.createLinearGradient(0, 0, width, 0);
  for (let index = 0; index <= 32; index++) {
    const share = index / 32;
    const slope = wave(share + 0.01, time) - wave(share - 0.01, time);
    const strength = Math.min(0.1, Math.abs(slope) * 0.55) * getGust(time);
    const color = slope > 0 ? "42 30 66" : "255 246 220";
    shade.addColorStop(share, `rgb(${color} / ${strength.toFixed(3)})`);
  }
  context.globalCompositeOperation = "source-atop";
  context.fillStyle = shade;
  context.fillRect(-margin, -margin, full, height + margin * 2);
  context.globalCompositeOperation = "source-over";

  for (let index = 0; index <= ties.top; index++) {
    const share = index / ties.top;
    const edge = index === 0 ? 4 : index === ties.top ? -4 : 0;
    const x = width * share + edge * detail;
    const eyelet = { x, y: 6 * detail + getShift(x, 0) };
    const knot = -bar * 0.92;
    drawRope(context, detail, { x: x - 3 * detail, y: knot }, eyelet);
    drawRope(context, detail, { x: x + 3 * detail, y: knot }, eyelet);
    drawEyelet(context, detail, eyelet);
  }
  for (let index = 1; index <= ties.side; index++) {
    const depth = index / ties.side;
    const y = height * depth - (index === ties.side ? 6 * detail : 0);
    for (const x of [5 * detail, width - 5 * detail]) {
      const eyelet = { x, y: y + getShift(x, depth) };
      const pole = { x: x < width / 2 ? -poles : width + poles, y: y + 6 * detail };
      drawRope(context, detail, pole, eyelet, 2 * detail);
      drawEyelet(context, detail, eyelet);
    }
  }
}
