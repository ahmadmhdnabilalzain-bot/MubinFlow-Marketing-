// Frame-time budget: pause when the tab is hidden, and give up the
// shader (fall back to the still picture) when frames run too long.
export type BudgetOptions = {
  frameMs?: number;   // a frame slower than this is "slow"
  window?: number;    // frames judged together
  maxSlow?: number;   // slow frames in a window that trip the budget
};
export type State = "running" | "paused" | "tripped";

export class FrameBudget {
  private readonly frameMs: number;
  private readonly window: number;
  private readonly maxSlow: number;
  private last: number | null = null;
  private recent: boolean[] = [];
  private hidden = false;
  private over = false;

  constructor(o: BudgetOptions = {}) {
    this.frameMs = o.frameMs ?? 24;
    this.window = o.window ?? 30;
    this.maxSlow = o.maxSlow ?? 12;
  }

  get state(): State {
    if (this.over) return "tripped";
    return this.hidden ? "paused" : "running";
  }

  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    this.last = null; // the gap while hidden is not a slow frame
    if (hidden) this.recent = [];
  }

  // Call once per drawn frame with a millisecond clock.
  frame(now: number): State {
    if (this.hidden || this.over) return this.state;
    if (this.last !== null) this.note(now - this.last > this.frameMs);
    this.last = now;
    return this.state;
  }

  private note(slow: boolean): void {
    this.recent.push(slow);
    if (this.recent.length > this.window) this.recent.shift();
    const n = this.recent.filter(Boolean).length;
    if (this.recent.length >= this.window && n >= this.maxSlow)
      this.over = true;
  }
}
