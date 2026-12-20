// A stage timeline: named stages, each moving parameters to new values
// from a start time over a duration. Plays once or loops; reduced
// motion jumps to the last stage and stays there.
import { clamp01, ease, lerp, type SceneTarget } from "./ease";
import type { Binding, Env, Stage, StagesSpec } from "./types";

export interface Stages extends Binding {
  play(): void;
  pause(): void;
  seek(ms: number): void;
  readonly time: number;
  readonly playing: boolean;
  /** Name of the last stage that has started; null before the first. */
  readonly stage: string | null;
}

const endOf = (s: Stage): number => s.at + (s.duration ?? 0);

/** The value of one parameter at time `t`: a fold over the stages. */
export function valueAt(spec: StagesSpec, param: string,
  t: number): number {
  let v = spec.start[param] ?? 0;
  for (const s of spec.stages) {
    const to = s.params[param];
    if (to === undefined || t <= s.at) continue;
    const d = s.duration ?? 0;
    v = lerp(v, to, d <= 0 ? 1 : ease(s.ease, clamp01((t - s.at) / d)));
  }
  return v;
}

export function createStages(target: SceneTarget, spec: StagesSpec,
  env: Env): Stages {
  const total = Math.max(0, ...spec.stages.map(endOf));
  const names = new Set(Object.keys(spec.start));
  for (const s of spec.stages) Object.keys(s.params).forEach(k =>
    names.add(k));
  let time = 0, playing = false, current: string | null = null;
  const stageAt = (t: number) => {
    let n: string | null = null;
    for (const s of spec.stages) if (t >= s.at) n = s.name;
    return n;
  };
  function apply(): void {
    for (const k of names) target.setParam(k, valueAt(spec, k, time));
    const n = stageAt(time);
    if (n !== current) { current = n; if (n) spec.onStage?.(n); }
  }
  function settle(): void {
    time = total; playing = false; apply();
  }
  if (env.reducedMotion) settle();
  else { apply(); playing = spec.autoplay !== false; }
  return {
    get time() { return time; },
    get playing() { return playing; },
    get stage() { return current; },
    play() { if (!env.reducedMotion) playing = true; },
    pause() { playing = false; },
    seek(ms) { time = Math.max(0, Math.min(ms, total)); apply(); },
    tick(dt) {
      if (!playing) return false;
      time += dt;
      if (spec.loopMs) time %= spec.loopMs;
      else if (time >= total) { time = total; playing = false; }
      apply();
      return playing;
    },
    refresh() { if (env.reducedMotion) settle(); },
  };
}
