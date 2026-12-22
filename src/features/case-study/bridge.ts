/** The bridge in its own pixels, before the page scales it down. */
export const BRIDGE_HEIGHT = 300;
export const PLANK = { width: 140, height: 40 } as const;
/** The area to tap on the character. */
export const CHARACTER = { width: 84, height: 176 } as const;
/** How far the handrail runs above the planks. */
export const RAIL = 66;
export const POST = { width: 22, height: 118 } as const;

/** The near cliff ends here, and the far one starts this far from the end. */
const CLIFF = 250;
const DECK = 196;
const SAG = 40;
const GAP = 22;
const MIN_SPAN = 700;

/** The anchor a plank links to. */
export const getDecisionId = (index: number) => `decision-${index + 1}`;

export interface BridgeStop {
  x: number;
  y: number;
}

export interface BridgeShape {
  width: number;
  left: number;
  right: number;
  /** The left edge, top and slope of every plank. */
  planks: readonly { x: number; y: number; tilt: number }[];
  /** Where the character stands: the near bank, every plank, the far bank. */
  stops: readonly BridgeStop[];
  getDeck: (x: number) => number;
}

export function getBridge(count: number): BridgeShape {
  const span = Math.max(MIN_SPAN, count * (PLANK.width + GAP) + GAP);
  const gap = (span - count * PLANK.width) / (count + 1);
  const left = CLIFF;
  const right = CLIFF + span;
  const getDeck = (x: number) => {
    const share = (x - left) / span;
    return DECK + 4 * SAG * share * (1 - share);
  };
  const planks = Array.from({ length: count }, (_, index) => {
    const x = left + gap + index * (PLANK.width + gap);
    const rise = getDeck(x + PLANK.width) - getDeck(x);
    return {
      x,
      y: getDeck(x + PLANK.width / 2),
      tilt: (Math.atan2(rise, PLANK.width) * 180) / Math.PI,
    };
  });

  return {
    width: right + CLIFF,
    left,
    right,
    planks,
    stops: [
      { x: left - 118, y: DECK + 4 },
      ...planks.map(({ x, y }) => ({ x: x + PLANK.width / 2, y: y + 2 })),
      { x: right + 118, y: DECK + 4 },
    ],
    getDeck,
  };
}

type GetShift = (x: number) => { x: number; y: number };

const ROPE_POINTS = 20;
const HANGER_GAP = 48;
const noShift: GetShift = () => ({ x: 0, y: 0 });
const round = (value: number) => value.toFixed(1);

/** A rope along the deck, this far above it, tied to a post at both ends. */
export function getRopePath(
  { left, right, getDeck }: BridgeShape,
  lift: number,
  getShift = noShift,
) {
  const points = Array.from({ length: ROPE_POINTS + 1 }, (_, index) => {
    const x = left + ((right - left) * index) / ROPE_POINTS;
    const shift = getShift(x);
    return `${round(x + shift.x)} ${round(getDeck(x) - lift + shift.y)}`;
  });
  const end = round(getDeck(left) - lift);
  return `M${left - 24} ${end}L${points.join("L")}L${right + 24} ${end}`;
}

/** The short ropes between the handrail and the deck. */
export function getHangerPath(
  { left, right, getDeck }: BridgeShape,
  getShift = noShift,
) {
  const count = Math.round((right - left) / HANGER_GAP);
  return Array.from({ length: count + 1 }, (_, index) => {
    const x = left + ((right - left) * index) / count;
    const shift = getShift(x);
    const deck = getDeck(x) + shift.y;
    return `M${round(x + shift.x)} ${round(deck - RAIL)}V${round(deck + 8)}`;
  }).join("");
}
