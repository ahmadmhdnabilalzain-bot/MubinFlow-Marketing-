// Text that changes before it settles: scramble and typewriter.
export {
  DEFAULT_CHARSET, domSink, frameAt, planScramble, runScramble, scramble,
  settleTimes,
  type Cell, type Frame, type Plan, type ScrambleOptions, type ScrambleSink,
} from "./scramble";
export {
  CARET_CSS, domTypeSink, runType, schedule, shown, typewriter,
  type TypeOptions, type TypeSink,
} from "./typewriter";
export {
  realClock, run, type Clock, type Run, type RunEnv,
} from "./clock";
export { cut, glyphCount, seeded, type Cut, type Grain, type Unit }
  from "./units";

import type { Run, RunEnv } from "./clock";
import { scramble, type ScrambleOptions } from "./scramble";
import { typewriter, type TypeOptions } from "./typewriter";

export type CycleSpec =
  | ({ kind: "scramble" } & ScrambleOptions)
  | ({ kind: "type" } & TypeOptions);

// Start one effect on an element, now.
export function mountTextCycle(el: HTMLElement, env: RunEnv,
  spec: CycleSpec): Run {
  return spec.kind === "scramble" ? scramble(el, env, spec)
    : typewriter(el, env, spec);
}
