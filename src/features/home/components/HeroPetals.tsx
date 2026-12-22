"use client";

import { useEffect, useRef } from "react";

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  spin: number;
  size: number;
  phase: number;
  color: string;
}

interface BurstPetal extends Petal {
  life: number;
}

export interface PetalBurst {
  /** Viewport position in px. */
  x: number;
  y: number;
}

/** Fire on window with a PetalBurst to throw a few petals or fireflies. */
export const PETAL_BURST_EVENT = "hero:petal-burst";

const BURST_COUNT = 12;
const BURST_LIMIT = 36;
const BURST_LIFE_MS = 1300;
const PETAL_COLORS = ["#ffffff", "#ffe3ec", "#fff4c7"];
const WIND_X = 0.45;
const FALL_Y = 0.28;
const PUSH_RADIUS = 130;
const PUSH_STRENGTH = 1.1;

function createPetal(width: number, height: number, anywhere: boolean): Petal {
  return {
    x: anywhere ? Math.random() * width : -20 - Math.random() * 80,
    y: Math.random() * height * (anywhere ? 1 : 0.7),
    vx: WIND_X,
    vy: FALL_Y,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.03,
    size: 3 + Math.random() * 3.5,
    phase: Math.random() * Math.PI * 2,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
  };
}

function drawFirefly(
  context: CanvasRenderingContext2D,
  petal: Petal,
  now: number,
  opacity: number,
) {
  const pulse = 0.5 + 0.5 * Math.sin(now * 0.002 + petal.phase * 3);
  const radius = petal.size * 3;
  const glow = context.createRadialGradient(0, 0, 0, 0, 0, radius);
  glow.addColorStop(0, "rgb(255 229 138 / 60%)");
  glow.addColorStop(1, "rgb(255 229 138 / 0%)");
  context.fillStyle = glow;
  context.globalAlpha = (0.25 + 0.6 * pulse) * opacity;
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#fff3c4";
  context.globalAlpha = (0.25 + 0.7 * pulse) * opacity;
  context.beginPath();
  context.arc(0, 0, petal.size * 0.5, 0, Math.PI * 2);
  context.fill();
}

function drawPetal(
  context: CanvasRenderingContext2D,
  petal: Petal,
  now: number,
  isNight: boolean,
  opacity: number,
) {
  context.save();
  context.translate(petal.x, petal.y);
  context.rotate(petal.rotation);
  if (isNight) {
    drawFirefly(context, petal, now, opacity);
  } else {
    context.globalAlpha = 0.85 * opacity;
    context.fillStyle = petal.color;
    context.beginPath();
    context.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function HeroPetals({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let petals: Petal[] = [];
    let burst: BurstPetal[] = [];
    let frame = 0;
    let visible = true;
    let last = performance.now();
    const pointer = { x: -9999, y: -9999 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(14, Math.min(32, Math.round(width / 55)));
      petals = Array.from({ length: count }, () =>
        createPetal(width, height, true),
      );
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };

    const handlePointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const handleBurst = (event: Event) => {
      const { x, y } = (event as CustomEvent<PetalBurst>).detail;
      const rect = canvas.getBoundingClientRect();
      const added = Array.from({ length: BURST_COUNT }, (_, index) => {
        const angle = Math.PI * (1.1 + (0.8 * index) / (BURST_COUNT - 1));
        const speed = 4 + Math.random() * 2.6;
        return {
          ...createPetal(width, height, true),
          x: x - rect.left,
          y: y - rect.top,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          spin: (Math.random() - 0.5) * 0.16,
          size: 4 + Math.random() * 3.5,
          life: BURST_LIFE_MS * (0.75 + Math.random() * 0.25),
        };
      });
      burst = [...burst, ...added].slice(-BURST_LIMIT);
    };

    const tick = (now: number) => {
      const step = Math.min((now - last) / 16.67, 3);
      last = now;
      context.clearRect(0, 0, width, height);
      const isNight = document.documentElement.dataset.daypart === "night";

      for (const petal of petals) {
        const dx = petal.x - pointer.x;
        const dy = petal.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < PUSH_RADIUS && distance > 0.01) {
          const force = (1 - distance / PUSH_RADIUS) * PUSH_STRENGTH;
          petal.vx += (dx / distance) * force * step;
          petal.vy += (dy / distance) * force * step;
          petal.spin += (Math.random() - 0.5) * 0.02;
        }

        petal.vx += (WIND_X - petal.vx) * 0.03 * step;
        petal.vy += (FALL_Y - petal.vy) * 0.03 * step;
        petal.x +=
          (petal.vx + Math.sin(now * 0.0012 + petal.phase) * 0.35) * step;
        petal.y += petal.vy * step;
        petal.rotation += petal.spin * step;
        petal.spin *= 0.995;

        if (petal.x > width + 30 || petal.y > height + 30 || petal.y < -60) {
          Object.assign(petal, createPetal(width, height, false));
        }

        drawPetal(context, petal, now, isNight, 1);
      }

      burst = burst.filter((petal) => petal.life > 0);
      for (const petal of burst) {
        petal.life -= step * 16.67;
        petal.vx *= 0.96 ** step;
        petal.vy += 0.05 * step;
        petal.x += petal.vx * step;
        petal.y += petal.vy * step;
        petal.rotation += petal.spin * step;
        const opacity = Math.min(1, Math.max(0, petal.life / 500));
        drawPetal(context, petal, now, isNight, opacity);
      }

      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    visibilityObserver.observe(canvas);

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener(PETAL_BURST_EVENT, handleBurst);
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener(PETAL_BURST_EVENT, handleBurst);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
