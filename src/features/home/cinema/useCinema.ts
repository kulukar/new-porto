import { type RefObject, useCallback, useEffect, useRef } from "react";
import { PARTS_SRC } from "@/features/character/rig";
import {
  drawCloth,
  drawClothArt,
  drawPicture,
} from "@/features/home/cinema/cloth";
import { Crew } from "@/features/home/cinema/crew";
import { type Box, TALL, WIDE } from "@/features/home/cinema/layout";
import { drawSprite, SHEET_SRC } from "@/features/home/cinema/sprites";

const FADE_SECONDS = 0.16;
const MAX_RESOLUTION = 2;
/** How long the moth stays when nothing may move. */
const STILL_MOTH_MS = 2600;

function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

const createContext = () => document.createElement("canvas").getContext("2d");

/** Fits a canvas to a part of the layout and puts its origin at the cloth. */
function fit(context: CanvasRenderingContext2D, box: Box, scale: number) {
  context.canvas.width = Math.round(box.width * scale);
  context.canvas.height = Math.round(box.height * scale);
  context.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale);
  context.imageSmoothingQuality = "high";
}

function place(canvas: HTMLCanvasElement, box: Box) {
  canvas.style.left = `calc(var(--u) * ${box.x})`;
  canvas.style.top = `calc(var(--u) * ${box.y})`;
  canvas.style.width = `calc(var(--u) * ${box.width})`;
  canvas.style.height = `calc(var(--u) * ${box.height})`;
}

/**
 * Runs the outdoor cinema: the cloth in the wind with the current picture on
 * it, and the character at the projector. `concept` and `screen` say what is
 * on. Returns a function that calls a moth into the light.
 */
export function useCinema(
  stageRef: RefObject<HTMLElement | null>,
  concept: string,
  screen: number,
) {
  const mothRef = useRef<() => void>(() => {});
  const changeRef = useRef<(isNewReel: boolean) => void>(() => {});
  const shownRef = useRef({ concept, screen });

  useEffect(() => {
    const shown = shownRef.current;
    if (shown.concept === concept && shown.screen === screen) return;
    shownRef.current = { concept, screen };
    changeRef.current(shown.concept !== concept);
  }, [concept, screen]);

  useEffect(() => {
    const stage = stageRef.current;
    const clothCanvas = stage?.querySelector<HTMLCanvasElement>("[data-cloth]");
    const crewCanvas = stage?.querySelector<HTMLCanvasElement>("[data-crew]");
    const beam = stage?.querySelector<HTMLElement>("[data-beam]");
    const cloth = clothCanvas?.getContext("2d");
    const front = crewCanvas?.getContext("2d");
    const still = createContext();
    const layers = [createContext(), createContext()] as const;
    const [bodyLayer, armLayer] = layers;
    if (!stage || !clothCanvas || !crewCanvas || !beam) return;
    if (!cloth || !front || !still || !bodyLayer || !armLayer) return;

    const isWide = window.matchMedia("(min-width: 1280px)");
    const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");
    const parts = loadOnce(PARTS_SRC);
    const sheet = loadOnce(SHEET_SRC);
    let crew = new Crew(isWide.matches ? WIDE : TALL);
    let clothBox: Box = { x: 0, y: 0, width: 0, height: 0 };
    let art: Awaited<ReturnType<typeof loadArt>> | null = null;
    let picture: HTMLImageElement | null = null;
    let pictureOpacity = 0;
    let isStale = true;
    let isVisible = false;
    let isGone = false;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let mothTimer = 0;

    function loadOnce(src: string) {
      let promise: Promise<HTMLImageElement> | null = null;
      return () => (promise ??= loadImage(src));
    }

    async function loadArt(name: "wide" | "tall") {
      const [partsImage, sheetImage, clothImage, foldsImage] =
        await Promise.all([
          parts(),
          sheet(),
          loadImage(`/images/playground/cloth-${name}.webp`),
          loadImage(`/images/playground/folds-${name}.webp`),
        ]);
      return {
        name,
        parts: partsImage,
        sheet: sheetImage,
        cloth: clothImage,
        folds: foldsImage,
      };
    }

    const getPicture = () => {
      const image = stage.querySelector<HTMLImageElement>('img[data-on="true"]');
      return image?.complete && image.naturalWidth > 0 ? image : null;
    };

    const paintStill = () => {
      if (!art) return;
      const { layout } = crew;
      still.clearRect(clothBox.x, clothBox.y, clothBox.width, clothBox.height);
      drawClothArt(still, layout, art.cloth);
      if (picture && pictureOpacity > 0) {
        drawPicture(still, layout, picture, pictureOpacity);
      }
      const moth = crew.getMothShadow();
      if (moth) {
        const { width, height, inset } = layout;
        still.save();
        still.beginPath();
        still.rect(inset, inset, width - inset * 2, height - inset * 2);
        still.clip();
        still.globalAlpha = moth.opacity;
        still.translate(moth.x, moth.y);
        still.rotate(moth.angle);
        const size = (height / 420) * 2;
        still.scale(size, size);
        drawSprite(still, art.sheet, "shadowWing", { scaleX: moth.wings });
        drawSprite(still, art.sheet, "shadowWing", { scaleX: -moth.wings });
        drawSprite(still, art.sheet, "shadowBody");
        still.restore();
      }
      drawClothArt(still, layout, art.folds);
    };

    const paint = () => {
      if (!art) return;
      const hasMoth = crew.getMothShadow() !== null;
      if (isStale || hasMoth) paintStill();
      /** One more time after the moth has left. */
      isStale = hasMoth;
      cloth.clearRect(-100, -100, 1100, 800);
      drawCloth(cloth, crew.layout, still.canvas, time);
      crew.draw(front, [bodyLayer, armLayer], art);
      beam.style.opacity = crew.light.toFixed(3);
    };

    const fade = (delta: number) => {
      const next = crew.isReady ? getPicture() : null;
      if (next && next !== picture && pictureOpacity === 0) picture = next;
      const isCurrent = picture !== null && picture === next;
      const isShown = !crew.isDark && (isCurrent || !crew.isReady);
      const change = (isShown ? delta : -delta) / FADE_SECONDS;
      const opacity = Math.min(1, Math.max(0, pictureOpacity + change));
      if (opacity !== pictureOpacity) isStale = true;
      pictureOpacity = opacity;
    };

    const loop = (now: number) => {
      const delta = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      time += delta;
      crew.update(delta);
      fade(delta);
      paint();
      frame = requestAnimationFrame(loop);
    };

    /** Everything in its place, without the wind or the crank. */
    const paintOnce = () => {
      picture = getPicture();
      pictureOpacity = picture ? 1 : 0;
      isStale = true;
      paint();
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (!art || !isVisible) return;
      if (stillness.matches) {
        crew.settle(false);
        paintOnce();
        return;
      }
      previous = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const resize = async () => {
      const layout = isWide.matches ? WIDE : TALL;
      if (crew.layout !== layout) crew = new Crew(layout);
      if (art?.name !== layout.name) {
        const loaded = await loadArt(layout.name).catch(() => null);
        if (isGone || !loaded || crew.layout.name !== loaded.name) return;
        art = loaded;
      }
      const { width, height, detail, poles, bar, crewBox } = layout;
      const resolution = Math.min(window.devicePixelRatio, MAX_RESOLUTION);
      const scale = (stage.clientWidth / width) * resolution;
      const margin = 12 * detail;
      clothBox = {
        x: -margin,
        y: -margin,
        width: width + margin * 2,
        height: height + margin * 2,
      };
      const side = poles + 4;
      const clothArea: Box = {
        x: -side,
        y: -bar - 2,
        width: width + side * 2,
        height: height + bar + 2 + margin * 2,
      };
      fit(still, clothBox, scale);
      fit(cloth, clothArea, scale);
      place(clothCanvas, clothArea);
      fit(front, crewBox, scale);
      place(crewCanvas, crewBox);
      fit(bodyLayer, crewBox, scale);
      fit(armLayer, crewBox, scale);
      isStale = true;
      stage.dataset.live = "";
      if (!isVisible || stillness.matches) paintOnce();
      run();
    };

    changeRef.current = (isNewReel) => {
      if (stillness.matches) {
        paintOnce();
      } else if (isNewReel) {
        crew.reload();
      } else {
        crew.forward();
      }
    };
    mothRef.current = () => {
      if (!stillness.matches) {
        crew.callMoth();
        return;
      }
      crew.settle(true);
      paintOnce();
      window.clearTimeout(mothTimer);
      mothTimer = window.setTimeout(() => {
        crew.settle(false);
        paintOnce();
      }, STILL_MOTH_MS);
    };

    const handleLoad = () => {
      if (stillness.matches) paintOnce();
    };

    const sizeObserver = new ResizeObserver(() => void resize());
    /** Starts loading a little before it scrolls into view. */
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !art) sizeObserver.observe(stage);
        run();
      },
      { rootMargin: "300px 0px" },
    );
    visibilityObserver.observe(stage);
    stage.addEventListener("load", handleLoad, true);
    stillness.addEventListener("change", run);

    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(mothTimer);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      stage.removeEventListener("load", handleLoad, true);
      stillness.removeEventListener("change", run);
      delete stage.dataset.live;
      changeRef.current = () => {};
      mothRef.current = () => {};
    };
  }, [stageRef]);

  return useCallback(() => mothRef.current(), []);
}
