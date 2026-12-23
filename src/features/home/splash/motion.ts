export const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));

export const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

export const smooth = (share: number) => {
  const value = clamp(share);
  return value * value * (3 - 2 * value);
};

/** Runs from 0 to 1 between two moments, evenly or with soft ends. */
export const progress = (time: number, start: number, end: number) =>
  clamp((time - start) / (end - start));
export const during = (time: number, start: number, end: number) =>
  smooth(progress(time, start, end));

export const easeOut = (share: number) => 1 - (1 - clamp(share)) ** 3;

/** Goes a little too far and comes back. */
export const overshoot = (share: number) => {
  const rest = clamp(share) - 1;
  return rest * rest * (2.7 * rest + 1.7) + 1;
};

/** Up and down again: 0, 1, 0. */
export const arc = (share: number) => Math.sin(clamp(share) * Math.PI);

/** The same numbers for every frame, so nothing flickers. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

export type Context = CanvasRenderingContext2D;

export function createLayer(width: number, height: number, ratio = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  const context = canvas.getContext("2d")!;
  context.scale(ratio, ratio);
  return { canvas, context };
}

/** Darkens a picture for the night and keeps its shape. */
export function tint(picture: HTMLImageElement, color: string) {
  const { naturalWidth: width, naturalHeight: height } = picture;
  const { canvas, context } = createLayer(width, height);
  context.drawImage(picture, 0, 0);
  context.globalCompositeOperation = "multiply";
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = "destination-in";
  context.drawImage(picture, 0, 0);
  return canvas;
}
