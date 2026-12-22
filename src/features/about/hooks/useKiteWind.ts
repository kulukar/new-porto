import { type RefObject, useCallback, useEffect, useRef } from "react";

/** Where the bows sit along the tail, from 0 at the kite to 1 at the end. */
export const BOWS = [0.32, 0.64, 0.96] as const;

const TAIL_POINTS = 14;
/** The middle and the lower tip of the sail, as a share of its height. */
const SAIL_CENTER = 0.455;
const SAIL_TIP = 0.952;
/** How far a kite climbs along its string when it is pulled, in px. */
const CLIMB = 16;
const SPRING = { stiffness: 70, damping: 7 };
/** The tilt each kite rests at, in degrees. */
const TILTS = [-9, 8, 12, -12, 10];

interface Kite {
  sail: HTMLElement;
  strings: SVGPathElement[];
  tail: SVGPathElement;
  bows: SVGPathElement[];
  tilt: number;
  phase: number;
  /** Resting center in the scene, and the sail's size. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** 0 at rest, 1 when the visitor points at it. */
  target: number;
  climb: number;
  speed: number;
}

/** The position in the scene without transforms, which would add the sway. */
function getOffset(element: HTMLElement, scene: HTMLElement) {
  let x = 0;
  let y = 0;
  let current: HTMLElement | null = element;
  while (current && current !== scene) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

function findKites(scene: HTMLElement): Kite[] {
  return [...scene.querySelectorAll<HTMLElement>("[data-kite]")].map(
    (item, index) => {
      const line = `[data-line="${item.dataset.kite}"]`;
      return {
        sail: item.querySelector<HTMLElement>(".kite-sail")!,
        strings: [...scene.querySelectorAll<SVGPathElement>(`${line} [data-string]`)],
        tail: scene.querySelector<SVGPathElement>(`${line} [data-tail]`)!,
        bows: [...scene.querySelectorAll<SVGPathElement>(`${line} [data-bow]`)],
        tilt: TILTS[index % TILTS.length],
        phase: index * 1.9,
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        target: 0,
        climb: 0,
        speed: 0,
      };
    },
  );
}

function drawKite(kite: Kite, hand: { x: number; y: number }, time: number) {
  const { phase, width, height } = kite;
  const reach = Math.hypot(kite.x - hand.x, kite.y - hand.y) || 1;
  const pull = (kite.climb * CLIMB) / reach;
  const swayX = Math.sin(time * 0.62 + phase) * 5 + Math.sin(time * 1.13 + phase * 2) * 2.5;
  const swayY = Math.sin(time * 0.81 + phase * 1.7) * 5;
  const dx = swayX + (kite.x - hand.x) * pull;
  const dy = swayY + (kite.y - hand.y) * pull;
  const tilt = kite.tilt + Math.sin(time * 0.7 + phase) * 2.5 + kite.climb * 3;
  kite.sail.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg)`;

  const x = kite.x + dx;
  const y = kite.y + dy;
  const sag = Math.max(0, reach * 0.12 * (1 - kite.climb * 0.7));
  const string = `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + hand.x) / 2).toFixed(1)} ${((y + hand.y) / 2 + sag).toFixed(1)} ${hand.x.toFixed(1)} ${hand.y.toFixed(1)}`;
  for (const path of kite.strings) path.setAttribute("d", string);

  const angle = (tilt * Math.PI) / 180;
  const tip = (SAIL_TIP - SAIL_CENTER) * height;
  const tipX = x - Math.sin(angle) * tip;
  const tipY = y + Math.cos(angle) * tip;
  const length = width * 0.78;
  const point = (share: number) => {
    const wave = Math.sin(share * 5.5 - time * 1.9 + phase) - Math.sin(phase - time * 1.9);
    return {
      x: tipX + (wave * width * 0.11 - Math.sin(angle) * length * 0.5) * share,
      y: tipY + share * length,
    };
  };

  let tail = `M${tipX.toFixed(1)} ${tipY.toFixed(1)}`;
  for (let step = 1; step <= TAIL_POINTS; step++) {
    const next = point(step / TAIL_POINTS);
    tail += `L${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }
  kite.tail.setAttribute("d", tail);

  kite.bows.forEach((bow, index) => {
    const at = point(BOWS[index]);
    const before = point(BOWS[index] - 0.04);
    const turn = (-Math.atan2(at.x - before.x, at.y - before.y) * 180) / Math.PI;
    bow.setAttribute(
      "transform",
      `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${(width / 132).toFixed(3)})`,
    );
  });
}

/**
 * Flies the kites: they sway in the wind, their strings follow the hand, and
 * they climb when pointed at. Returns a function that tugs all of them once.
 */
export function useKiteWind(sceneRef: RefObject<HTMLElement | null>) {
  const kitesRef = useRef<Kite[]>([]);

  useEffect(() => {
    const scene = sceneRef.current;
    const handElement = scene?.querySelector<HTMLElement>("[data-hand]");
    if (!scene || !handElement) return;

    const kites = findKites(scene);
    kitesRef.current = kites;
    const hand = { x: 0, y: 0 };
    const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let time = 0;
    let isVisible = true;

    const draw = () => kites.forEach((kite) => drawKite(kite, hand, time));

    const measure = () => {
      const spool = getOffset(handElement, scene);
      // The spool is centered on its own top left corner.
      hand.x = spool.x;
      hand.y = spool.y;
      for (const kite of kites) {
        const { x, y } = getOffset(kite.sail, scene);
        kite.width = kite.sail.offsetWidth;
        kite.height = kite.sail.offsetHeight;
        kite.x = x + kite.width / 2;
        kite.y = y + kite.height * SAIL_CENTER;
      }
      draw();
      scene.dataset.flying = "true";
    };

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      time += delta;
      for (const kite of kites) {
        const force = (kite.target - kite.climb) * SPRING.stiffness - kite.speed * SPRING.damping;
        kite.speed += force * delta;
        kite.climb += kite.speed * delta;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const updateLoop = () => {
      cancelAnimationFrame(frame);
      if (!isVisible || stillness.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const handlePointer = (event: Event) => {
      const item = (event.target as Element).closest("[data-kite]");
      const isLeaving = event.type === "pointerleave" || event.type === "focusout";
      for (const kite of kites) {
        kite.target = !isLeaving && item?.contains(kite.sail) ? 1 : 0;
      }
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(scene);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updateLoop();
    });
    visibilityObserver.observe(scene);

    const controller = new AbortController();
    const { signal } = controller;
    stillness.addEventListener("change", updateLoop, { signal });
    for (const type of ["pointerover", "pointerleave", "focusin", "focusout"]) {
      scene.addEventListener(type, handlePointer, { signal });
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      controller.abort();
      kitesRef.current = [];
    };
  }, [sceneRef]);

  return useCallback(() => {
    kitesRef.current.forEach((kite, index) => {
      kite.speed = -14 - index * 1.5;
    });
  }, []);
}
