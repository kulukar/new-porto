import { type RefObject, useCallback, useEffect, useRef } from "react";
import {
  BRIDGE_HEIGHT,
  type BridgeShape,
  getHangerPath,
  getRopePath,
  PLANK,
  RAIL,
} from "@/features/case-study/bridge";
import {
  ANKLE_HEIGHT,
  drawCharacter,
  PARTS_SRC,
  type Pose,
  WOOD_SRC,
} from "@/features/case-study/character";
import { type CarriedPlank, Walker } from "@/features/case-study/walker";

/** A section counts as reached once its top passes this share of the screen. */
const READING_LINE = 0.56;
/** Where the character sits on a screen that is narrower than the bridge. */
const CAMERA = 0.44;

/** The empty bridge is loose. Every plank makes it stiffer, so with all of
    them in place only this share of the movement is left. */
const STEADY = 0.22;
/** The bridge swings as a whole and also bends in the middle. */
const SWING = { stiffness: 11, damping: 1.1 };
const BEND = { stiffness: 30, damping: 1.7 };
/** Their weight presses the deck down right where they stand. */
const WEIGHT = { stiffness: 130, damping: 11 };
const WEIGHT_DEPTH = 7;
const WEIGHT_REACH = 105;
/** How hard a step, a plank, the pointer, and a tap on the character push it. */
const STEP_PUSH = 9;
const PLANK_PUSH = 34;
const POINTER_PUSH = 0.16;
const TAP_PUSH = 115;
const SCROLL_PUSH = 0.05;
const MAX_SCROLL_PUSH = 12;

/** The canvases around the character, and where their feet stand on them. */
export const STAGE = { width: 270, height: 250, x: 135, y: 212 } as const;

interface Spring {
  value: number;
  speed: number;
}

/** From 0 in a lull to 1 in a gust, never quite the same twice. */
const getGust = (time: number) =>
  0.5 + 0.5 * Math.sin(time * 0.9 + Math.sin(time * 0.37) * 1.8);

function step(
  spring: Spring,
  { stiffness, damping }: { stiffness: number; damping: number },
  force: number,
  delta: number,
) {
  spring.speed +=
    (force - spring.value * stiffness - spring.speed * damping) * delta;
  spring.value += spring.speed * delta;
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}

/** Dark and small under a planted foot, faint under one that is in the air. */
function drawFootShadow(
  context: CanvasRenderingContext2D,
  foot: { x: number; y: number },
  ground: number,
) {
  const height = Math.max(0, ground - ANKLE_HEIGHT - foot.y);
  context.fillStyle = `rgb(24 22 20 / ${(0.42 / (1 + height * 0.35)).toFixed(3)})`;
  context.beginPath();
  context.ellipse(foot.x + 1, ground + 2.5, 14 + height * 0.3, 3.6, 0, 0, Math.PI * 2);
  context.fill();
}

/**
 * Walks the character over the bridge as the page is read. Every decision that
 * scrolls into view takes one plank off their shoulder and lays it in the bridge.
 * The wind rocks the bridge, and it gets steadier with every plank. Returns a
 * function that gives the bridge a push.
 */
export function useBridgeWalk(
  bandRef: RefObject<HTMLElement | null>,
  bridge: BridgeShape,
) {
  const pushRef = useRef<(amount: number) => void>(() => {});

  useEffect(() => {
    const band = bandRef.current;
    const page = band?.closest<HTMLElement>("[data-bridge-page]");
    const world = band?.querySelector<HTMLElement>("[data-world]");
    const body = band?.querySelector<HTMLElement>("[data-body]");
    const stages = band
      ? [...band.querySelectorAll<HTMLCanvasElement>("[data-stage]")]
      : [];
    const [back, front] = stages.map((stage) => stage.getContext("2d"));
    if (!band || !page || !world || !body || !back || !front) return;

    const planks = [...band.querySelectorAll<HTMLElement>("[data-plank]")];
    const rails = [...band.querySelectorAll<SVGPathElement>("[data-rail]")];
    const hangers = band.querySelector<SVGPathElement>("[data-hangers]");
    const leaves = [...band.querySelectorAll<HTMLElement>("[data-leaf]")].map(
      (element, index) => ({ element, x: index * 0.31, y: (index * 0.37) % 1 }),
    );
    const sections = [...page.querySelectorAll<HTMLElement>("[data-stop]")];
    const span = bridge.right - bridge.left;
    const sheet = loadImage(PARTS_SRC);
    const wood = loadImage(WOOD_SRC);
    const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");

    const swing: Spring = { value: 0, speed: 0 };
    const bend: Spring = { value: 0, speed: 0 };
    const twist: Spring = { value: 0, speed: 0 };
    const weight: Spring = { value: 0, speed: 0 };
    let looseness = 1;
    let carried: CarriedPlank | null = null;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let gust = 0;
    let lastScroll = window.scrollY;
    let scale = 1;
    let resolution = 1;
    let viewport = 0;
    let walkerX = bridge.stops[0].x;
    let isVisible = false;

    /** How far the wind and their weight have moved the bridge at this spot. */
    const getShift = (x: number) => {
      const share = (x - bridge.left) / span;
      if (share <= 0 || share >= 1) return { x: 0, y: 0 };
      const middle = Math.sin(share * Math.PI);
      const halves = Math.sin(share * Math.PI * 2);
      return {
        x: middle * swing.value,
        y:
          middle * bend.value +
          halves * twist.value +
          Math.min(1, middle * 1.6) *
            weight.value *
            Math.exp(-(((x - walkerX) / WEIGHT_REACH) ** 2)),
      };
    };

    /** The boards on the bridge, or the grass on either side of it. */
    const getGround = (x: number) =>
      x > bridge.left && x < bridge.right
        ? bridge.getDeck(x) + 2 + getShift(x).y
        : bridge.stops[0].y;

    const drawBridge = () => {
      planks.forEach((plank, index) => {
        const { x } = bridge.planks[index];
        const start = getShift(x);
        const end = getShift(x + PLANK.width);
        const angle = (Math.atan2(end.y - start.y, PLANK.width) * 180) / Math.PI;
        plank.style.transform = `translate(${((start.x + end.x) / 2).toFixed(2)}px, ${((start.y + end.y) / 2).toFixed(2)}px) rotate(${angle.toFixed(2)}deg)`;
      });
      const deck = getRopePath(bridge, -10, getShift);
      const rail = getRopePath(bridge, RAIL, getShift);
      for (const path of rails) {
        path.setAttribute("d", path.dataset.rail === "deck" ? deck : rail);
      }
      hangers?.setAttribute("d", getHangerPath(bridge, getShift));
    };

    /** Moves a plank that is still in their hands away from its place. */
    const drawCarried = () => {
      const current = walker.carried;
      if (carried && carried.index !== current?.index) {
        const plank = planks[carried.index];
        plank.removeAttribute("data-carried");
        plank.querySelector<HTMLElement>("[data-wood]")!.style.transform = "";
      }
      carried = current;
      if (!current) return;
      const plank = planks[current.index];
      const slot = bridge.planks[current.index];
      const start = getShift(slot.x);
      const end = getShift(slot.x + PLANK.width);
      const turn = Math.atan2(end.y - start.y, PLANK.width);
      const tilt = toRadians(slot.tilt);
      const rotate = (x: number, y: number, angle: number) => ({
        x: x * Math.cos(angle) + y * Math.sin(angle),
        y: y * Math.cos(angle) - x * Math.sin(angle),
      });
      const offset = rotate(
        current.x + getShift(current.x).x - slot.x - PLANK.width / 2,
        current.y - slot.y - PLANK.height / 2 + 4,
        tilt,
      );
      const local = rotate(
        offset.x - (start.x + end.x) / 2,
        offset.y - (start.y + end.y) / 2,
        turn,
      );
      const angle = toRadians(current.angle) - tilt - turn;
      plank.setAttribute("data-carried", "");
      plank.querySelector<HTMLElement>("[data-wood]")!.style.transform =
        `translate(${local.x.toFixed(2)}px, ${local.y.toFixed(2)}px) rotate(${angle.toFixed(4)}rad) scaleY(${current.flatness.toFixed(3)})`;
    };

    const drawWalker = (pose: Pose) => {
      const { x } = pose.hip;
      const stand = getGround(x);
      const left = x + getShift(x).x;
      body.style.transform = `translate3d(${left.toFixed(1)}px, ${stand.toFixed(1)}px, 0)`;
      for (const context of [back, front]) {
        const { canvas } = context;
        canvas.style.transform = `translate3d(${(left - STAGE.x).toFixed(2)}px, ${(stand - STAGE.y).toFixed(2)}px, 0)`;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.setTransform(
          resolution,
          0,
          0,
          resolution,
          (STAGE.x - x) * resolution,
          (STAGE.y - stand) * resolution,
        );
      }
      if (sheet.naturalWidth && wood.naturalWidth) {
        for (const foot of pose.feet) drawFootShadow(back, foot, getGround(foot.x));
        drawCharacter(back, front, sheet, wood, pose);
      }

      const width = bridge.width * scale;
      const camera =
        width <= viewport
          ? (viewport - width) / 2
          : Math.min(0, Math.max(viewport - width, viewport * CAMERA - x * scale));
      world.style.transform = `translate3d(${camera.toFixed(1)}px, 0, 0) scale(${scale})`;
    };

    /** Planks up to this one lie in the bridge, the rest is on their shoulder. */
    const setLaid = (count: number) => {
      planks.forEach((plank, index) => {
        plank.toggleAttribute("data-laid", index < count);
        if (index === count - 1) plank.setAttribute("aria-current", "step");
        else plank.removeAttribute("aria-current");
      });
      looseness = 1 - (1 - STEADY) * (count / planks.length);
    };

    /** Pushes the bridge down at this spot. */
    const push = (x: number, amount: number) => {
      const share = Math.min(1, Math.max(0, (x - bridge.left) / span));
      bend.speed += Math.sin(share * Math.PI) * amount * looseness;
      twist.speed += Math.sin(share * Math.PI * 2) * amount * 0.6 * looseness;
    };

    const walker = new Walker({
      bridge,
      getGround,
      getUnrest: () =>
        Math.min(
          1,
          Math.max(0, (Math.abs(swing.speed) + Math.abs(bend.speed) - 70) / 130),
        ),
      getDrift: () => swing.speed,
      onStep: (x, amount) => {
        push(x, STEP_PUSH * amount);
        if (x > bridge.left && x < bridge.right) weight.speed += 26 * amount;
      },
      onLaid: setLaid,
      onThud: (index) => push(bridge.planks[index].x + PLANK.width / 2, PLANK_PUSH),
    });

    /** Shows them at a stop without any movement. */
    const settle = (stop: number) => {
      walker.jumpTo(stop);
      const pose = walker.update(0);
      walkerX = pose.hip.x;
      drawCarried();
      drawWalker(pose);
    };

    const drawLeaves = (delta: number) => {
      const height = band.clientHeight;
      for (const [index, leaf] of leaves.entries()) {
        leaf.x += delta * (0.05 + gust * 0.24) * (0.8 + (index % 3) * 0.2);
        if (leaf.x > 1.05) {
          leaf.x = -0.05;
          leaf.y = (leaf.y + 0.43) % 1;
        }
        const y = (0.06 + leaf.y * 0.5) * height + Math.sin(time * 1.7 + index * 2) * 16;
        const turn = time * (70 + index * 16) + index * 80;
        leaf.element.style.transform = `translate3d(${(leaf.x * viewport).toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${turn.toFixed(0)}deg) rotateX(${(turn * 1.4).toFixed(0)}deg)`;
      }
    };

    const getTarget = () => {
      const line = window.innerHeight * READING_LINE;
      return sections.filter((item) => item.getBoundingClientRect().top < line)
        .length;
    };

    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 1 / 30);
      previous = now;
      time += delta;
      gust = getGust(time);

      const wind = Math.sin(time * 2.1) * 0.35 + gust * 1.3 - 0.55;
      step(swing, SWING, wind * 210 * looseness, delta);
      step(bend, BEND, Math.sin(time * 2.7) * 190 * (0.35 + gust) * looseness, delta);
      step(twist, BEND, Math.sin(time * 3.6 + 1) * 170 * gust * looseness, delta);
      const isOnBridge = walkerX > bridge.left && walkerX < bridge.right;
      step(
        weight,
        WEIGHT,
        isOnBridge ? WEIGHT_DEPTH * WEIGHT.stiffness * walker.heaviness : 0,
        delta,
      );

      walker.headFor(getTarget());
      const pose = walker.update(delta);
      walkerX = pose.hip.x;
      drawBridge();
      drawCarried();
      drawWalker(pose);
      drawLeaves(delta);
      frame = requestAnimationFrame(tick);
    };

    const updateLoop = () => {
      cancelAnimationFrame(frame);
      if (!isVisible || stillness.matches) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      const moved = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (stillness.matches) {
        const target = getTarget();
        if (target !== walker.stop) settle(target);
        return;
      }
      const amount = Math.min(MAX_SCROLL_PUSH, Math.abs(moved) * SCROLL_PUSH);
      swing.speed -= Math.sign(moved) * amount * looseness;
    };

    /** Brushing over the planks presses them down and drags the bridge along. */
    const handlePointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { left } = world.getBoundingClientRect();
      push((event.clientX - left) / scale, Math.abs(event.movementX) * POINTER_PUSH * 10);
      swing.speed += event.movementX * POINTER_PUSH * looseness;
    };

    pushRef.current = (amount) => {
      push(walkerX, amount * 0.5);
      swing.speed += amount * (0.3 + looseness * 0.7);
    };

    const measure = () => {
      viewport = band.clientWidth;
      const size = getComputedStyle(band).getPropertyValue("--bridge-height");
      scale = parseFloat(size) / BRIDGE_HEIGHT || 1;
      resolution = scale * Math.min(window.devicePixelRatio, 3);
      for (const stage of stages) {
        stage.width = Math.ceil(STAGE.width * resolution);
        stage.height = Math.ceil(STAGE.height * resolution);
      }
      drawWalker(walker.update(0));
    };

    measure();
    settle(getTarget());
    const redraw = () => drawWalker(walker.update(0));
    sheet.addEventListener("load", redraw);
    wood.addEventListener("load", redraw);
    band.dataset.ready = "true";

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(band);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updateLoop();
    });
    visibilityObserver.observe(band);

    const controller = new AbortController();
    const { signal } = controller;
    stillness.addEventListener("change", updateLoop, { signal });
    window.addEventListener("scroll", handleScroll, { passive: true, signal });
    for (const plank of planks) {
      plank.addEventListener("pointermove", handlePointer, { signal });
    }

    return () => {
      sheet.removeEventListener("load", redraw);
      wood.removeEventListener("load", redraw);
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      controller.abort();
      pushRef.current = () => {};
    };
  }, [bandRef, bridge]);

  return useCallback(() => pushRef.current(TAP_PUSH), []);
}
