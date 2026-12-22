import {
  ANKLE_HEIGHT,
  type Face,
  getShoulder,
  HIP_HEIGHT,
  type Point,
  type Pose,
} from "@/features/case-study/character";
import { type BridgeShape, PLANK, RAIL } from "@/features/case-study/bridge";

const STEP_LENGTH = 32;
const STEP_SECONDS = 0.34;
const LAY_SECONDS = 1.35;
/** How far apart the feet stand, and how much lower the near one is drawn. */
const STANCE = 19;
const NEAR_FOOT = 3.5;
/** Distance from the edge of the next plank when kneeling to place it. */
const KNEEL_GAP = 42;
/** How long they catch their breath on the far bank. */
const REST_SECONDS = 2.6;

type Side = 0 | 1;

interface Step {
  side: Side;
  from: number;
  to: number;
  progress: number;
  seconds: number;
}

type Task =
  | { kind: "walk"; to: number }
  | { kind: "lay"; plank: number }
  | { kind: "lift"; plank: number }
  | { kind: "arrive"; stop: number };

export interface CarriedPlank {
  index: number;
  /** The middle of the plank and its angle in degrees. */
  x: number;
  y: number;
  angle: number;
  /** From standing on its edge, as on the shoulder, to 1 when it lies flat. */
  flatness: number;
}

export interface WalkerScene {
  bridge: BridgeShape;
  /** The top of the deck or the grass, moved by the wind and by their weight. */
  getGround: (x: number) => number;
  /** How hard the bridge is moving right now, about 0 to 1. */
  getUnrest: () => number;
  /** The sideways speed of the bridge, to lean against. */
  getDrift: () => number;
  onStep: (x: number, weight: number) => void;
  /** Planks that lie in the bridge, not counting the one in their hands. */
  onLaid: (count: number) => void;
  onThud: (index: number) => void;
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;
const smooth = (t: number) => {
  const share = clamp(t, 0, 1);
  return share * share * (3 - 2 * share);
};
/** Runs from 0 to 1 between two moments of a task. */
const during = (t: number, start: number, end: number) =>
  smooth((t - start) / (end - start));
const follow = (value: number, target: number, speed: number, delta: number) =>
  value + (target - value) * (1 - Math.exp(-speed * delta));

/**
 * The person on the bridge. They take real steps, kneel to put a plank down,
 * hold the handrail, and lean against the wind.
 */
export class Walker {
  /** The stop they stand at, or are on their way to. */
  stop = 0;
  carried: CarriedPlank | null = null;

  private readonly scene: WalkerScene;
  private readonly last: number;
  private laid = 0;
  private tasks: Task[] = [];
  private taskTime = 0;
  private hurry = 1;
  private time = 0;
  private restTime = 0;
  private step: Step | null = null;
  private lastSide: Side = 0;
  private feet: [number, number] = [0, 0];
  private facing: 1 | -1 = 1;
  /** Swings from 1 to -1 while they turn around. */
  private turn = 1;
  private x = 0;
  private hipY = 0;
  private lean = 0;
  private head = 0;
  private crouch = 0;
  private brace = 0;
  private strain = 0;
  /** The planks on the shoulder swing a little after the body. */
  private loadAngle = -4;
  private loadSpeed = 0;
  private previousHip = 0;
  /** Where the near hand holds the handrail. */
  private grip = 0;
  private gripFrom = 0;
  private gripMove = 1;
  private hands: [Point, Point] | null = null;

  constructor(scene: WalkerScene) {
    this.scene = scene;
    this.last = scene.bridge.stops.length - 1;
    this.jumpTo(0);
  }

  /** From about 1 with free hands to about 1.6 with every plank. */
  get heaviness() {
    return 1 + this.getLoad() * 0.1;
  }

  /** Stands at a stop right away, with the planks up to it in place. */
  jumpTo(stop: number) {
    const { x } = this.scene.bridge.stops[stop];
    this.stop = stop;
    this.tasks = [];
    this.step = null;
    this.carried = null;
    this.facing = 1;
    this.turn = 1;
    this.x = x;
    this.feet = [x - STANCE / 2, x + STANCE / 2];
    this.grip = x + 8;
    this.gripFrom = this.grip;
    this.gripMove = 1;
    this.crouch = 0;
    this.lean = 2;
    this.head = 0;
    this.restTime = stop === this.last ? REST_SECONDS : 0;
    this.hands = null;
    this.hipY = this.scene.getGround(x) - HIP_HEIGHT + 3;
    this.previousHip = this.hipY;
    this.setLaid(Math.min(stop, this.last - 1));
  }

  /** Plans the way to the next stop once they are done with the last one. */
  headFor(target: number) {
    this.hurry = clamp(1 + (Math.abs(target - this.stop) - 1) * 0.9, 1, 3.6);
    if (this.tasks.length > 0 || target === this.stop) return;
    const { planks, stops } = this.scene.bridge;
    this.taskTime = 0;
    this.restTime = 0;
    if (target > this.stop) {
      const next = this.stop + 1;
      if (next < this.last && this.laid < next) {
        this.tasks.push(
          { kind: "walk", to: planks[next - 1].x - KNEEL_GAP },
          { kind: "lay", plank: next - 1 },
        );
      }
      this.tasks.push({ kind: "walk", to: stops[next].x }, { kind: "arrive", stop: next });
      return;
    }
    const next = this.stop - 1;
    if (this.stop < this.last) {
      this.tasks.push(
        { kind: "walk", to: planks[this.stop - 1].x - KNEEL_GAP },
        { kind: "lift", plank: this.stop - 1 },
      );
    }
    this.tasks.push({ kind: "walk", to: stops[next].x }, { kind: "arrive", stop: next });
  }

  update(delta: number): Pose {
    this.time += delta;
    const [task] = this.tasks;
    if (task) this.runTask(task, delta);
    else this.restTime += delta;
    return this.getPose(delta);
  }

  private setLaid(count: number) {
    this.laid = count;
    this.scene.onLaid(count);
  }

  private isOnBridge(x: number) {
    const { left, right } = this.scene.bridge;
    return x > left - 22 && x < right + 22;
  }

  private nextTask() {
    this.tasks.shift();
    this.taskTime = 0;
  }

  private runTask(task: Task, delta: number) {
    this.taskTime += delta * this.hurry;
    if (task.kind === "arrive") {
      this.stop = task.stop;
      this.facing = 1;
      this.nextTask();
    } else if (task.kind === "walk") {
      this.walk(task.to, delta);
    } else {
      this.facing = 1;
      this.movePlank(task, this.taskTime / LAY_SECONDS);
    }
  }

  private walk(to: number, delta: number) {
    if (!this.step) {
      const middle = (this.feet[0] + this.feet[1]) / 2;
      const left = to - middle;
      const ends: readonly [number, number] = [to - STANCE / 2, to + STANCE / 2];
      const isThere = Math.abs(left) < 6 && Math.abs(this.feet[0] - ends[0]) < 7;
      if (isThere) {
        this.nextTask();
        return;
      }
      if (Math.abs(left) > 10) this.facing = left > 0 ? 1 : -1;
      const side: Side = this.lastSide === 0 ? 1 : 0;
      const other = this.feet[side === 0 ? 1 : 0];
      const isNear = Math.abs(left) < STEP_LENGTH;
      const goal = isNear
        ? ends[side]
        : other + Math.sign(left) * Math.min(STEP_LENGTH, Math.abs(left));
      /** Every step is a little different, like a careful one after a sure one. */
      const pace = 1 + Math.sin(this.time * 7.3) * 0.1 + this.brace * 0.35;
      this.step = {
        side,
        from: this.feet[side],
        to: goal,
        progress: 0,
        seconds: (STEP_SECONDS * pace) / this.hurry,
      };
    }
    const { step } = this;
    step.progress += delta / step.seconds;
    this.feet[step.side] = mix(step.from, step.to, smooth(step.progress));
    if (step.progress >= 1) {
      this.feet[step.side] = step.to;
      this.lastSide = step.side;
      this.step = null;
      this.scene.onStep(step.to, 1 + this.getLoad() * 0.12);
    }
  }

  private getLoad() {
    const total = this.last - 1;
    return total - this.laid - (this.carried ? 1 : 0);
  }

  /** Feeds a plank forward from the shoulder and lets it down into its place. */
  private movePlank({ kind, plank }: Extract<Task, { plank: number }>, share: number) {
    const t = kind === "lay" ? share : 1 - share;
    const { planks } = this.scene.bridge;
    if (share >= 1) {
      this.carried = null;
      this.setLaid(kind === "lay" ? plank + 1 : plank);
      this.nextTask();
      return;
    }
    if (kind === "lift" && this.laid > plank) this.setLaid(plank);

    const wasDown = this.carried ? this.carried.y : -1000;
    const slot = planks[plank];
    const slotX = slot.x + PLANK.width / 2;
    const slotY = this.scene.getGround(slotX) + 14;
    const shoulder = getShoulder(
      { hip: { x: this.x, y: this.hipY }, facing: 1, lean: this.lean },
      1,
    );
    /** The hand moves from the shoulder down to just above the deck. */
    const reach = during(t, 0.16, 0.66);
    const hand = {
      x: shoulder.x + mix(16, 23, reach),
      y: shoulder.y + mix(-7, 23, reach) - Math.sin(reach * Math.PI) * 9,
    };
    const angle = mix(-4, 11, during(t, 0.12, 0.5));
    /** From holding its front end to holding the end that is closest. */
    const held = mix(-12, PLANK.width / 2 - 7, during(t, 0.1, 0.6));
    const turn = (angle * Math.PI) / 180;
    const drop = clamp((t - 0.68) / 0.16, 0, 1) ** 2;
    const middle = {
      x: hand.x + Math.cos(turn) * held,
      y: hand.y + Math.sin(turn) * held,
    };
    this.carried = {
      index: plank,
      x: mix(middle.x, slotX, drop),
      y: mix(middle.y, slotY, drop),
      angle: mix(angle, slot.tilt, drop),
      flatness: mix(0.26, 1, during(t, 0.2, 0.68)),
    };
    this.hands = [
      this.hands?.[0] ?? hand,
      {
        x: mix(hand.x, shoulder.x + 20, during(t, 0.72, 0.9)),
        y: mix(hand.y, shoulder.y + 16, during(t, 0.72, 0.9)),
      },
    ];
    if (kind === "lay" && drop === 1 && wasDown < slotY - 0.5) {
      this.scene.onThud(plank);
    }
  }

  private getPose(delta: number): Pose {
    const { scene, time } = this;
    const [task] = this.tasks;
    const isWalking = task?.kind === "walk";
    const isKneeling = task?.kind === "lay" || task?.kind === "lift";
    const isOnBridge = this.isOnBridge(this.x);
    const load = this.getLoad();
    const unrest = isOnBridge ? scene.getUnrest() : 0;
    this.brace = follow(this.brace, unrest, unrest > this.brace ? 7 : 1.4, delta);

    const kneel = isKneeling
      ? (() => {
          const share = this.taskTime / LAY_SECONDS;
          return during(share, 0.05, 0.5) * (1 - during(share, 0.84, 1.05));
        })()
      : 0;
    this.crouch = follow(this.crouch, kneel, 16, delta);

    /** Bent over with the hands on the knees, right after the crossing. */
    const isAcross = this.stop === this.last && !task;
    const tired = isAcross
      ? during(this.restTime, 0, 0.45) * (1 - during(this.restTime, REST_SECONDS - 0.7, REST_SECONDS))
      : 0;

    /** Shifts the weight from one leg to the other while standing. */
    const shift = isWalking || isKneeling ? 0 : Math.sin(time * 0.8) * 2.4;
    const [near, far] = this.feet;
    const planted = this.step ? this.feet[this.step.side === 0 ? 1 : 0] : (near + far) / 2;
    const ahead = (near + far) / 2;
    this.x = follow(
      this.x,
      mix(planted, ahead, 0.66) + shift + this.crouch * 5 + this.facing * (isWalking ? 2 : 0),
      (this.step ? 11 : 7) * Math.sqrt(this.hurry),
      delta,
    );

    const swingUp = this.step ? Math.sin(clamp(this.step.progress, 0, 1) * Math.PI) : 0;
    const spread = Math.abs(near - far);
    const breathSpeed = tired > 0.05 ? 6.4 : 2.1;
    const breath = Math.sin(time * breathSpeed) * (1 + tired * 2.2);
    const bent =
      (isOnBridge || isWalking ? 2.5 : 0.6) +
      load * 0.7 +
      this.brace * 6 +
      this.crouch * 24 +
      tired * 14 +
      (spread * spread) / 150 -
      swingUp * 2.2 +
      Math.abs(shift) * 0.35;
    const ground = scene.getGround(this.x);
    this.hipY = follow(this.hipY, ground - HIP_HEIGHT + bent, 26, delta);

    const drift = isOnBridge ? clamp(scene.getDrift() * -0.09, -9, 9) : 0;
    const lean =
      (isWalking ? 5 : 1.5) +
      load * 0.9 +
      drift * this.facing +
      this.crouch * 30 +
      tired * 40 +
      swingUp * 1.6;
    this.lean = follow(this.lean, lean, 10, delta);

    /** Looks at the plank or the next step, otherwise at the way ahead. */
    const glance = isWalking || isKneeling || isAcross ? 0 : Math.sin(time * 0.53) * 4;
    const look =
      this.lean * (0.25 + tired * 0.25) + (isWalking && isOnBridge ? 5 : 0) + this.crouch * 4 + glance - drift * 0.4;
    this.head = follow(this.head, look, 6, delta);

    const lift = this.hipY - this.previousHip;
    this.previousHip = this.hipY;
    const jolt = delta > 0 ? clamp(lift / delta, -120, 120) : 0;
    this.loadSpeed +=
      ((-4 + this.lean * 0.28 - this.loadAngle) * 95 - this.loadSpeed * 9 + jolt * 1.1) * delta;
    this.loadAngle += this.loadSpeed * delta;

    this.strain = follow(
      this.strain,
      Math.max(isKneeling ? 1 : 0, this.brace > 0.55 ? 1 : 0, tired > 0.3 ? 1 : 0),
      5,
      delta,
    );
    let face: Face = this.strain > 0.5 ? "effort" : "calm";
    if (isAcross && this.restTime > REST_SECONDS - 0.4) face = "smile";

    this.turn = follow(this.turn, this.facing, 15 * Math.sqrt(this.hurry), delta);
    const pose = {
      hip: { x: this.x, y: this.hipY },
      facing: this.facing,
      lean: this.lean,
    };
    return {
      ...pose,
      turn: Math.max(0.12, Math.abs(this.turn)),
      head: this.head,
      breath,
      face,
      feet: [this.getFoot(0), this.getFoot(1)],
      hands: this.moveHands(pose, load, tired, breath, isKneeling, delta),
      load: {
        count: load,
        angle: this.loadAngle,
        lift: clamp(-this.loadSpeed * 0.02, -1, 2.5),
      },
    };
  }

  private getFoot(side: Side) {
    const x = this.feet[side];
    const depth = side === 0 ? NEAR_FOOT : 0;
    const ground = this.scene.getGround(x) + depth - ANKLE_HEIGHT;
    const { step } = this;
    if (step?.side === side) {
      const t = clamp(step.progress, 0, 1);
      const height = Math.sin(t * Math.PI) * (6 + Math.abs(step.to - step.from) * 0.1);
      /** The heel comes up first, and the heel lands first. */
      const angle = t < 0.5 ? Math.sin(t * 2 * Math.PI) * 26 : -Math.sin((t - 0.5) * 2 * Math.PI) * 15;
      const isForward = Math.sign(step.to - step.from) === this.facing;
      return { x, y: ground - height, angle: isForward ? angle : 0 };
    }
    /** The back heel lifts while kneeling and right before the next step. */
    const isBack = side === 0 && this.crouch > 0.05;
    const heel = isBack ? this.crouch * 26 : 0;
    return { x, y: ground - heel * 0.14, angle: heel };
  }

  private moveHands(
    pose: Pick<Pose, "hip" | "facing" | "lean">,
    load: number,
    tired: number,
    breath: number,
    isKneeling: boolean,
    delta: number,
  ): readonly [Point, Point] {
    const { facing } = pose;
    const shoulders = [getShoulder(pose, 0), getShoulder(pose, 1)] as const;
    const isStepping = this.step !== null;
    const stride = ((this.feet[1] - this.feet[0]) / STEP_LENGTH) * facing;
    /** An arm that hangs down swings against the leg on its own side. */
    const hang = (side: Side): Point => ({
      x:
        shoulders[side].x +
        facing * ((side === 0 ? -7 : 11) + (isStepping ? stride * (side === 0 ? 10 : -10) : Math.sin(this.time * 0.8) * 1.2)),
      y: shoulders[side].y + (side === 0 ? 33 : 31) - breath * 0.25,
    });

    let near = hang(0);
    const isOnBridge = this.isOnBridge(this.x);
    if (isOnBridge) {
      /** Lets go of the rope and takes it further along when it falls behind. */
      const best = this.x + facing * 7;
      if (this.gripMove >= 1 && Math.abs(this.grip - best) > 15) {
        this.gripFrom = this.grip;
        this.grip = best + facing * 11;
        this.gripMove = 0;
      }
      this.gripMove = Math.min(1, this.gripMove + (delta * this.hurry) / 0.22);
      const x = mix(this.gripFrom, this.grip, smooth(this.gripMove));
      near = {
        x,
        y: this.scene.getGround(x) - RAIL + 3 - Math.sin(this.gripMove * Math.PI) * 6,
      };
    } else {
      this.grip = this.x;
      this.gripFrom = this.x;
    }

    let far = hang(1);
    if (load > 0) {
      const turn = (this.loadAngle * Math.PI) / 180;
      far = {
        x: shoulders[1].x + facing * (18 + Math.sin(turn) * 4),
        y: shoulders[1].y - 11 + Math.sin(turn) * 18,
      };
    } else if (isOnBridge) {
      /** With a free hand they keep their balance. */
      far = {
        x: shoulders[1].x + facing * (19 + this.brace * 10),
        y: shoulders[1].y + 25 - this.brace * 20 + Math.sin(this.time * 2.3) * 2 * (0.4 + this.brace),
      };
    }

    if (tired > 0) {
      const knees = [this.feet[0] + facing * 6, this.feet[1] + facing * 7];
      const y = this.scene.getGround(this.x) - HIP_HEIGHT * 0.68;
      near = { x: mix(near.x, knees[0], tired), y: mix(near.y, y + 3, tired) };
      far = { x: mix(far.x, knees[1], tired), y: mix(far.y, y, tired) };
    }

    const [oldNear, oldFar] = this.hands ?? [near, far];
    const ease = (from: Point, to: Point, speed: number): Point => ({
      x: follow(from.x, to.x, speed, delta),
      y: follow(from.y, to.y, speed, delta),
    });
    this.hands = [
      ease(oldNear, near, isOnBridge ? 34 : 14),
      isKneeling && this.carried ? oldFar : ease(oldFar, far, isStepping ? 20 : 12),
    ];
    return this.hands;
  }
}
