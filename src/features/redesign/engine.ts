/** The diesel engine from the Genset Lab demo, cut down to what the page shows. */
export interface Engine {
  isOn: boolean;
  /** The speed the visitor asked for. */
  targetRpm: number;
  rpm: number;
  /** 0 is cold and grey, 1 is running with every energized part in green. */
  glow: number;
  time: number;
}

export const RPM = { min: 1000, max: 1500, start: 1450 } as const;

export function createEngine(): Engine {
  return { isOn: true, targetRpm: RPM.start, rpm: RPM.start, glow: 1, time: 0 };
}

function smoothstep(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** Electrical power in kW with the brake at 2.4%, which asks for 940 Nm. */
export function getPower(rpm: number) {
  const torque = 940 * smoothstep(550, 1000, rpm);
  return ((torque * rpm * 2 * Math.PI) / 60000) * 0.9033;
}

/** A running engine never sits on exactly one number. */
export function getMeasuredRpm({ rpm, time, isOn }: Engine) {
  const wobble = Math.sin(time * 1.28) * 0.6 + Math.sin(time * 2.37 + 1) * 0.4;
  return Math.max(0, rpm + (isOn ? wobble * 1.6 : 0));
}

export function stepEngine(engine: Engine, seconds: number) {
  const { isOn, targetRpm } = engine;
  const ease = (tau: number) => 1 - Math.exp(-seconds / tau);
  engine.time += seconds;
  engine.rpm += ((isOn ? targetRpm : 0) - engine.rpm) * ease(isOn ? 0.6 : 0.4);
  if (!isOn && engine.rpm < 6) engine.rpm = 0;
  engine.glow += ((isOn ? 1 : 0) - engine.glow) * ease(isOn ? 0.7 : 0.4);
}
