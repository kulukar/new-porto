"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import {
  ANKLE_HEIGHT,
  HIP_HEIGHT,
  PARTS_SRC,
  type Point,
  drawCharacter,
} from "@/features/character/rig";
import { RopeStrokes } from "@/features/work/components/LineParts";
import {
  type HungShot,
  type Line,
  PHONE_LINE,
  type Spot,
  WIDE_LINE,
  getRopeAbove,
} from "@/features/work/line";
import { cn } from "@/lib/cn";

const WIDTH = 170;
const HEIGHT = 210;
const HIP: Point = { x: 96, y: 143 };
const GROUND = HIP.y + HIP_HEIGHT - ANKLE_HEIGHT;
const SOLES = GROUND + ANKLE_HEIGHT;
/** The ropes of the plank, on both sides of their feet. */
const PLANK_ROPES = [68, 128] as const;

/** From the fist to the point of the pencil. */
const PENCIL_ANGLE = -2.55;
const PENCIL_LENGTH = 23;
const TIP: Point = {
  x: Math.cos(PENCIL_ANGLE) * PENCIL_LENGTH,
  y: Math.sin(PENCIL_ANGLE) * PENCIL_LENGTH,
};

/** The lines they put on the sheet, within reach of the arm. */
const LINES = [
  { x: 27, y: 80, length: 21 },
  { x: 27, y: 87, length: 13 },
  { x: 27, y: 94, length: 18 },
] as const;
const LAST = LINES.length - 1;

/** Seconds. */
const DRAW = 1.2;
const LIFT = 0.45;
const ADMIRE = 2.4;
const FADE = 0.7;
const ROUND = LINES.length * (DRAW + LIFT) + ADMIRE + FADE;
/** Shown with reduced motion: halfway the last line. */
const STILL_TIME = LAST * (DRAW + LIFT) + DRAW * 0.6;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

/** Line by line, then a look at the result, and on to a fresh start. */
function getSketch(time: number) {
  const now = time % ROUND;
  const current = Math.min(LAST, Math.floor(now / (DRAW + LIFT)));
  const isLast = current === LAST;
  const inLine = now - current * (DRAW + LIFT);
  const drawn = LINES.map((_, index) => {
    if (index !== current) return index < current ? 1 : 0;
    return ease(clamp(inLine / DRAW));
  });

  const line = LINES[current];
  const next = LINES[isLast ? 0 : current + 1];
  const lifted = inLine - DRAW;
  const moved = ease(clamp((lifted - (isLast ? ADMIRE + FADE : 0)) / LIFT));
  const tip = {
    x: mix(line.x + line.length * drawn[current], next.x, moved),
    y: mix(line.y, next.y, moved) - Math.sin(Math.PI * moved) * 3,
  };

  return {
    drawn,
    tip,
    ink: isLast ? 1 - clamp((lifted - ADMIRE) / FADE) : 1,
    isAdmiring: isLast && lifted > 0.2 && lifted < ADMIRE,
  };
}

function drawPencil(context: CanvasRenderingContext2D, hand: Point) {
  const drawPoint = (from: number, half: number, color: string) => {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(from, -half);
    context.lineTo(PENCIL_LENGTH, 0);
    context.lineTo(from, half);
    context.fill();
  };

  context.save();
  context.translate(hand.x, hand.y);
  context.rotate(PENCIL_ANGLE);
  context.fillStyle = "#e9b23c";
  context.fillRect(-12, -2.2, 28, 4.4);
  context.fillStyle = "#c98f22";
  context.fillRect(-12, 0.6, 28, 1.6);
  context.fillStyle = "#d9826f";
  context.fillRect(-15, -2.2, 4, 4.4);
  drawPoint(16, 2.2, "#f0d3a4");
  drawPoint(20.5, 0.8, "#33363f");
  context.restore();
}

/**
 * A plank that hangs from the same rope as the sheets. The painting behind it
 * moves with the screen size, so there is never a fixed spot of grass to stand on.
 */
function HangingPlank({
  tops,
  className,
}: {
  tops: readonly number[];
  className?: string;
}) {
  const [left, right] = PLANK_ROPES;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="none"
      className={cn(
        "line-rope absolute inset-0 h-full w-full overflow-visible",
        className,
      )}
    >
      {PLANK_ROPES.map((x, index) => (
        <g key={x}>
          <RopeStrokes d={`M${x} ${tops[index].toFixed(2)}V${SOLES + 5}`} />
          <ellipse cx={x} cy={tops[index]} rx="2.6" ry="3" fill="#b48a55" stroke="#6b4c2c" />
        </g>
      ))}
      <path
        d={`M${left - 7} ${SOLES - 4}H${right + 7}L${right + 10} ${SOLES + 2}H${left - 10}Z`}
        fill="#d9ab6c"
      />
      <path
        d={`M${left - 10} ${SOLES + 2}H${right + 10}V${SOLES + 8}H${left - 10}Z`}
        fill="#a8743c"
      />
      <path
        d={`M${left - 4} ${SOLES + 5}H${left + 24}M${left + 34} ${SOLES + 4.4}H${right - 2}`}
        stroke="#8a5a2b"
        strokeWidth="0.8"
      />
      <ellipse cx={HIP.x} cy={SOLES - 1} rx="24" ry="2.4" fill="#5a3a1c" opacity="0.4" />
      {PLANK_ROPES.map((x) => (
        <RopeStrokes key={x} d={`M${x} ${SOLES - 2}V${SOLES + 9}`} />
      ))}
    </svg>
  );
}

/** The character on a plank in front of a sheet, putting lines on it with a pencil. */
export function SketchingCharacter({
  index,
  shot,
  phone,
  wide,
}: {
  index: number;
  shot: HungShot;
  phone: Spot;
  wide: Spot;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const front = document.createElement("canvas");
    const frontContext = front.getContext("2d");
    if (!canvas || !context || !frontContext) return;

    const parts = new Image();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let scale = 1;
    let slope = 0;
    let isReady = false;
    let isInView = false;

    const measure = () => {
      const ratio = Math.min(2, window.devicePixelRatio);
      scale = Math.max(1, (canvas.clientWidth * ratio) / WIDTH);
      for (const layer of [canvas, front]) {
        layer.width = Math.round(WIDTH * scale);
        layer.height = Math.round(HEIGHT * scale);
      }
      const tilt = getComputedStyle(canvas).getPropertyValue("--tilt");
      slope = Math.tan(((Number.parseFloat(tilt) || 0) * Math.PI) / 180);
    };

    /** The sheet hangs at a slight angle, and so do the lines on it. */
    const onSheet = ({ x, y }: Point): Point => ({
      x,
      y: y + (x - LINES[0].x) * slope,
    });

    const draw = (time: number) => {
      const { drawn, tip, ink, isAdmiring } = getSketch(time);
      for (const layer of [context, frontContext]) {
        layer.setTransform(scale, 0, 0, scale, 0, 0);
        layer.clearRect(0, 0, WIDTH, HEIGHT);
      }

      context.globalAlpha = ink * 0.9;
      context.strokeStyle = "#4a4f5c";
      context.lineWidth = 1.7;
      context.lineCap = "round";
      LINES.forEach(({ x, y, length }, index) => {
        if (drawn[index] === 0) return;
        const from = onSheet({ x, y });
        const to = onSheet({ x: x + length * drawn[index], y });
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      });
      context.globalAlpha = 1;

      const point = onSheet(tip);
      const hand = { x: point.x - TIP.x, y: point.y - TIP.y };
      drawPencil(context, hand);
      drawCharacter(context, frontContext, parts, null, {
        hip: HIP,
        facing: -1,
        turn: 1,
        lean: 3,
        head: -5,
        breath: Math.sin(time * 1.9),
        face: isAdmiring ? "smile" : "calm",
        feet: [
          { x: HIP.x + 9, y: GROUND, angle: 0 },
          { x: HIP.x - 9, y: GROUND, angle: 0 },
        ],
        // The free hand holds on to the rope.
        hands: [{ x: PLANK_ROPES[1], y: HIP.y - 12 }, hand],
        load: { count: 0, angle: 0, lift: 0 },
      });
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(front, 0, 0);
    };

    const loop = (now: number) => {
      draw(now / 1000);
      frame = requestAnimationFrame(loop);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (!isReady) return;
      if (reduced.matches) draw(STILL_TIME);
      else if (isInView) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      measure();
      update();
    });
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      update();
    });
    visibility.observe(canvas);
    reduced.addEventListener("change", update);
    parts.onload = () => {
      isReady = true;
      update();
    };
    parts.src = PARTS_SRC;

    return () => {
      cancelAnimationFrame(frame);
      parts.onload = null;
      resize.disconnect();
      visibility.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, []);

  const getTops = (line: Line, spot: Spot) =>
    PLANK_ROPES.map(
      (x) => getRopeAbove(index, shot, line, spot, x / WIDTH) * WIDTH,
    );
  const percent = (share: number) => `${(share * 100).toFixed(2)}%`;
  // Offsets from the top are measured in the height of the sheet.
  const toTop = ({ top }: Spot) => percent((top * shot.width) / shot.height);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-(--top) left-(--left) w-(--width) md:top-(--top-md) md:left-(--left-md) md:w-(--width-md)"
      style={
        {
          aspectRatio: `${WIDTH} / ${HEIGHT}`,
          "--top": toTop(phone),
          "--left": percent(phone.left),
          "--width": percent(phone.width),
          "--top-md": toTop(wide),
          "--left-md": percent(wide.left),
          "--width-md": percent(wide.width),
        } as CSSProperties
      }
    >
      <HangingPlank tops={getTops(PHONE_LINE, phone)} className="md:hidden" />
      <HangingPlank
        tops={getTops(WIDE_LINE, wide)}
        className="hidden md:block"
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
