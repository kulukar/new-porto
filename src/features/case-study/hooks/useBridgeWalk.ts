import { type RefObject, useCallback, useEffect, useRef } from "react";
import {
  BRIDGE_HEIGHT,
  type BridgeShape,
  getHangerPath,
  getRopePath,
  PLANK,
  RAIL,
} from "@/features/case-study/bridge";

/** A section counts as reached once its top passes this share of the screen. */
const READING_LINE = 0.56;
const HOP_MS = 620;
/** Several hops in a row, after a long jump on the page. */
const FAST_HOP_MS = 300;
const HOP_HEIGHT = 46;
/** The part of a hop spent crouching before the feet leave the ground. */
const CROUCH = 0.2;
/** Where the character sits on a screen that is narrower than the bridge. */
const CAMERA = 0.44;

/** The empty bridge is loose. Every plank makes it stiffer, so with all of
    them in place only this share of the movement is left. */
const STEADY = 0.22;
/** The bridge swings as a whole and also bends in the middle. */
const SWING = { stiffness: 11, damping: 1.1 };
const BEND = { stiffness: 30, damping: 1.7 };
/** How hard a landing, the pointer, and a tap on the character push it. */
const LANDING_PUSH = 62;
const POINTER_PUSH = 0.16;
const TAP_PUSH = 150;
const SCROLL_PUSH = 0.05;
const MAX_SCROLL_PUSH = 12;

interface Hop {
  from: number;
  to: number;
  start: number;
  duration: number;
}

interface Spring {
  value: number;
  speed: number;
}

const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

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

function getPose(stop: number, last: number) {
  if (stop === 0) return "carry";
  if (stop === last) return "cheer";
  return stop === last - 1 ? "balance" : "strain";
}

/**
 * Walks the character over the bridge as the page is read. Every decision that
 * scrolls into view takes one plank off their back and lays it in the bridge.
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
    const walker = band?.querySelector<HTMLElement>("[data-walker]");
    const body = walker?.querySelector<HTMLElement>("[data-body]");
    if (!band || !page || !world || !walker || !body) return;

    const planks = [...band.querySelectorAll<HTMLElement>("[data-plank]")];
    const load = [...walker.querySelectorAll<HTMLElement>("[data-load]")];
    const rails = [...band.querySelectorAll<SVGPathElement>("[data-rail]")];
    const hangers = band.querySelector<SVGPathElement>("[data-hangers]");
    const leaves = [...band.querySelectorAll<HTMLElement>("[data-leaf]")].map(
      (element, index) => ({ element, x: index * 0.31, y: (index * 0.37) % 1 }),
    );
    const sections = [...page.querySelectorAll<HTMLElement>("[data-stop]")];
    const last = bridge.stops.length - 1;
    const span = bridge.right - bridge.left;
    const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");

    const swing: Spring = { value: 0, speed: 0 };
    const bend: Spring = { value: 0, speed: 0 };
    const twist: Spring = { value: 0, speed: 0 };
    let looseness = 1;
    let stop = 0;
    let hop: Hop | null = null;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let gust = 0;
    let lastScroll = window.scrollY;
    let scale = 1;
    let viewport = 0;
    let isVisible = false;

    /** How far the wind has moved the bridge at this spot. */
    const getShift = (x: number) => {
      const share = (x - bridge.left) / span;
      if (share <= 0 || share >= 1) return { x: 0, y: 0 };
      const middle = Math.sin(share * Math.PI);
      const halves = Math.sin(share * Math.PI * 2);
      return {
        x: middle * swing.value,
        y: middle * bend.value + halves * twist.value,
      };
    };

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

    const place = (x: number, y: number) => {
      const shift = getShift(x);
      walker.style.transform = `translate3d(${(x + shift.x).toFixed(1)}px, ${(y + shift.y).toFixed(1)}px, 0)`;
      const width = bridge.width * scale;
      const camera =
        width <= viewport
          ? (viewport - width) / 2
          : Math.min(0, Math.max(viewport - width, viewport * CAMERA - x * scale));
      world.style.transform = `translate3d(${camera.toFixed(1)}px, 0, 0) scale(${scale})`;
    };

    /** Planks up to this stop lie in the bridge, the rest is on their back. */
    const setLaid = (count: number) => {
      planks.forEach((plank, index) => {
        plank.toggleAttribute("data-laid", index < count);
        if (index === count - 1) plank.setAttribute("aria-current", "step");
        else plank.removeAttribute("aria-current");
      });
      load.forEach((item, index) => {
        item.hidden = index >= planks.length - count;
      });
      looseness = 1 - (1 - STEADY) * (count / planks.length);
    };

    const settle = (next: number) => {
      stop = next;
      setLaid(Math.min(next, planks.length));
      walker.dataset.pose = getPose(next, last);
      place(bridge.stops[next].x, bridge.stops[next].y);
    };

    /** Pushes the bridge down at this spot. */
    const push = (x: number, amount: number) => {
      const share = Math.min(1, Math.max(0, (x - bridge.left) / span));
      bend.speed += Math.sin(share * Math.PI) * amount * looseness;
      twist.speed += Math.sin(share * Math.PI * 2) * amount * 0.6 * looseness;
    };

    /** Tosses the top plank from their shoulders into its place. */
    const layPlank = (index: number, duration: number) => {
      const from = bridge.stops[index];
      const slot = bridge.stops[index + 1];
      const dx = from.x - slot.x;
      const dy = from.y - slot.y;
      planks[index].querySelector("[data-wood]")?.animate(
        [
          {
            transform: `translate(${dx}px, ${dy - 124}px) rotate(-3deg)`,
            easing: "ease-out",
          },
          {
            transform: `translate(${dx * 0.4}px, ${dy - 158}px) rotate(9deg)`,
            offset: 0.42,
            easing: "ease-in",
          },
          { transform: "translateY(0)", offset: 0.86, easing: "ease-out" },
          { transform: "translateY(5px)", offset: 0.93 },
          { transform: "translateY(0)" },
        ],
        { duration: duration * 0.8 },
      );
    };

    const startHop = (target: number, now: number) => {
      const to = stop + Math.sign(target - stop);
      const isFar = Math.abs(target - stop) > 1;
      const duration = isFar ? FAST_HOP_MS : HOP_MS;
      hop = { from: stop, to, start: now, duration };
      if (to > stop && to <= planks.length) {
        setLaid(to);
        layPlank(to - 1, duration);
      }
      walker.dataset.pose = to < planks.length ? "strain" : "balance";
      walker.dataset.hopping = "true";
    };

    const land = ({ to, duration }: Hop) => {
      hop = null;
      delete walker.dataset.hopping;
      settle(to);
      push(bridge.stops[to].x, LANDING_PUSH);
      body.animate(
        [
          { transform: "scale(1.08, 0.88)" },
          { transform: "scale(0.97, 1.04)", offset: 0.5 },
          { transform: "scale(1, 1)" },
        ],
        { duration: Math.min(340, duration), easing: "ease-out" },
      );
    };

    const drawHop = (current: Hop, now: number) => {
      const t = Math.min(1, Math.max(0, (now - current.start) / current.duration));
      const from = bridge.stops[current.from];
      const to = bridge.stops[current.to];
      const air = Math.max(0, (t - CROUCH) / (1 - CROUCH));
      const share = easeInOut(air);
      const arc = HOP_HEIGHT * 4 * air * (1 - air);
      place(
        from.x + (to.x - from.x) * share,
        from.y + (to.y - from.y) * share - arc,
      );
      const crouch = air > 0 ? 0 : Math.sin((t / CROUCH) * Math.PI) * 0.1;
      const stretch = Math.sin(air * Math.PI) * 0.05;
      const lean =
        Math.sign(current.to - current.from) * Math.sin(air * Math.PI) * 7;
      body.style.transform = `rotate(${lean.toFixed(2)}deg) scale(${(1 + crouch - stretch).toFixed(3)}, ${(1 - crouch + stretch).toFixed(3)})`;
      if (t === 1) land(current);
    };

    /** On the bridge they lean against the way it swings. */
    const drawStanding = () => {
      const { x, y } = bridge.stops[stop];
      const isOnBridge = stop > 0 && stop < last;
      const lean = isOnBridge ? swing.value * -0.55 - swing.speed * 0.12 : 0;
      place(x, y);
      body.style.transform = `rotate(${Math.max(-9, Math.min(9, lean)).toFixed(2)}deg)`;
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
      drawBridge();
      drawLeaves(delta);

      if (!hop) {
        const target = getTarget();
        if (target !== stop) startHop(target, now);
      }
      if (hop) drawHop(hop, now);
      else drawStanding();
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
        if (target !== stop) settle(target);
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
      push(bridge.stops[stop].x, amount * 0.5);
      swing.speed += amount * (0.3 + looseness * 0.7);
    };

    const measure = () => {
      viewport = band.clientWidth;
      const size = getComputedStyle(band).getPropertyValue("--bridge-height");
      scale = parseFloat(size) / BRIDGE_HEIGHT || 1;
      if (!hop) place(bridge.stops[stop].x, bridge.stops[stop].y);
    };

    measure();
    settle(getTarget());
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
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      controller.abort();
      pushRef.current = () => {};
    };
  }, [bandRef, bridge]);

  return useCallback(() => pushRef.current(TAP_PUSH), []);
}
