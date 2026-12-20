// Wires scene variables to the things that move them and the things
// they move: a mounted shader (name -> setting key), a clock, and a
// microphone level. Each source takes its reader and scheduler as
// arguments, so a page passes the real ones and a test passes plain
// functions.
import type { SceneVariables } from "./variables";

export type SettingsTarget = { update: (settings: unknown) => void };

/** Push the mapped variables into a mounted shader, now and on each
 * change. Returns the function that detaches it. */
export function bindSceneToShader(vars: SceneVariables,
  target: SettingsTarget, map: Record<string, string>): () => void {
  const push = (): void => {
    const all = vars.values();
    target.update(Object.fromEntries(Object.entries(map)
      .map(([name, key]) => [key, all[name]!])));
  };
  const offs = Object.keys(map).map((n) => vars.onChange(n, push));
  push();
  return () => { for (const off of offs) off(); };
}

export type Schedule = (tick: (nowMs: number) => void) => () => void;

/** Drive a number variable from a function of seconds (a clock). */
export function bindClock(vars: SceneVariables, name: string,
  fn: (seconds: number) => number, schedule: Schedule): () => void {
  let start: number | null = null;
  return schedule((now) => {
    start ??= now;
    vars.set(name, fn((now - start) / 1000));
  });
}

export type LevelReader = { frequencyBinCount: number;
  getByteFrequencyData: (into: Uint8Array) => void };

/** Mean level of a byte spectrum, 0 to 1. */
export function audioLevel(bytes: ArrayLike<number>): number {
  if (bytes.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < bytes.length; i++) sum += bytes[i]!;
  return sum / bytes.length / 255;
}

/** Drive a number variable from a microphone or track level; the
 * level, 0 to 1, is mapped into the variable's own range. */
export function bindAudio(vars: SceneVariables, name: string,
  analyser: LevelReader, schedule: Schedule): () => void {
  const def = vars.manifest().variables.find((v) => v.name === name);
  if (!def || def.kind !== "number")
    throw new Error(`not a number variable: ${name}`);
  const buf = new Uint8Array(analyser.frequencyBinCount);
  return schedule(() => {
    analyser.getByteFrequencyData(buf);
    vars.set(name, def.min + audioLevel(buf) * (def.max - def.min));
  });
}
