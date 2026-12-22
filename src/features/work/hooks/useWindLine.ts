import { type RefObject, useEffect, useRef } from "react";

/** Seconds. A gust slides the line by one sheet, then it is calm to read. */
const GUST = 2.6;
const CALM = 4.6;
const FIRST_CALM = 2.6;
/** After someone moved the line themselves. */
const CALM_AFTER_TOUCH = 8;
/** The sheets swing before they start to slide. */
const SLIDE_START = 0.45;
/** A sheet and the gap next to it, compared to the sheet. */
const STEP = 1 / 0.9;
const DRAG_THRESHOLD = 6;
const MAX_LEAN = 17;

const LEAF_COLORS = {
  day: ["#fff4f0", "#f7c9c4", "#9cc25a", "#fffdf2"],
  night: ["#9db7e8", "#c9d6f5"],
};

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const modulo = (value: number, size: number) => ((value % size) + size) % size;

interface WindLineOptions {
  rootRef: RefObject<HTMLDivElement | null>;
  count: number;
  /** The sheet in the middle at the start, on phones and from md up. */
  start: { phone: number; wide: number };
  stopped: boolean;
  /** Called with the sheets that are in full view. */
  onView: (indexes: readonly number[]) => void;
}

interface WindLineControls {
  show: (index: number) => void;
  setStopped: (stopped: boolean) => void;
}

/**
 * Moves the sheets along the rope. Positions are written straight to the DOM,
 * since they change on every frame.
 */
function startWindLine(
  root: HTMLDivElement,
  { count, start, onView }: WindLineOptions,
  initiallyStopped: boolean,
): WindLineControls & { destroy: () => void } {
  const items = [...root.querySelectorAll<HTMLElement>("[data-wind-item]")];
  const sheets = items.map((item) => item.querySelector<HTMLElement>(".line-shot"));
  const rope = root.querySelector<SVGSVGElement>("[data-wind-rope]");
  const strokes = rope ? [...rope.querySelectorAll("path")] : [];
  const canvas = root.querySelector("canvas");
  const context = canvas?.getContext("2d") ?? null;

  let width = 0;
  let height = 0;
  let step = 0;
  let slot = 0;
  let sag = 0;
  let isPhone = false;

  let time = 0;
  /** Which sheet is in the middle. Goes on past the last one. */
  let offset = 0;
  /** Below zero it is calm, above zero is the time into a gust. */
  let clock = -FIRST_CALM;
  let gustFrom = 0;
  let gustTo = 0;
  let target: number | null = null;
  let speed = 0;

  let stopped = initiallyStopped;
  let hovered = false;
  let focused = false;
  let drag: { id: number; startX: number; lastX: number; moved: boolean } | null = null;
  let suppressClick = false;

  const lean = items.map(() => 0);
  const leanSpeed = items.map(() => 0);
  let leaves: { x: number; y: number; turn: number; pace: number; size: number }[] = [];
  let canvasIsClear = true;
  let view = "";

  function measure() {
    width = root.clientWidth;
    height = root.clientHeight;
    slot = items[0]?.offsetWidth ?? 0;
    step = slot * STEP;
    sag = rope?.clientHeight ?? 0;
    isPhone = window.innerWidth < 768;
    leaves = Array.from({ length: isPhone ? 9 : 20 }, (_, index) => ({
      x: (index * 0.618) % 1,
      y: (index * 0.377 + 0.1) % 1,
      turn: index * 1.7,
      pace: 0.7 + ((index * 0.29) % 0.7),
      size: 3.4 + (index % 4),
    }));
    if (canvas && context) {
      const ratio = Math.min(2, window.devicePixelRatio);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.scale(ratio, ratio);
    }
  }

  const isHeld = () => stopped || hovered || focused || drag !== null;

  /** The gust reaches the right side first. */
  function getWind(delay: number) {
    const share = (clock - delay) / GUST;
    if (share <= 0 || share >= 0.87) return 0;
    return Math.sin(Math.PI * share * 1.15) ** 1.5;
  }

  function advance(delta: number) {
    const before = offset;
    if (target !== null) {
      offset += (target - offset) * (1 - Math.exp(-delta * 5));
      if (Math.abs(target - offset) < 0.002) {
        offset = target;
        target = null;
      }
    } else if (isHeld()) {
      // What someone points at stays where it is. The gust blows itself out.
      if (clock > 0) clock = -CALM;
    } else {
      const wasCalm = clock <= 0;
      clock += delta;
      if (wasCalm && clock > 0) {
        gustFrom = offset;
        gustTo = Math.floor(offset + 0.02) + 1;
      }
      if (clock > 0) {
        const share = clamp((clock - SLIDE_START) / (GUST - SLIDE_START - 0.1));
        offset = gustFrom + (gustTo - gustFrom) * ease(share);
      }
      if (clock > GUST) clock = -CALM;
    }
    if (drag === null) speed = (offset - before) / delta;
  }

  function drawWind(delta: number, gust: number) {
    if (!context) return;
    if (gust < 0.01 && canvasIsClear) return;
    context.clearRect(0, 0, width, height);
    canvasIsClear = gust < 0.01;
    if (canvasIsClear) return;

    const isNight = document.documentElement.dataset.daypart === "night";
    const colors = isNight ? LEAF_COLORS.night : LEAF_COLORS.day;
    leaves.forEach((leaf, index) => {
      leaf.x -= delta * (0.02 + gust * 0.75) * leaf.pace;
      if (leaf.x < -0.05) leaf.x += 1.1;
      leaf.turn += delta * (1 + gust * 7);
      const { size, turn } = leaf;
      context.save();
      context.globalAlpha = clamp(gust * 1.6) * 0.95;
      context.translate(
        leaf.x * width,
        leaf.y * height + Math.sin(time * 2.4 + index) * 16,
      );
      context.rotate(turn);
      context.scale(1, 0.45 + 0.4 * Math.sin(turn * 1.3));
      context.fillStyle = colors[index % colors.length];
      context.beginPath();
      context.moveTo(-size * 1.5, 0);
      context.quadraticCurveTo(0, -size * 1.2, size * 1.5, 0);
      context.quadraticCurveTo(0, size * 1.2, -size * 1.5, 0);
      context.fill();
      context.restore();
    });

    context.lineCap = "round";
    context.lineWidth = 2;
    const streaks = isPhone ? [0.1, 0.62] : [0.1, 0.62, 0.34, 0.84];
    streaks.forEach((top, index) => {
      const share = (clock - 0.1 - index * 0.28) / 1.5;
      if (share <= 0 || share >= 1) return;
      const left = width * (1.15 - share * 1.5);
      const length = width * 0.24;
      const fade = context.createLinearGradient(left, 0, left + length, 0);
      fade.addColorStop(0, "rgb(255 255 255 / 0)");
      fade.addColorStop(
        0.4,
        `rgb(255 255 255 / ${(0.6 * Math.sin(Math.PI * share)).toFixed(3)})`,
      );
      fade.addColorStop(1, "rgb(255 255 255 / 0)");
      context.strokeStyle = fade;
      context.beginPath();
      for (let point = 0; point <= 20; point++) {
        context.lineTo(
          left + (length * point) / 20,
          top * height + Math.sin(point * 0.32 + index * 2) * 9,
        );
      }
      context.stroke();
    });
  }

  function render(delta: number) {
    const gust = getWind(0.2);
    const bounce = 1 + 0.1 * gust * Math.sin(time * 7);
    const ropeY = (x: number) => 4 * sag * bounce * (x / width) * (1 - x / width);

    const path = Array.from({ length: 25 }, (_, index) => {
      const share = (index / 24) * 1.04 - 0.02;
      const ripple = gust * 1.6 * Math.sin(index * 0.9 - time * 11);
      const y = ropeY(share * width) + ripple;
      return `${index ? "L" : "M"}${(share * 100).toFixed(2)} ${((y / sag) * 100).toFixed(2)}`;
    }).join(" ");
    for (const stroke of strokes) stroke.setAttribute("d", path);

    const inView: number[] = [];
    items.forEach((item, index) => {
      let place = modulo(index - offset, count);
      if (place > count / 2) place -= count;
      const x = width / 2 + place * step;
      const onRope = clamp(x, 0, width);
      if (Math.abs(place) * step <= width / 2 - slot * 0.3) inView.push(index);

      const gusty = getWind(0.45 * (1 - onRope / width));
      const pull =
        -13 * gusty * (1 + 0.22 * Math.sin(time * 9 + index * 2)) +
        (stopped ? 0 : 0.7 * Math.sin(time * 1.3 + index * 1.9)) +
        (gusty === 0 ? speed * 6 : 0);
      const stiffness = 42 + (index % 3) * 6;
      leanSpeed[index] +=
        ((pull - lean[index]) * stiffness - leanSpeed[index] * 4.6) * delta;
      lean[index] = clamp(lean[index] + leanSpeed[index] * delta, -MAX_LEAN, MAX_LEAN);

      item.style.transform = `translate3d(${(x - slot / 2).toFixed(2)}px, ${ropeY(onRope).toFixed(2)}px, 0)`;
      const sheet = sheets[index];
      if (!sheet) return;
      const slope = Math.atan((4 * sag * (1 - (2 * onRope) / width)) / width);
      sheet.style.rotate = `${slope.toFixed(4)}rad`;
      // The pegs hold the top, so the wind only pushes the lower edge.
      sheet.style.transform = `skewX(${lean[index].toFixed(2)}deg) scaleY(${(1 - Math.abs(lean[index]) * 0.0045).toFixed(4)})`;
    });

    const nextView = inView.join();
    if (nextView !== view) {
      view = nextView;
      onView(inView);
    }
    drawWind(delta, gust);
  }

  let frame = 0;
  let previous = 0;
  function loop(now: number) {
    // Small steps keep the swing stable when frames are slow.
    const elapsed = clamp((now - previous) / 1000, 0.001, 0.1);
    previous = now;
    const parts = Math.ceil(elapsed / 0.02);
    for (let part = 0; part < parts; part++) {
      time += elapsed / parts;
      advance(elapsed / parts);
      if (part < parts - 1) continue;
      render(Math.min(elapsed, 0.03));
    }
    if (drag !== null) speed *= 0.8;
    frame = requestAnimationFrame(loop);
  }

  function goTo(place: number) {
    target = place;
    clock = -CALM_AFTER_TOUCH;
  }

  function show(index: number) {
    let distance = modulo(index - offset, count);
    if (distance > count / 2) distance -= count;
    goTo(offset + distance);
  }

  function handlePointerDown(event: PointerEvent) {
    suppressClick = false;
    if (!event.isPrimary || event.button !== 0) return;
    target = null;
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.startX) < DRAG_THRESHOLD) return;
      drag.moved = true;
      drag.lastX = event.clientX;
      root.setPointerCapture(event.pointerId);
      root.dataset.dragging = "true";
    }
    const moved = (drag.lastX - event.clientX) / step;
    drag.lastX = event.clientX;
    offset += moved;
    speed = speed * 0.6 + moved * 60 * 0.4;
  }

  function handlePointerEnd(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved } = drag;
    drag = null;
    delete root.dataset.dragging;
    if (moved) {
      suppressClick = event.type === "pointerup";
      goTo(Math.round(offset + clamp(speed * 0.2, -1, 1)));
    } else if (!Number.isInteger(offset)) {
      goTo(Math.round(offset));
    }
  }

  function handleClick(event: MouseEvent) {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function handlePointerOver(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    hovered =
      event.target instanceof Element &&
      event.target.closest("[data-wind-item]") !== null;
  }

  function handlePointerLeave() {
    hovered = false;
  }

  function handleFocusIn(event: FocusEvent) {
    const { target: element } = event;
    if (!(element instanceof HTMLElement) || !element.matches(":focus-visible")) return;
    focused = true;
    const index = items.findIndex((item) => item.contains(element));
    if (index !== -1) show(index);
  }

  function handleFocusOut() {
    focused = false;
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  root.addEventListener("pointerdown", handlePointerDown, { signal });
  root.addEventListener("pointermove", handlePointerMove, { signal });
  root.addEventListener("pointerup", handlePointerEnd, { signal });
  root.addEventListener("pointercancel", handlePointerEnd, { signal });
  root.addEventListener("pointerover", handlePointerOver, { signal });
  root.addEventListener("pointerleave", handlePointerLeave, { signal });
  root.addEventListener("click", handleClick, { signal, capture: true });
  root.addEventListener("focusin", handleFocusIn, { signal });
  root.addEventListener("focusout", handleFocusOut, { signal });
  // A press that ends outside before it became a drag.
  window.addEventListener("pointerup", handlePointerEnd, { signal });

  measure();
  offset = isPhone ? start.phone : start.wide;
  render(0.016);

  const resize = new ResizeObserver(() => {
    measure();
    render(0.001);
  });
  resize.observe(root);

  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (!entry.isIntersecting) return;
    previous = performance.now();
    frame = requestAnimationFrame(loop);
  });
  visibility.observe(root);

  return {
    show,
    setStopped: (next) => {
      stopped = next;
      // Never leave a sheet cut off halfway.
      if (next && target === null) target = Math.round(offset);
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      listeners.abort();
      resize.disconnect();
      visibility.disconnect();
      context?.clearRect(0, 0, width, height);
      delete root.dataset.dragging;
      for (const item of items) item.style.transform = "";
      for (const sheet of sheets) {
        if (!sheet) continue;
        sheet.style.rotate = "";
        sheet.style.transform = "";
      }
    },
  };
}

export function useWindLine(options: WindLineOptions) {
  const { rootRef, stopped } = options;
  const controls = useRef<WindLineControls | null>(null);
  const latest = useRef(options);

  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let line: ReturnType<typeof startWindLine> | null = null;

    const update = () => {
      line?.destroy();
      line = reduced.matches
        ? null
        : startWindLine(root, latest.current, latest.current.stopped);
      controls.current = line;
    };
    update();
    reduced.addEventListener("change", update);

    return () => {
      reduced.removeEventListener("change", update);
      line?.destroy();
      controls.current = null;
    };
  }, [rootRef]);

  useEffect(() => {
    controls.current?.setStopped(stopped);
  }, [stopped]);

  return controls;
}
