/** On the sheet: left, top, width, height, then the origin inside it. */
const SPRITES = {
  legs: [1, 1, 100, 96, 46, 10],
  body: [103, 1, 124, 62, 50, 54],
  reel: [229, 1, 60, 60, 30, 30],
  reelSmall: [1, 99, 42, 42, 21, 21],
  shadowWing: [45, 99, 116, 132, 10, 72],
  shadowBody: [163, 99, 72, 96, 36, 56],
  mothWing: [237, 99, 24, 30, 2, 17],
  ground: [1, 233, 210, 52, 60, 34],
  grass: [1, 287, 210, 52, 60, 34],
} as const;

/** The sheet is painted at three times the size of its units. */
const SHEET_SCALE = 3;

export const SHEET_SRC = "/images/playground/projector.webp";

export interface Placement {
  x?: number;
  y?: number;
  angle?: number;
  scaleX?: number;
  scaleY?: number;
}

export function drawSprite(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  name: keyof typeof SPRITES,
  { x = 0, y = 0, angle = 0, scaleX = 1, scaleY = 1 }: Placement = {},
) {
  const [left, top, width, height, originX, originY] = SPRITES[name];
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(scaleX, scaleY);
  context.drawImage(
    sheet,
    left * SHEET_SCALE,
    top * SHEET_SCALE,
    width * SHEET_SCALE,
    height * SHEET_SCALE,
    -originX,
    -originY,
    width,
    height,
  );
  context.restore();
}
