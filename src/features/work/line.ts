import type { ProjectShot } from "@/domain/portfolio";

/** A rope with sheets in columns. Lengths are in percent of its width. */
export interface Line {
  columns: number;
  sag: number;
}

export const PHONE_LINE: Line = { columns: 2, sag: 3 };
export const WIDE_LINE: Line = { columns: 3, sag: 2 };
export const GAP = 5;

/** The widest screen fills its column, the others get the same height. */
const WIDEST_RATIO = 1738 / 1013;

/** Where the pegs sit, as a share of the screen's width. */
export const PEGS: Record<ProjectShot["kind"], readonly number[]> = {
  window: [0.13, 0.87],
  phones: [0.162, 0.5, 0.838],
};

export const ropeY = (x: number, { sag }: Line) =>
  (4 * sag * x * (100 - x)) / 10_000;
export const ropeSlope = (x: number, { sag }: Line) =>
  (4 * sag * (100 - 2 * x)) / 10_000;

export function getColumn(index: number, { columns }: Line) {
  const column = index % columns;
  const width = (100 - GAP * (columns - 1)) / columns;
  return { column, width, left: column * (width + GAP) };
}

export const getShare = ({ width, height }: Pick<ProjectShot, "width" | "height">) =>
  Math.min(1, width / height / WIDEST_RATIO);

export type HungShot = Pick<ProjectShot, "width" | "height" | "kind">;

/** The drop and tilt that put both outer pegs on the rope. */
function hang(index: number, shot: HungShot, line: Line) {
  const { left, width } = getColumn(index, line);
  const pegs = PEGS[shot.kind];
  const pegX = (peg: number) =>
    left + width / 2 + (peg - 0.5) * width * getShare(shot);
  const x1 = pegX(pegs[0]);
  const x2 = pegX(pegs[pegs.length - 1]);
  const y1 = ropeY(x1, line);
  const y2 = ropeY(x2, line);
  const tilt = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return { drop: ((y1 + y2) / 2).toFixed(3), tilt: tilt.toFixed(3) };
}

/** Read by .line-item, on phones and from md up. */
export function getHangStyle(index: number, shot: HungShot) {
  const phone = hang(index, shot, PHONE_LINE);
  const wide = hang(index, shot, WIDE_LINE);
  return {
    "--drop-2": phone.drop,
    "--tilt-2": phone.tilt,
    "--drop-3": wide.drop,
    "--tilt-3": wide.tilt,
    "--share": `${(getShare(shot) * 100).toFixed(2)}%`,
  };
}

/** Where something stands in front of a sheet, as shares of the sheet's width. */
export interface Spot {
  left: number;
  top: number;
  width: number;
}

/**
 * How high the rope is at a point of that spot, measured from the spot's top.
 * Both the point and the answer are shares of the spot's width.
 */
export function getRopeAbove(
  index: number,
  shot: HungShot,
  line: Line,
  spot: Spot,
  x: number,
) {
  const { left, width } = getColumn(index, line);
  const sheet = width * getShare(shot);
  const sheetLeft = left + (width - sheet) / 2;
  const rope = ropeY(sheetLeft + (spot.left + x * spot.width) * sheet, line);
  const { drop } = hang(index, shot, line);
  return ((rope - Number(drop)) / sheet - spot.top) / spot.width;
}
