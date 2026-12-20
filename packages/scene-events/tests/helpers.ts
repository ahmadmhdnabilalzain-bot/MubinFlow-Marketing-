import type { Env, SceneTarget } from "../src";

export interface Rec extends SceneTarget {
  v: Record<string, number>;
  n: number;
}

/** A scene that records every parameter written to it. */
export function rec(): Rec {
  const r: Rec = { v: {}, n: 0,
    setParam(name, value) { r.v[name] = value; r.n++; } };
  return r;
}

export const envOf = (o: Partial<Env> = {}): Env => ({
  reducedMotion: false, touch: false, width: 1280, height: 800, ...o });

/** Run `ms` of clock in 16 ms frames; true if still busy at the end. */
export function run(tick: (dt: number) => boolean, ms: number): boolean {
  let busy = true;
  for (let t = 0; t < ms; t += 16) busy = tick(16);
  return busy;
}
