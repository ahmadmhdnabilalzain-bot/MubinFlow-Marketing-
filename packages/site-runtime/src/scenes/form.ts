// Which form of a scene this visitor gets, and what it may cost.
// full: the whole scene. phone: fewer things, lower pixel ratio.
// still: one calm frame, no loop (reduced motion). static: no canvas,
// the poster in the HTML stays (no WebGL, data saver, low memory).
import { pixelRatioCap, type Env } from "../capabilities";

export type Form = "full" | "phone" | "still" | "static";
export interface FormChoice { form: Form; reason: string }
export interface Quality {
  dpr: number; particles: number; cells: number; segments: number;
  budgetMs: number;
}

export function chooseForm(env: Env): FormChoice {
  if (!env.webgl) return { form: "static", reason: "no WebGL" };
  if (env.saveData) return { form: "static", reason: "data saver" };
  if (env.lowMemory) return { form: "static", reason: "low memory" };
  if (env.reducedMotion) return { form: "still", reason: "reduced motion" };
  if (env.coarsePointer || env.width < 700) {
    return { form: "phone", reason: "phone" };
  }
  return { form: "full", reason: "full" };
}

// The frame budget is the CPU time one frame may spend in our code.
export function qualityFor(form: Form, env: Env): Quality {
  const phone = form === "phone";
  return {
    dpr: phone ? Math.min(pixelRatioCap(env), 1.5) : pixelRatioCap(env),
    particles: phone ? 6000 : 24000,
    cells: phone ? 18 : 36,
    segments: phone ? 48 : 128,
    budgetMs: phone ? 8 : 6,
  };
}

// Rolling average of frame work. Over budget for a full window means
// the block should step its quality down. The first WARM frames are
// warm-up (shader compile, upload) and are not counted at all. After
// that, a gross overrun does not wait for the window: when each of
// the last EARLY frames is over three times the budget (the lowest
// one, so a single spike cannot trigger it) the block steps down.
export const WARM = 2;
export const EARLY = 3;
export class FrameMeter {
  private ms: number[] = [];
  private seen = 0;
  constructor(readonly budgetMs: number, private window = 30,
    private warm = WARM) {}
  record(ms: number): void {
    if (this.seen++ < this.warm) return;
    this.ms.push(ms);
    if (this.ms.length > this.window) this.ms.shift();
  }
  average(): number {
    return this.ms.length ?
      this.ms.reduce((a, b) => a + b, 0) / this.ms.length : 0;
  }
  over(): boolean {
    const n = this.ms.length;
    if (n >= EARLY &&
      Math.min(...this.ms.slice(-EARLY)) > this.budgetMs * 3) return true;
    return n >= this.window && this.average() > this.budgetMs;
  }
  reset(): void { this.ms = []; }
}

// One step down when the meter says the block is over budget: halve
// the pixel ratio (never below 1), and at 1 give up the canvas.
export function nextStep(dpr: number, over: boolean):
  { dpr: number } | "static" | null {
  if (!over) return null;
  return dpr > 1 ? { dpr: Math.max(1, dpr / 2) } : "static";
}
