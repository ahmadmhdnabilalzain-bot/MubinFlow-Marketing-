// A fault found in a scene: carries the refusal a writer can act on.
import type { SceneRefusal } from './types';

export class SceneFault extends Error {
  constructor(readonly refusal: SceneRefusal) {
    super(refusal.message);
  }
}

export const fault = (r: SceneRefusal): SceneFault => new SceneFault(r);

/** Seconds to the nearest millisecond, for messages. */
export const sec = (t: number): string => `${t.toFixed(3)} s`;
