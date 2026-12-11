// One decision for every scroll block: which form to run.
//   full  desktop with motion allowed
//   phone narrow or touch screen: lighter, native feel kept
//   still reduced motion or data saver: the final state, no motion
// These blocks draw with CSS and a 2D canvas, so they need no WebGL and
// the no-WebGL form is the same as the full one.
import type { Env } from "../capabilities";

export type Form = "full" | "phone" | "still";

export function chooseForm(env: Env): Form {
  if (env.reducedMotion || env.saveData) return "still";
  if (env.coarsePointer || env.width < 700) return "phone";
  return "full";
}

export interface Block { form: Form; dispose: () => void }
