"use client";

import { useEffect, useRef } from "react";

/** Side of the square canvas that follows the pointer, in CSS pixels. */
const SIZE = 200;
/** The tail moves in fixed steps, so it looks the same on every screen. */
const STEP = 1000 / 120;
const KNOTS = 9;
const KNOT_GAP = 4.6;
/** Smallest distance between every other knot, which keeps the tail from curling up. */
const BEND_GAP = 8.6;
const BOWS = [3, 5, 7];
/** How long the tail keeps swaying after the pointer stops. */
const SWAY_MS = 2500;
const BURST_MS = 550;

/** Where the tail is tied, measured from the point of each kite image. */
const KITES = {
  "kite-normal": { x: 21.5, y: 25.7 },
  "kite-link": { x: 21.5, y: 25.7 },
  "kite-drag": { x: 26.4, y: 20.6 },
};

type Kite = keyof typeof KITES;

interface Knot {
  x: number;
  y: number;
  lastX: number;
  lastY: number;
}

interface Burst {
  x: number;
  y: number;
  angle: number;
  start: number;
}

/** The kite the browser is showing over this element, or null for any other pointer. */
function kiteOver(target: EventTarget | null): Kite | null {
  if (!(target instanceof Element) || target instanceof HTMLIFrameElement) {
    return null;
  }
  const match = getComputedStyle(target).cursor.match(/kite-(?:normal|link|drag)/);
  return match ? (match[0] as Kite) : null;
}

function pull(from: Knot, to: Knot, distance: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const ratio = (length - distance) / length;
  to.x -= dx * ratio;
  to.y -= dy * ratio;
  return length;
}

function moveTail(tail: Knot[], x: number, y: number, now: number, sway: number) {
  tail.forEach((knot, index) => {
    if (index === 0) return;
    const speedX = (knot.x - knot.lastX) * 0.95;
    const speedY = (knot.y - knot.lastY) * 0.95;
    knot.lastX = knot.x;
    knot.lastY = knot.y;
    knot.x += speedX + Math.sin(now * 0.004 - index * 0.7) * 0.022 * sway;
    knot.y += speedY + 0.04;
  });

  for (let pass = 0; pass < 6; pass++) {
    tail[0].x = x;
    tail[0].y = y;
    for (let index = 1; index < tail.length; index++) {
      pull(tail[index - 1], tail[index], KNOT_GAP);
      if (index < 2) continue;
      const before = tail[index - 2];
      const knot = tail[index];
      if (Math.hypot(knot.x - before.x, knot.y - before.y) < BEND_GAP) {
        pull(before, knot, BEND_GAP);
      }
    }
  }
}

function drawTail(context: CanvasRenderingContext2D, tail: Knot[]) {
  context.beginPath();
  context.moveTo(tail[0].x, tail[0].y);
  for (let index = 1; index < tail.length - 1; index++) {
    const knot = tail[index];
    const next = tail[index + 1];
    context.quadraticCurveTo(
      knot.x,
      knot.y,
      (knot.x + next.x) / 2,
      (knot.y + next.y) / 2,
    );
  }
  context.lineCap = "round";
  context.lineWidth = 3.4;
  context.strokeStyle = "rgb(255 253 244 / 80%)";
  context.stroke();
  context.lineWidth = 1.5;
  context.strokeStyle = "#c8452f";
  context.stroke();

  BOWS.forEach((index, order) => {
    const knot = tail[index];
    const before = tail[index - 1];
    context.save();
    context.translate(knot.x, knot.y);
    context.rotate(
      Math.atan2(knot.y - before.y, knot.x - before.x) + Math.PI / 2,
    );
    context.beginPath();
    for (const side of [-4.5, 4.5]) {
      context.moveTo(0, 0);
      context.lineTo(side, -2.6);
      context.lineTo(side, 2.6);
      context.closePath();
    }
    context.fillStyle = order === 1 ? "#f6bf45" : "#e2553a";
    context.fill();
    context.lineWidth = 0.7;
    context.strokeStyle = "#5b2216";
    context.stroke();
    context.restore();
  });
}

function drawBurst(context: CanvasRenderingContext2D, burst: Burst, now: number) {
  const progress = Math.min(1, (now - burst.start) / BURST_MS);
  const radius = 6 + 20 * (1 - (1 - progress) ** 3);
  context.globalAlpha = 1 - progress;
  context.lineCap = "round";
  for (let index = 0; index < 7; index++) {
    const angle = burst.angle + (index * Math.PI * 2) / 7;
    context.beginPath();
    context.arc(burst.x, burst.y, radius, angle, angle + 0.35);
    context.lineWidth = 3.6;
    context.strokeStyle = "rgb(120 60 30 / 35%)";
    context.stroke();
    context.lineWidth = 2.2;
    context.strokeStyle = "#fffdf4";
    context.stroke();
  }
  context.globalAlpha = 1;
}

/**
 * The tail of the kite pointer. The kite itself is a normal CSS cursor, so
 * aiming never lags; only the tail and the little gust on a click are drawn.
 */
export function CursorTail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const allowed = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const tail: Knot[] = Array.from({ length: KNOTS }, () => ({
      x: 0,
      y: 0,
      lastX: 0,
      lastY: 0,
    }));
    let bursts: Burst[] = [];
    let pointer = { x: 0, y: 0 };
    let target: EventTarget | null = null;
    let kite: Kite | null = null;
    let frame = 0;
    let lastFrame = 0;
    let lastMove = 0;
    let owed = 0;

    function clear() {
      context!.setTransform(1, 0, 0, 1, 0, 0);
      context!.clearRect(0, 0, canvas!.width, canvas!.height);
    }

    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      kite = null;
      target = null;
      bursts = [];
      clear();
    }

    function draw(now: number) {
      const shown = kiteOver(target);
      const tie = shown && KITES[shown];
      const x = pointer.x + (tie?.x ?? 0);
      const y = pointer.y + (tie?.y ?? 0);

      if (tie && !kite) {
        tail.forEach((knot, index) => {
          knot.x = knot.lastX = x + index * 2;
          knot.y = knot.lastY = y + index * 4;
        });
      }
      kite = shown;

      const sway = Math.max(0, 1 - (now - lastMove) / SWAY_MS);
      owed = Math.min(owed + now - lastFrame, 50);
      lastFrame = now;
      for (; owed >= STEP; owed -= STEP) {
        if (tie) moveTail(tail, x, y, now, sway);
      }
      tail[0].x = x;
      tail[0].y = y;

      const ratio = window.devicePixelRatio || 1;
      const side = Math.round(SIZE * ratio);
      if (canvas!.width !== side) canvas!.width = canvas!.height = side;
      const left = Math.round(pointer.x - SIZE / 2);
      const top = Math.round(pointer.y - SIZE / 2);
      canvas!.style.transform = `translate(${left}px, ${top}px)`;
      clear();
      context!.setTransform(ratio, 0, 0, ratio, -left * ratio, -top * ratio);
      bursts = bursts.filter((burst) => now - burst.start < BURST_MS);
      bursts.forEach((burst) => drawBurst(context!, burst, now));
      if (tie) drawTail(context!, tail);

      const resting = now - lastMove > SWAY_MS + 1000 && bursts.length === 0;
      frame = resting ? 0 : requestAnimationFrame(draw);
    }

    function wake() {
      lastMove = performance.now();
      if (frame) return;
      lastFrame = lastMove;
      frame = requestAnimationFrame(draw);
    }

    function handleMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !allowed.matches) {
        if (kite) hide();
        return;
      }
      pointer = { x: event.clientX, y: event.clientY };
      target = event.composedPath()[0] ?? null;
      wake();
    }

    function handleDown(event: PointerEvent) {
      handleMove(event);
      if (event.pointerType !== "mouse" || !allowed.matches) return;
      if (!kiteOver(target)) return;
      bursts.push({
        ...pointer,
        angle: Math.random() * Math.PI,
        start: performance.now(),
      });
    }

    const options = { capture: true, passive: true };
    const root = document.documentElement;
    window.addEventListener("pointermove", handleMove, options);
    window.addEventListener("pointerover", handleMove, options);
    window.addEventListener("pointerdown", handleDown, options);
    window.addEventListener("pointercancel", hide, options);
    window.addEventListener("blur", hide);
    root.addEventListener("pointerleave", hide);

    return () => {
      hide();
      window.removeEventListener("pointermove", handleMove, options);
      window.removeEventListener("pointerover", handleMove, options);
      window.removeEventListener("pointerdown", handleDown, options);
      window.removeEventListener("pointercancel", hide, options);
      window.removeEventListener("blur", hide);
      root.removeEventListener("pointerleave", hide);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      width={0}
      height={0}
      style={{ width: SIZE, height: SIZE }}
      className="pointer-events-none fixed top-0 left-0 z-[200]"
    />
  );
}
