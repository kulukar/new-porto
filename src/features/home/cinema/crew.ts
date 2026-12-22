import {
  ANKLE_HEIGHT,
  drawCharacter,
  type Face,
  type Point,
} from "@/features/character/rig";
import type { MothShadow } from "@/features/home/cinema/cloth";
import {
  BODY_SCALE,
  type Box,
  type CinemaLayout,
  getLens,
  HIP_Y,
  turnAround,
} from "@/features/home/cinema/layout";
import { drawSprite } from "@/features/home/cinema/sprites";

/** Seconds. The picture goes when the hands reach the reel and comes back once
    the reel sits on its arm again. */
const RELOAD = { length: 1.5, dark: 0.18, light: 1.08 };
const FORWARD = { length: 0.5, dark: 0, light: 0.2 };
const SMILE_SECONDS = 1.9;
const MOTH = { arrive: 0.8, shoo: 2.4, leave: 3.7, length: 5.4 };

const CRANK_RADIUS = 6;
const CRANK_SPEED = 3.6;
/** Room for the character in every stance and the projector, in crew units. */
const AREA: Box = { x: -100, y: -240, width: 260, height: 270 };
const DUST_COUNT = { wide: 80, tall: 40 } as const;

type Act =
  | { kind: "reload" | "forward"; time: number }
  | { kind: "moth"; time: number };

interface Stance {
  lean: number;
  head: number;
  crouch: number;
  near: Point;
  far: Point;
}

export interface CrewArt {
  parts: CanvasImageSource;
  sheet: CanvasImageSource;
}

const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;
const mixPoint = (from: Point, to: Point, share: number): Point => ({
  x: mix(from.x, to.x, share),
  y: mix(from.y, to.y, share),
});
/** Runs smoothly from 0 to 1 between two moments. */
const during = (time: number, start: number, end: number) => {
  const share = clamp((time - start) / (end - start));
  return share * share * (3 - 2 * share);
};

/** The character at the projector, the light, and the moth. */
export class Crew {
  readonly layout: CinemaLayout;
  /** The part of the scene that the crew's canvas covers. */
  readonly box: Box;
  private readonly lens: Point;
  private readonly dust: { along: number; across: number; size: number }[];
  private time = 0;
  private act: Act | null = null;
  private smile = 0;
  private crankAngle = 2.4;
  private crankSpeed = CRANK_SPEED;
  private reelAngle = 0;
  private stance: Stance;

  constructor(layout: CinemaLayout) {
    this.layout = layout;
    this.lens = getLens(layout);
    const { x, y, scale } = layout.crew;
    this.box = {
      x: x + AREA.x * scale,
      y: y + AREA.y * scale,
      width: AREA.width * scale,
      height: AREA.height * scale,
    };
    this.dust = Array.from({ length: DUST_COUNT[layout.name] }, (_, index) => ({
      along: (index * 0.618) % 1,
      across: (index * 0.377 + 0.13) % 1,
      size: 0.5 + ((index * 0.731) % 1) * 1.1,
    }));
    this.stance = this.getStance();
  }

  /** Someone picked another concept, so they load its reel. */
  reload() {
    this.act = { kind: "reload", time: 0 };
  }

  /** Same reel, next screen: they crank it on. */
  forward() {
    this.act = { kind: "forward", time: 0 };
  }

  get hasMoth() {
    return this.act?.kind === "moth";
  }

  callMoth() {
    if (!this.act) this.act = { kind: "moth", time: 0 };
  }

  /** True while the cloth should be empty, or still waits for its picture. */
  get isDark() {
    if (!this.act || this.act.kind === "moth") return false;
    const { dark, light } = this.act.kind === "reload" ? RELOAD : FORWARD;
    return this.act.time >= dark && this.act.time < light;
  }

  /** True once the next picture may show. */
  get isReady() {
    if (!this.act || this.act.kind === "moth") return true;
    const { light } = this.act.kind === "reload" ? RELOAD : FORWARD;
    return this.act.time >= light;
  }

  /** How bright the beam is, from 0 to 1. */
  get light() {
    const shimmer =
      0.95 + 0.03 * Math.sin(this.time * 23) + 0.02 * Math.sin(this.time * 37);
    if (this.act?.kind !== "reload") return shimmer;
    const { time } = this.act;
    const gone =
      during(time, RELOAD.dark - 0.1, RELOAD.dark + 0.1) *
      (1 - during(time, RELOAD.light - 0.12, RELOAD.light + 0.08));
    return shimmer * (1 - gone * 0.72);
  }

  update(delta: number) {
    this.time += delta;
    this.smile = Math.max(0, this.smile - delta);
    if (this.act) {
      this.act.time += delta;
      const { kind, time } = this.act;
      const { length } = { reload: RELOAD, forward: FORWARD, moth: MOTH }[kind];
      if (time >= length) {
        this.act = null;
        if (kind === "reload") this.smile = SMILE_SECONDS;
      }
    }

    const speed = this.isCranking()
      ? CRANK_SPEED * (this.act?.kind === "forward" ? 4.5 : 1)
      : 0;
    this.crankSpeed += (speed - this.crankSpeed) * (1 - Math.exp(-9 * delta));
    this.crankAngle += this.crankSpeed * delta;
    this.reelAngle += this.crankSpeed * delta * 0.45;

    const target = this.getStance();
    const body = 1 - Math.exp(-8 * delta);
    const hands = 1 - Math.exp(-17 * delta);
    this.stance = {
      lean: mix(this.stance.lean, target.lean, body),
      head: mix(this.stance.head, target.head, body),
      crouch: mix(this.stance.crouch, target.crouch, body),
      near: mixPoint(this.stance.near, target.near, hands),
      far: mixPoint(this.stance.far, target.far, hands),
    };
  }

  /** Goes to a still picture, for reduced motion. */
  settle(moth: boolean) {
    this.act = moth ? { kind: "moth", time: 1.5 } : null;
    this.smile = 0;
    this.stance = this.getStance();
  }

  private isCranking() {
    return !this.act || this.act.kind === "forward";
  }

  private getCrankHand(): Point {
    const { x, y } = this.layout.crank;
    return {
      x: x + Math.cos(this.crankAngle) * CRANK_RADIUS,
      y: y + Math.sin(this.crankAngle) * CRANK_RADIUS,
    };
  }

  /** Where they want to be right now. The body follows a little later. */
  private getStance(): Stance {
    const { layout, act } = this;
    const breath = Math.sin(this.time * 1.9);
    const rest = turnAround({ x: -4, y: -50 }, layout.tilt);
    const calm: Stance = {
      lean: 9 + Math.sin(this.crankAngle) * 1.3,
      head: 2 + breath * 1.2 - (this.smile > 0 ? 6 : 0),
      crouch: layout.name === "tall" ? 4 : 1,
      near: this.getCrankHand(),
      far: { x: layout.pivot.x + rest.x, y: layout.pivot.y + rest.y },
    };
    if (!act || act.kind === "forward") return calm;

    if (act.kind === "reload") {
      const reel = this.getReel();
      const holds = during(act.time, 0.18, 0.34) * (1 - during(act.time, 1.12, 1.3));
      return {
        lean: 13,
        head: 7,
        crouch: calm.crouch + 1,
        near: mixPoint(calm.near, { x: reel.x - 20, y: reel.y + 14 }, holds),
        far: { x: reel.x - 24, y: reel.y - 4 },
      };
    }

    const { time } = act;
    if (time < 0.5) return { ...calm, head: -5 };
    if (time < MOTH.shoo) {
      const shake = Math.sin(time * 15) * 1.2;
      return {
        lean: -8,
        head: -8 + shake * 0.4,
        crouch: 0,
        near: { x: 13 + shake, y: HIP_Y - 38 },
        far: { x: 40 + shake, y: HIP_Y - 74 },
      };
    }
    if (time < MOTH.leave) {
      return {
        lean: 8,
        head: -3,
        crouch: 0,
        near: { x: 14, y: HIP_Y - 34 },
        far: {
          x: 50 + Math.sin(time * 13) * 11,
          y: HIP_Y - 84 + Math.cos(time * 13) * 5,
        },
      };
    }
    return { ...calm, lean: 1, head: -6 + Math.sin(time * 9) * 1.6 };
  }

  private getFace(): Face {
    if (this.act?.kind === "moth") {
      const { time } = this.act;
      if (time < 0.55) return "calm";
      if (time < MOTH.shoo) return "gasp";
      return time < MOTH.leave ? "effort" : "smile";
    }
    if (this.act?.kind === "reload") return "effort";
    return this.smile > 0 ? "smile" : "calm";
  }

  /** The upper reel: on its arm, or in their hands while they turn it over. */
  private getReel(): Point & { flip: number } {
    const { reel } = this.layout;
    if (this.act?.kind !== "reload") return { ...reel, flip: 1 };
    const { time } = this.act;
    const off = during(time, 0.22, 0.48) * (1 - during(time, 0.8, 1.05));
    const flip = Math.cos(during(time, 0.42, 0.86) * Math.PI);
    return {
      ...mixPoint(reel, { x: 52, y: HIP_Y - 58 }, off),
      /** Never thinner than its edge. */
      flip: Math.max(0.12, Math.abs(flip)),
    };
  }

  /** A spot in the light, from the lens to the cloth and between its edges. */
  private getSpot(along: number, across: number): Point {
    return mixPoint(this.lens, mixPoint(...this.layout.lit, across), along);
  }

  /** Its shadow on the cloth, or null when it is not in the light. */
  getMothShadow(): MothShadow | null {
    if (this.act?.kind !== "moth") return null;
    const { time } = this.act;
    const opacity =
      during(time, MOTH.arrive - 0.15, MOTH.arrive + 0.1) *
      (1 - during(time, MOTH.leave - 0.1, MOTH.leave + 0.1));
    if (opacity === 0) return null;
    const { width, height } = this.layout;
    return {
      x: width * (0.54 + 0.17 * Math.sin(time * 1.7)),
      y: height * (0.5 + 0.13 * Math.sin(time * 2.6 + 1)),
      wings: this.getWings(),
      angle: -0.2 + 0.22 * Math.sin(time * 2.1),
      opacity: opacity * 0.76,
    };
  }

  private getWings() {
    return 0.3 + 0.7 * Math.abs(Math.sin((this.act?.time ?? 0) * 8.5));
  }

  private drawMoth(context: CanvasRenderingContext2D, sheet: CanvasImageSource) {
    if (this.act?.kind !== "moth") return;
    const { time } = this.act;
    const { layout, lens } = this;
    const across =
      layout.name === "wide"
        ? 0.5 + 0.13 * Math.sin(time * 2.6 + 1)
        : 0.54 + 0.17 * Math.sin(time * 1.7);
    /** In front of the screen the reel hides everything near the lens. */
    const along = layout.name === "wide" ? 0.42 : 0.66;
    const inLight = this.getSpot(along + 0.04 * Math.sin(time * 3), across);
    const size = layout.crew.scale;
    const flutter = Math.sin(time * 11) * 5 * size;
    const from = { x: lens.x - 190 * size, y: lens.y - 210 * size };
    const away = { x: lens.x - 60 * size, y: lens.y - 330 * size };
    const arrival = mixPoint(from, inLight, during(time, 0, MOTH.arrive));
    const spot = mixPoint(
      arrival,
      away,
      during(time, MOTH.leave - 0.1, MOTH.leave + 0.9),
    );
    context.save();
    context.globalAlpha =
      during(time, 0, 0.2) *
      (1 - during(time, MOTH.leave + 0.5, MOTH.leave + 0.9));
    context.translate(spot.x, spot.y + flutter);
    context.rotate(-0.3 + 0.3 * Math.sin(time * 2.1));
    context.scale(size * 1.3, size * 1.3);
    const wings = this.getWings();
    drawSprite(context, sheet, "mothWing", { scaleX: wings });
    drawSprite(context, sheet, "mothWing", { scaleX: -wings });
    context.fillStyle = "#3a2919";
    context.beginPath();
    context.ellipse(0, 0.5, 1.7, 6, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  private drawDust(context: CanvasRenderingContext2D) {
    const { detail } = this.layout;
    const { light, time } = this;
    for (const [index, { along, across, size }] of this.dust.entries()) {
      const share = (along + time * (0.012 + (index % 5) * 0.004)) % 1;
      const drift = 0.03 * Math.sin(time * 0.7 + index);
      const { x, y } = this.getSpot(0.06 + share * 0.9, clamp(across + drift));
      const twinkle = 0.45 + 0.35 * Math.sin(time * 1.6 + index * 2.4);
      const fade = Math.min(1, share * 8, (1 - share) * 6);
      context.fillStyle = `rgb(255 248 214 / ${(twinkle * fade * light).toFixed(3)})`;
      context.beginPath();
      context.arc(x, y, size * (0.4 + detail * 0.6), 0, Math.PI * 2);
      context.fill();
    }
  }

  private drawProjector(
    context: CanvasRenderingContext2D,
    sheet: CanvasImageSource,
  ) {
    const { pivot, tilt, reel, crank } = this.layout;
    const onBody = (x: number, y: number) => {
      const point = turnAround({ x, y }, tilt);
      return { x: pivot.x + point.x, y: pivot.y + point.y };
    };
    drawSprite(context, sheet, "legs", pivot);

    const shoulder = onBody(26, -40);
    const lower = onBody(46, 10);
    context.lineCap = "round";
    for (const [color, width] of [
      ["#241a14", 8],
      ["#5b6259", 5],
    ] as const) {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(shoulder.x, shoulder.y);
      context.lineTo(reel.x, reel.y);
      const start = onBody(30, -14);
      context.moveTo(start.x, start.y);
      context.lineTo(lower.x, lower.y);
      context.stroke();
    }

    const held = this.getReel();
    const isHeld = Math.hypot(held.x - reel.x, held.y - reel.y) > 1;
    const gate = onBody(42, -36);
    const outlet = onBody(42, -16);
    context.strokeStyle = "#33211a";
    context.lineWidth = 2.4;
    context.beginPath();
    if (!isHeld) {
      context.moveTo(held.x + 22, held.y + 6);
      context.quadraticCurveTo(held.x + 25, held.y + 34, gate.x, gate.y);
    }
    context.moveTo(outlet.x, outlet.y);
    context.quadraticCurveTo(outlet.x + 22, outlet.y + 6, lower.x + 15, lower.y - 5);
    context.stroke();

    if (!isHeld) this.drawReel(context, sheet, held);
    drawSprite(context, sheet, "reelSmall", {
      ...lower,
      angle: this.reelAngle * 1.5,
    });
    drawSprite(context, sheet, "body", { ...pivot, angle: tilt });
    if (isHeld) this.drawReel(context, sheet, held);

    const handle = this.getCrankHand();
    /** The far end of the arm, so the turning shows. */
    const axle = { x: crank.x + 13, y: crank.y + 7 };
    for (const [color, width] of [
      ["#241a14", 5],
      ["#a97f3d", 2.8],
    ] as const) {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(axle.x, axle.y);
      context.lineTo(handle.x + 5, handle.y);
      context.stroke();
    }
    context.fillStyle = "#c89a4b";
    context.beginPath();
    context.arc(axle.x, axle.y, 3.2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#7a4e28";
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(handle.x + 7, handle.y);
    context.lineTo(handle.x - 7, handle.y + 1);
    context.stroke();
  }

  private drawReel(
    context: CanvasRenderingContext2D,
    sheet: CanvasImageSource,
    { x, y, flip }: Point & { flip: number },
  ) {
    context.save();
    context.translate(x, y);
    context.scale(flip, 1);
    drawSprite(context, sheet, "reel", { angle: this.reelAngle });
    context.restore();
  }

  /** Night on the back, warm light on the side of the lens. */
  private lightBody(context: CanvasRenderingContext2D) {
    const { layout, lens } = this;
    const x = (lens.x - layout.crew.x) / layout.crew.scale;
    const y = (lens.y - layout.crew.y) / layout.crew.scale - 8;
    const area = [AREA.x, AREA.y, AREA.width, AREA.height] as const;
    context.globalCompositeOperation = "source-atop";
    context.fillStyle = "rgb(22 32 76 / 0.24)";
    context.fillRect(...area);
    const warm = context.createRadialGradient(x, y, 4, x, y, 150);
    warm.addColorStop(0, `rgb(255 216 130 / ${(0.55 * this.light).toFixed(3)})`);
    warm.addColorStop(1, "rgb(255 216 130 / 0)");
    context.fillStyle = warm;
    context.fillRect(...area);
    context.globalCompositeOperation = "source-over";
  }

  /** Draws what floats in the light: the dust and the moth. */
  drawAir(context: CanvasRenderingContext2D, sheet: CanvasImageSource) {
    const { x, y, width, height } = this.layout.airBox;
    context.clearRect(x, y, width, height);
    this.drawDust(context);
    this.drawMoth(context, sheet);
  }

  /**
   * Draws the character and the projector on `context`, whose origin is the
   * cloth's corner. The two layers have the same size and scale as it.
   */
  draw(
    context: CanvasRenderingContext2D,
    [back, front]: readonly [CanvasRenderingContext2D, CanvasRenderingContext2D],
    { parts, sheet }: CrewArt,
  ) {
    const { crew } = this.layout;
    const { stance, lens, light, box } = this;
    const toRig = ({ x, y }: Point) => ({ x: x / BODY_SCALE, y: y / BODY_SCALE });
    const toFeet = (x: number, angle: number) => ({
      x: x / BODY_SCALE,
      y: -ANKLE_HEIGHT,
      angle,
    });

    for (const layer of [back, front]) {
      layer.clearRect(box.x, box.y, box.width, box.height);
      layer.save();
      layer.translate(crew.x, crew.y);
      layer.scale(crew.scale, crew.scale);
      layer.save();
      layer.scale(BODY_SCALE, BODY_SCALE);
    }
    drawCharacter(back, front, parts, null, {
      hip: toRig({ x: 0, y: HIP_Y + stance.crouch }),
      facing: 1,
      turn: 1,
      lean: stance.lean,
      head: stance.head,
      breath: 0.5 + 0.5 * Math.sin(this.time * 1.9),
      face: this.getFace(),
      feet: [toFeet(-13, 0), toFeet(11, 0)],
      hands: [toRig(stance.near), toRig(stance.far)],
      load: { count: 0, angle: 0, lift: 0 },
    });
    for (const layer of [back, front]) {
      layer.restore();
      this.lightBody(layer);
      layer.restore();
    }

    context.clearRect(box.x, box.y, box.width, box.height);
    const placeLayer = (layer: CanvasRenderingContext2D) =>
      context.drawImage(layer.canvas, box.x, box.y, box.width, box.height);
    const onGround = (draw: () => void) => {
      context.save();
      context.translate(crew.x, crew.y);
      context.scale(crew.scale, crew.scale);
      draw();
      context.restore();
    };
    onGround(() => drawSprite(context, sheet, "ground"));
    placeLayer(back);
    onGround(() => this.drawProjector(context, sheet));
    placeLayer(front);
    onGround(() => drawSprite(context, sheet, "grass"));

    const reach = 44 * crew.scale;
    const glow = context.createRadialGradient(lens.x, lens.y, 0, lens.x, lens.y, reach);
    glow.addColorStop(0, `rgb(255 251 230 / ${light.toFixed(3)})`);
    glow.addColorStop(0.18, `rgb(255 234 176 / ${(light * 0.62).toFixed(3)})`);
    glow.addColorStop(1, "rgb(255 220 140 / 0)");
    context.fillStyle = glow;
    context.fillRect(lens.x - reach, lens.y - reach, reach * 2, reach * 2);
  }
}
