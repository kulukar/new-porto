import {
  drawCharacter,
  HIP_HEIGHT,
  type Point,
  type Pose,
} from "@/features/character/rig";
import {
  getKiteRest,
  getKiteSway,
  getKiteWidth,
  getTailPoint,
  KITE_REST_TILT,
  TAIL_PACE,
} from "@/features/home/kite";
import {
  arc,
  clamp,
  type Context,
  during,
  easeOut,
  mix,
  overshoot,
  progress,
  smooth,
} from "@/features/home/splash/motion";
import { Places } from "@/features/home/splash/places";
import {
  getCheerPose,
  getRunPose,
  getStartledPose,
  getStringHand,
  LEAP_POSE,
  mixPoses,
} from "@/features/home/splash/poses";
import {
  drawHeldString,
  drawKite,
  drawPuff,
  drawShadow,
  drawShout,
  drawTag,
  drawWord,
  strokeString,
} from "@/features/home/splash/props";

/** Seconds of the story. */
const PAGE_START = 2.3;
const PAGE_SECONDS = 1.5;
const PAGE_END = PAGE_START + PAGE_SECONDS;
const JUMP = 2.72;
const CATCH = 2.98;
const LAND = 3.3;
const NOTICE = 4.75;
export const TAKEOVER = 6.05;
/** The dust of the last step settles over the real character. */
export const CHASE_SECONDS = TAKEOVER + 0.6;
/** He runs on the spot of the story here while the hero is still loading. */
export const HOLD_AT = PAGE_START - 0.05;

const CLOTHESLINE_AT = 0.38;
const BRIDGE_AT = 1.3;
const CINEMA_AT = 2.2;
/** The kite dives over the bridge and he misses it. */
const MISS = [1.34, 1.76] as const;
/** Widths of the screen per second. */
const PACE = 0.9;

const SHOUTS = [
  { text: "Wait!", from: 0.12, to: 0.95, wide: 34, narrow: 22, tremble: 0 },
  { text: "Waaait!", from: 1.12, to: 1.92, wide: 42, narrow: 27, tremble: 1 },
  { text: "Come baaack!", from: 2, to: 2.8, wide: 36, narrow: 23, tremble: 0.5 },
  { text: "Oh. We're live?!", from: 4.85, to: 5.97, wide: 32, narrow: 19, tremble: 0 },
] as const;

/** The rig from hair to sole, and the part of the hero picture that fills. */
const RIG_HEIGHT = 180;
const CHARACTER_FILL = 0.965;
/** Where the hero holds the string, as shares of the picture. */
const HERO_HAND = { x: 0.146, y: 0.194 } as const;

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ChaseScene {
  width: number;
  height: number;
  /** Canvas pixels per CSS pixel. */
  ratio: number;
  isNight: boolean;
  /** The hero, and the place of the real character in it. */
  hero: { width: number; height: number };
  character: Box;
  parts: CanvasImageSource;
  sheet: CanvasImageSource;
  litSheet: CanvasImageSource;
  meadow: HTMLImageElement;
  sail: CanvasImageSource;
  sailColors: readonly [string, string];
  /** The hand-written font. */
  family: string;
}

export interface ChaseFrame {
  /** Seconds into the story. */
  time: number;
  /** Seconds that he ran on while the hero was loading. */
  held: number;
  /** What the tag says. */
  percent: number;
  /** How far the pointer has moved the real character since the start. */
  drift: Point;
}

/** Draws the chase at any moment. */
export class Chase {
  private readonly context: Context;
  private readonly scene: ChaseScene;
  private readonly places: Places;
  private readonly unit: number;
  private readonly isNarrow: boolean;
  /** The middle of the real character's feet. */
  private readonly spot: Point;
  /** His string hand in the hero, on the screen and in units of the rig. */
  private readonly heroHand: Point;
  private readonly stringHand: Point;
  private readonly kiteWidth: number;
  private readonly kiteRest: Point;

  constructor(context: Context, scene: ChaseScene) {
    this.context = context;
    this.scene = scene;
    const { character, hero, width } = scene;
    this.isNarrow = width < 640;
    this.unit = (character.height * CHARACTER_FILL) / RIG_HEIGHT;
    this.spot = {
      x: character.left + character.width / 2,
      y: character.top + character.height * CHARACTER_FILL,
    };
    this.heroHand = {
      x: character.left + character.width * HERO_HAND.x,
      y: character.top + character.height * HERO_HAND.y,
    };
    this.stringHand = {
      x: (this.spot.x - this.heroHand.x) / this.unit,
      y: (this.heroHand.y - this.spot.y) / this.unit + HIP_HEIGHT,
    };
    this.kiteWidth = getKiteWidth(hero);
    this.kiteRest = getKiteRest(hero, this.heroHand);
    this.places = new Places({
      ...scene,
      unit: this.unit,
      groundY: this.spot.y,
      isNarrow: this.isNarrow,
    });
  }

  /** How far the page still has to come in from the left, in pixels. */
  getPageOffset(time: number) {
    const share = progress(time, PAGE_START, PAGE_END);
    /** Starts at the pace of the run and comes to rest. */
    const start = (share ** 3 - 2 * share ** 2 + share) * PACE * PAGE_SECONDS;
    return -this.scene.width * (1 - clamp(start + smooth(share)));
  }

  private getTravel({ time, held }: ChaseFrame) {
    const { width } = this.scene;
    const run = Math.min(time, PAGE_START) * PACE * width;
    return run + held * PACE * width + this.getPageOffset(time) + width;
  }

  draw(frame: ChaseFrame) {
    const { context, scene, unit, places } = this;
    const { width, height, ratio } = scene;
    const { time, held } = frame;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const arrived = during(time, PAGE_START, PAGE_END);
    const spot = {
      x: this.spot.x + frame.drift.x * arrived,
      y: this.spot.y + frame.drift.y * arrived,
    };
    if (time >= TAKEOVER) {
      this.puff(spot, 0.25 + (time - TAKEOVER) / 0.7, 0.8);
      return;
    }

    /** Legs, hands and wind never stop, not even while the page loads. */
    const clock = time + held;
    const travel = this.getTravel(frame);
    const placeAt = (moment: number) => width / 2 + travel - moment * PACE * width;
    const x = mix(width * (this.isNarrow ? 0.77 : 0.8), spot.x, arrived);
    const bridgeX = placeAt(BRIDGE_AT);
    const onBridge = (x - bridgeX) / places.bridgeWidth + 0.5;
    const isOnBridge = onBridge > 0 && onBridge < 1;
    const sag = isOnBridge ? places.getBridgeSag(onBridge) + 4 * unit : 0;
    const { pose, lift } = this.getFigure(time, clock);
    const hip = {
      x,
      y: spot.y - HIP_HEIGHT * unit - lift + (time < JUMP ? sag : 0),
    };
    const kite = this.getKite(time, clock, frame.drift);

    if (time < PAGE_END) {
      this.drawWorld({ time, travel, clock, bridgeX, x, placeAt }, pose, hip, kite);
    }

    if (!isOnBridge || time > JUMP) {
      drawShadow(context, { x, y: spot.y }, Math.max(20, 46 - lift * 0.08) * unit, 0.3);
    }
    if (time < JUMP && !isOnBridge) {
      for (let index = 0; index < 3; index++) {
        const share = (clock * 3 + index / 3) % 1;
        this.puff({ x: x + (26 + share * 82) * unit, y: spot.y }, share, 0.4);
      }
    }

    this.drawKite(context, kite);
    const hand = this.toScreen(getStringHand(pose), hip);
    if (time < CATCH) this.drawLooseString(time, clock, kite, hand);
    else drawHeldString(context, kite, hand);
    this.drawFigure(context, pose, hip);
    this.drawPercent(frame, clock, kite);
    this.drawWords(time, clock, hip, spot);
  }

  private puff(at: Point, share: number, size: number) {
    drawPuff(this.context, at, share, {
      size: size * this.unit,
      isNight: this.scene.isNight,
    });
  }

  /** He looks to the left, so his forward is the left of the screen. */
  private toScreen(point: Point, hip: Point): Point {
    return { x: hip.x - point.x * this.unit, y: hip.y + point.y * this.unit };
  }

  private getFigure(time: number, clock: number): { pose: Pose; lift: number } {
    const { unit, stringHand } = this;
    const stride = clock * 21;
    const isShouting = SHOUTS.some(({ from, to }) => time > from && time < to - 0.05);
    const run = getRunPose(stride, clock, isShouting ? "gasp" : "effort");
    const miss = arc(progress(time, ...MISS));

    if (time < JUMP) {
      return miss > 0.01
        ? { pose: mixPoses(run, LEAP_POSE, miss), lift: miss * 34 * unit }
        : { pose: run, lift: Math.abs(Math.sin(stride)) * 6 * unit };
    }

    const sinceLanding = time - LAND;
    const hops = sinceLanding > 0 && sinceLanding < 1.26;
    const hop = hops ? Math.abs(Math.sin((sinceLanding * Math.PI) / 0.42)) * 24 * unit : 0;
    const cheer = getCheerPose(sinceLanding, stringHand, hop > 6 * unit);
    if (time < LAND) {
      const share = progress(time, JUMP, LAND);
      const leap = mixPoses(run, LEAP_POSE, smooth(share * 3));
      return {
        pose: share > 0.6 ? mixPoses(leap, cheer, smooth((share - 0.6) / 0.4)) : leap,
        lift: arc(share) * 62 * unit,
      };
    }
    if (time < NOTICE) return { pose: cheer, lift: hop };
    return {
      pose: mixPoses(
        cheer,
        getStartledPose(time, stringHand),
        during(time, NOTICE, NOTICE + 0.1),
      ),
      lift: arc(progress(time, NOTICE, NOTICE + 0.2)) * 16 * unit,
    };
  }

  private getKite(time: number, clock: number, drift: Point) {
    const { width, height } = this.scene;
    const { isNarrow, kiteRest, unit } = this;
    const miss = arc(progress(time, ...MISS));
    const ahead = {
      x: width * (isNarrow ? 0.34 : 0.49) + Math.sin(clock * 3.1) * width * 0.03,
      y:
        height * (isNarrow ? 0.4 : 0.34) +
        Math.sin(clock * 4.4) * height * 0.035 +
        miss * height * 0.06,
    };
    const caught = easeOut((time - CATCH) / 1.1);
    /** Ends exactly where the kite of the hero starts, so nothing jumps. */
    const untilTakeover = time - TAKEOVER;
    const sway = getKiteSway(untilTakeover);
    const hop = time > LAND ? this.getFigure(time, clock).lift : 0;
    return {
      x: mix(ahead.x, kiteRest.x + sway.x + drift.x, caught),
      y:
        mix(ahead.y, kiteRest.y + sway.y + drift.y, caught) -
        arc(caught) * 18 * unit -
        hop * 0.5,
      width: this.kiteWidth,
      tilt: mix(
        -22 + Math.sin(clock * 6) * 9,
        KITE_REST_TILT + Math.sin(untilTakeover * 0.75) * 4,
        caught,
      ),
      phase:
        time < CATCH
          ? (CATCH - TAKEOVER) * TAIL_PACE + (time - CATCH) * 6
          : untilTakeover * TAIL_PACE,
    };
  }

  private drawKite(context: Context, kite: ReturnType<Chase["getKite"]>) {
    drawKite(context, this.scene.sail, this.scene.sailColors, kite);
  }

  private drawFigure(context: Context, pose: Pose, hip: Point) {
    const { unit, scene } = this;
    context.save();
    context.translate(hip.x, hip.y);
    context.scale(-unit, unit);
    drawCharacter(context, context, scene.parts, null, pose);
    context.restore();
  }

  private drawWorld(
    {
      time,
      travel,
      clock,
      bridgeX,
      x,
      placeAt,
    }: {
      time: number;
      travel: number;
      clock: number;
      bridgeX: number;
      x: number;
      placeAt: (moment: number) => number;
    },
    pose: Pose,
    hip: Point,
    kite: ReturnType<Chase["getKite"]>,
  ) {
    const { context, scene, places } = this;
    const { width, height } = scene;
    const speed = PACE * width;
    places.drawBackdrop(context, travel / (speed * 3.4));
    places.drawCinema(context, placeAt(CINEMA_AT), x, (shade) => {
      this.drawFigure(shade, pose, hip);
      this.drawKite(shade, kite);
    });
    places.drawClothesline(context, placeAt(CLOTHESLINE_AT), clock);
    places.drawGround(context, bridgeX);
    places.drawBridge(context, bridgeX, x, speed);

    const edge = width + this.getPageOffset(time);
    if (edge > 0) this.cutPage(edge, height);
  }

  /** Clears the world where the page has come in, and tears its paper edge. */
  private cutPage(edge: number, height: number) {
    const { context } = this;
    const shade = context.createLinearGradient(edge, 0, edge + 34, 0);
    shade.addColorStop(0, "rgb(30 30 20 / 0.4)");
    shade.addColorStop(1, "rgb(30 30 20 / 0)");
    context.fillStyle = shade;
    context.fillRect(edge, 0, 34, height);

    context.fillStyle = "#fffaf0";
    context.beginPath();
    context.moveTo(0, 0);
    for (let index = 0; index <= 30; index++) {
      const tear = (index % 2 ? -3 : 3) + Math.sin(index * 2.3) * 3;
      context.lineTo(edge + tear, (index / 30) * height);
    }
    context.lineTo(0, height);
    context.closePath();
    context.fill();
    context.clearRect(0, 0, Math.max(0, edge - (this.isNarrow ? 7 : 12)), height);
  }

  /** The end of the string flaps just out of reach. */
  private drawLooseString(time: number, clock: number, kite: Point, hand: Point) {
    const { context, unit } = this;
    const closing = progress(time, JUMP, CATCH);
    const gap = (26 + 20 * Math.sin(clock * 6.2)) * unit * (1 - closing);
    const end = { x: hand.x - gap, y: hand.y - gap * 0.35 };
    const wild = unit * (1 - closing * 0.8);
    strokeString(context, () => {
      for (let index = 0; index <= 30; index++) {
        const share = index / 30;
        context.lineTo(
          mix(kite.x, end.x, share) +
            Math.sin(share * 9 - clock * 13) * 9 * wild * share,
          mix(kite.y, end.y, share) +
            arc(share) * 26 * unit * (1 - closing * 0.7) +
            Math.cos(share * 8 - clock * 12) * 7 * wild * share,
        );
      }
    });
  }

  private drawPercent(
    { time, percent }: ChaseFrame,
    clock: number,
    kite: ReturnType<Chase["getKite"]>,
  ) {
    const { unit, scene, isNarrow } = this;
    const tail = getTailPoint({ ...kite, scale: 1 }, kite.phase, 1);
    /** Comes off a moment before he looks up. */
    const loose = Math.max(0, time - (NOTICE - 0.55));
    const isLoose = loose > 0;
    drawTag(this.context, {
      at: {
        x: tail.x - (loose ** 2 * 170 + loose * 30) * unit,
        y: tail.y - 2 + loose * 70 * unit - Math.sin(loose * 6) * 16 * unit,
      },
      percent,
      angle: isLoose ? -loose * 2.2 : Math.sin(clock * 5) * 0.09,
      scale: 1 + 0.35 * arc(progress(time, CATCH, CATCH + 0.35)),
      opacity: 1 - during(loose, 0.6, 1.1),
      time: clock,
      isNarrow,
      isNight: scene.isNight,
      family: scene.family,
    });
  }

  private drawWords(time: number, clock: number, hip: Point, spot: Point) {
    const { context, unit, isNarrow, scene } = this;
    const { width, family } = scene;
    const hair = (isNarrow ? 128 : 121) * unit;
    const standing = spot.y - HIP_HEIGHT * unit;
    for (const shout of SHOUTS) {
      if (time <= shout.from || time >= shout.to) continue;
      drawShout(context, {
        text: shout.text,
        at: { x: hip.x, y: Math.min(hip.y, standing + 12 * unit) - hair },
        size: isNarrow ? shout.narrow : shout.wide,
        tremble: shout.tremble,
        scale: 0.4 + 0.6 * overshoot(progress(time, shout.from, shout.from + 0.16)),
        opacity: 1 - during(time, shout.to - 0.1, shout.to),
        time: clock,
        width,
        shift: (isNarrow ? 6 : 34) * unit,
        family,
      });
    }

    const lift = Math.max(0, standing - hip.y);
    /** On a phone the kite and the headline take the room beside him. */
    const isFlat = scene.height < 500;
    const rise = isNarrow ? 196 + lift / unit : isFlat ? 172 : 140 + (lift / unit) * 0.4;
    drawWord(context, "Gotcha!", {
      at: {
        x: hip.x + (isNarrow ? 26 : isFlat ? -40 : -98) * unit,
        y: spot.y - rise * unit,
      },
      size: (isNarrow ? 34 : 40) * unit,
      angle: -0.1,
      opacity:
        during(time, CATCH + 0.12, CATCH + 0.24) *
        (1 - during(time, NOTICE - 0.4, NOTICE - 0.25)),
      family,
    });
  }
}

/** What the story alone would let the tag say. The rest is up to the network. */
export function getStoryPercent(time: number) {
  if (time < JUMP) return 94 * (time / JUMP) ** 0.92;
  if (time < CATCH) return mix(94, 99, progress(time, JUMP, CATCH));
  return 100;
}
