import type { Point } from "@/features/character/rig";
import {
  arc,
  clamp,
  type Context,
  createLayer,
  mix,
} from "@/features/home/splash/motion";

/** On the sheet: left, top, width, height. */
const SHEET = {
  ground: [0, 0, 700, 260],
  cliff: [700, 0, 200, 260],
  cloth: [0, 264, 900, 572],
  bar: [0, 838, 900, 26],
  pole: [937, 0, 22, 780],
  plank: [30, 878, 120, 30],
  post: [180, 868, 40, 40],
  design: [0, 912, 240, 160],
} as const;

/** Below its tips, the grass in the art is this deep before he stands on it. */
const GRASS_DEPTH = 46;
const GROUND_WIDTH = SHEET.ground[2];
const GROUND_HEIGHT = SHEET.ground[3];
const CLIFF_WIDTH = SHEET.cliff[2];
const ROPE = { day: "#c39a5c", night: "#7d6440", edge: "#4d3417" } as const;

export interface PlacesScene {
  width: number;
  height: number;
  ratio: number;
  /** Pixels for each unit of the character. */
  unit: number;
  groundY: number;
  isNarrow: boolean;
  isNight: boolean;
  /** The sheet, dark at night, and the way it looks in the light. */
  sheet: CanvasImageSource;
  litSheet: CanvasImageSource;
  meadow: HTMLImageElement;
}

/** The places of this site that he runs past, drawn from one sheet. */
export class Places {
  readonly bridgeWidth: number;
  private readonly scene: PlacesScene;
  private readonly artScale: number;
  private readonly backdrop: HTMLCanvasElement;
  private readonly ground: HTMLCanvasElement;
  private readonly designs: readonly HTMLCanvasElement[];
  private readonly shade: ReturnType<typeof createLayer>;

  constructor(scene: PlacesScene) {
    this.scene = scene;
    const { width, isNarrow } = scene;
    this.artScale = isNarrow ? 0.62 : 0.95;
    this.bridgeWidth = width * (isNarrow ? 0.62 : 0.5);
    this.backdrop = this.createBackdrop();
    this.ground = this.createGround();
    this.designs = this.createDesigns();
    /** Half the size is enough for a shadow. */
    this.shade = createLayer(width, scene.height, 0.5);
  }

  private drawFromSheet(
    context: Context,
    name: keyof typeof SHEET,
    x: number,
    y: number,
    width: number,
    height: number,
    sheet = this.scene.sheet,
  ) {
    const [left, top, partWidth, partHeight] = SHEET[name];
    context.drawImage(
      sheet,
      left,
      top,
      partWidth,
      partHeight,
      x,
      y,
      width,
      height,
    );
  }

  /** The meadow, wider than the screen so that it can drift. */
  private createBackdrop() {
    const { width, height, ratio, isNarrow, meadow } = this.scene;
    const shape = meadow.naturalHeight / meadow.naturalWidth;
    const wide = Math.max(
      width * (isNarrow ? 1.75 : 1.28),
      /** Always enough of the picture above and below the horizon. */
      (height * 1.35) / shape,
    );
    const horizon = height * (isNarrow ? 0.7 : 0.62);
    const { canvas, context } = createLayer(wide, height, ratio);
    const tall = wide * shape;
    const top = clamp(horizon - tall * 0.6, height - tall, 0);
    context.drawImage(meadow, 0, top, wide, tall);
    return canvas;
  }

  /** One stretch of ground and its mirror image, so it goes on without seams. */
  private createGround() {
    const width = GROUND_WIDTH * this.artScale;
    const height = GROUND_HEIGHT * this.artScale;
    const { canvas, context } = createLayer(
      width * 2,
      height,
      this.scene.ratio,
    );
    this.drawFromSheet(context, "ground", width, 0, width, height);
    context.translate(width, 0);
    context.scale(-1, 1);
    this.drawFromSheet(context, "ground", -0.5, 0, width + 0.5, height);
    return canvas;
  }

  /** The designs on the clothesline, each with its paper edge and shadow. */
  private createDesigns() {
    const { width, ratio, isNarrow } = this.scene;
    const count = isNarrow ? 3 : 4;
    const cardWidth = ((width * this.lineShare) / count) * 0.78;
    const cardHeight = cardWidth * 0.66;
    const margin = 24;
    const [left, top, artWidth, artHeight] = SHEET.design;
    return Array.from({ length: count }, (_, index) => {
      const { canvas, context } = createLayer(
        cardWidth + margin * 2,
        cardHeight + margin * 2,
        ratio,
      );
      context.translate(margin, margin);
      context.shadowColor = "rgb(30 40 60 / 0.3)";
      context.shadowBlur = 12 * ratio;
      context.shadowOffsetY = 6 * ratio;
      context.fillStyle = this.scene.isNight ? "#a5a9b8" : "#fff";
      context.fillRect(0, 0, cardWidth, cardHeight);
      context.shadowColor = "transparent";
      context.drawImage(
        this.scene.sheet,
        left + index * artWidth,
        top,
        artWidth,
        artHeight,
        5,
        5,
        cardWidth - 10,
        cardHeight - 10,
      );
      return canvas;
    });
  }

  private get lineShare() {
    return this.scene.isNarrow ? 0.98 : 0.92;
  }

  /** `share` is how much of the way he has run. */
  drawBackdrop(context: Context, share: number) {
    const wide = this.backdrop.width / this.scene.ratio;
    const spare = wide - this.scene.width;
    context.drawImage(
      this.backdrop,
      -spare * (1 - clamp(share)),
      0,
      wide,
      this.scene.height,
    );
  }

  private drawPole(context: Context, x: number, top: number) {
    const { unit, groundY } = this.scene;
    const width = 15 * unit;
    this.drawFromSheet(
      context,
      "pole",
      x - width / 2,
      top,
      width,
      groundY - top + 6,
    );
  }

  drawClothesline(context: Context, x: number, time: number) {
    const { width, height, unit, isNarrow, isNight, ratio } = this.scene;
    const length = width * this.lineShare;
    const left = x - length / 2;
    const right = x + length / 2;
    if (right < -80 || left > width + 80) return;

    const top = height * (isNarrow ? 0.4 : 0.2);
    const sag = isNarrow ? 22 : 44;
    const lineAt = (share: number) => top + arc(share) * sag;
    this.drawPole(context, left, top - 14 * unit);
    this.drawPole(context, right, top - 14 * unit);

    context.strokeStyle = "#5d4322";
    context.lineWidth = isNarrow ? 3 : 4;
    context.beginPath();
    for (let index = 0; index <= 20; index++) {
      context.lineTo(mix(left, right, index / 20), lineAt(index / 20));
    }
    context.stroke();

    this.designs.forEach((design, index) => {
      const share = (index + 0.5) / this.designs.length;
      const at: Point = { x: mix(left, right, share), y: lineAt(share) };
      const designWidth = design.width / ratio;
      const cardWidth = designWidth - 48;
      context.save();
      context.translate(at.x, at.y);
      context.rotate(0.1 * Math.sin(time * 7 + index * 1.7) + 0.05);
      context.transform(1, 0, 0.12 * Math.sin(time * 9 + index), 1, 0, 0);
      context.drawImage(
        design,
        -designWidth / 2,
        -24,
        designWidth,
        design.height / ratio,
      );
      context.restore();

      context.fillStyle = isNight ? "#8d6f43" : "#d9a55f";
      context.strokeStyle = "#6b4a22";
      context.lineWidth = 1.5;
      for (const side of [-0.32, 0.32]) {
        context.beginPath();
        context.roundRect(
          at.x + side * cardWidth - 4 * unit,
          at.y - 8 * unit,
          8 * unit,
          19 * unit,
          2,
        );
        context.fill();
        context.stroke();
      }
    });
  }

  /** `drawShade` draws whoever stands in the light, on a layer of its own. */
  drawCinema(
    context: Context,
    x: number,
    figureX: number,
    drawShade: (context: Context) => void,
  ) {
    const { width, height, unit, groundY, isNarrow, isNight } = this.scene;
    const clothWidth = width * (isNarrow ? 0.86 : 0.62);
    const clothHeight = Math.min(
      clothWidth * (isNarrow ? 0.95 : 0.62),
      groundY - (isNarrow ? 70 : 96) * unit - 24,
    );
    const top = groundY - clothHeight - (isNarrow ? 70 : 96) * unit;
    const left = x - clothWidth / 2;
    const right = x + clothWidth / 2;
    if (left > width + 80 || right < -80) return;

    const poleGap = 12 * unit;
    this.drawPole(context, left - poleGap, top - 14 * unit);
    this.drawPole(context, right + poleGap, top - 14 * unit);
    this.drawFromSheet(
      context,
      "bar",
      left - poleGap * 1.6,
      top - 18 * unit,
      clothWidth + poleGap * 3.2,
      16 * unit,
    );
    if (isNight) {
      /** The cloth is the only light around. */
      const glow = context.createRadialGradient(
        x,
        top + clothHeight / 2,
        clothHeight * 0.3,
        x,
        top + clothHeight / 2,
        clothWidth * 0.72,
      );
      glow.addColorStop(0, "rgb(255 236 180 / 0.45)");
      glow.addColorStop(1, "rgb(255 236 180 / 0)");
      context.fillStyle = glow;
      context.fillRect(
        x - clothWidth * 0.75,
        top - clothHeight * 0.4,
        clothWidth * 1.5,
        clothHeight * 1.8,
      );
    }
    this.drawFromSheet(
      context,
      "cloth",
      left,
      top,
      clothWidth,
      clothHeight,
      this.scene.litSheet,
    );

    const { canvas, context: shade } = this.shade;
    shade.clearRect(0, 0, width, height);
    drawShade(shade);
    shade.save();
    shade.globalCompositeOperation = "source-in";
    shade.fillStyle = "#3a2b22";
    shade.fillRect(0, 0, width, height);
    shade.restore();

    const zoom = 1.12;
    context.save();
    context.beginPath();
    context.rect(left + 8, top + 8, clothWidth - 16, clothHeight - 16);
    context.clip();
    context.globalAlpha = 0.5;
    context.translate(
      figureX - (isNarrow ? 70 : width * 0.15) + (x - width / 2) * 0.12,
      groundY - (isNarrow ? 34 : 20) * unit,
    );
    context.scale(zoom, zoom);
    context.translate(-figureX, -groundY);
    context.drawImage(canvas, 0, 0, width, height);
    context.restore();
  }

  /** How far the planks hang down under someone at this place. */
  getBridgeSag(share: number) {
    return arc(share) * (this.scene.isNarrow ? 18 : 34);
  }

  drawBridge(context: Context, x: number, figureX: number, speed: number) {
    const { width, unit, groundY, isNarrow, isNight } = this.scene;
    const left = x - this.bridgeWidth / 2 - 20 * this.artScale;
    const right = x + this.bridgeWidth / 2 + 20 * this.artScale;
    if (left > width + 40 || right < -40) return;

    const pointAt = (share: number): Point => {
      const across = mix(left, right, share);
      const weight = Math.max(0, 1 - Math.abs(across - figureX) / (70 * unit));
      return {
        x: across,
        y: groundY + 2 + this.getBridgeSag(share) + weight * 9 * unit,
      };
    };
    const drawRope = (lift: number, thickness: number) => {
      for (const [color, extra] of [
        [ROPE.edge, 2],
        [isNight ? ROPE.night : ROPE.day, 0],
      ] as const) {
        context.strokeStyle = color;
        context.lineWidth = thickness + extra;
        context.beginPath();
        for (let index = 0; index <= 24; index++) {
          const point = pointAt(index / 24);
          context.lineTo(point.x, point.y - lift);
        }
        context.stroke();
      }
    };

    const count = isNarrow ? 9 : 13;
    const railing = 42 * unit;
    context.save();
    drawRope(railing, 2.5);
    context.strokeStyle = "#5d4322";
    context.lineWidth = 2;
    for (let index = 1; index < count; index++) {
      const point = pointAt(index / count);
      context.beginPath();
      context.moveTo(point.x, point.y);
      context.lineTo(point.x, point.y - railing);
      context.stroke();
    }

    const plankWidth = ((right - left) / count) * 0.86;
    context.strokeStyle = "#4d3015";
    for (let index = 0; index < count; index++) {
      const share = (index + 0.5) / count;
      const point = pointAt(share);
      /** Every third plank gives way once he is past it. */
      const past = (point.x - figureX) / speed - 0.05;
      const fallen = index % 3 === 1 ? Math.max(0, past) : 0;
      context.save();
      context.translate(point.x, point.y + fallen ** 2 * 1300 * unit);
      context.rotate(fallen * 5 + Math.cos(share * Math.PI) * 0.12);
      this.drawFromSheet(
        context,
        "plank",
        -plankWidth / 2,
        -4 * unit,
        plankWidth,
        9 * unit,
      );
      context.lineWidth = 1.5;
      context.strokeRect(-plankWidth / 2, -4 * unit, plankWidth, 9 * unit);
      context.restore();
    }

    drawRope(-4 * unit, 3);
    context.strokeStyle = "#4d3015";
    context.lineWidth = 2;
    for (const post of [left, right]) {
      const box = [post - 6 * unit, groundY - 54 * unit, 12 * unit, 70 * unit] as const;
      this.drawFromSheet(context, "post", ...box);
      context.strokeRect(...box);
    }
    context.restore();
  }

  /** The ground on both sides of the bridge, which is centered on x. */
  drawGround(context: Context, x: number) {
    const { width } = this.scene;
    const left = x - this.bridgeWidth / 2;
    const right = x + this.bridgeWidth / 2;
    if (left > 0) this.drawStretch(context, left, -1);
    if (right < width) this.drawStretch(context, right, 1);
  }

  /** Ground from a cliff edge to the side of the screen. */
  private drawStretch(context: Context, edge: number, direction: 1 | -1) {
    const { width, groundY } = this.scene;
    const scale = this.artScale;
    const height = GROUND_HEIGHT * scale;
    const cliffWidth = CLIFF_WIDTH * scale;
    const tileWidth = GROUND_WIDTH * 2 * scale;
    const top = groundY - GRASS_DEPTH * scale;

    context.save();
    /** From here on the edge is at 0 and the ground goes off to the left. */
    context.translate(edge, 0);
    context.scale(-direction, 1);
    const visible = direction === -1 ? edge : width - edge;
    for (let end = -cliffWidth; end > -visible; end -= tileWidth) {
      context.drawImage(this.ground, end - tileWidth, top, tileWidth + 0.5, height);
    }
    this.drawFromSheet(context, "cliff", -cliffWidth, top, cliffWidth, height);
    context.restore();
  }

  /** What is under the ground art when the screen is very tall. */
  drawDepth(context: Context) {
    const { width, height, groundY, isNight } = this.scene;
    const bottom = groundY + (GROUND_HEIGHT - GRASS_DEPTH) * this.artScale;
    if (bottom >= height) return;
    context.fillStyle = isNight ? "#1c1f2f" : "#4a4a63";
    context.fillRect(0, bottom - 1, width, height - bottom + 1);
  }
}
