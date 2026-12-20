// A pointer-scrubbed frame sequence. In position mode the place of the
// pointer picks the frame; in trail mode the distance it travels
// advances the frames, the way a mouse trail scrubs a clip. Reduced
// motion holds the poster frame.
import type { SceneTarget } from "./ease";
import type { Binding, Env, PointerKind, ScrubSpec } from "./types";

export interface Scrub extends Binding {
  move(nx: number, ny: number, kind: PointerKind): void;
  readonly index: number;
}

export function createScrub(target: SceneTarget, spec: ScrubSpec,
  env: Env): Scrub {
  const n = spec.frames, last = Math.max(1, n - 1);
  const poster = Math.min(last, Math.max(0, spec.poster ?? 0));
  let shown = poster, goal = poster, index = -1;
  let prev: [number, number] | null = null;
  function emit(): void {
    const i = ((Math.floor(shown + 0.5) % n) + n) % n;
    if (i === index) return;
    index = i;
    if (spec.param) target.setParam(spec.param, i / last);
    spec.onFrame?.(i);
  }
  emit();
  function trail(nx: number, ny: number): void {
    if (prev) {
      const d = Math.hypot(nx - prev[0], ny - prev[1]);
      goal += d * (spec.sweepFrames ?? n);
    }
    prev = [nx, ny];
  }
  return {
    get index() { return index; },
    move(nx, ny, kind) {
      if (env.reducedMotion) return;
      if (kind === "touch" && (spec.touch ?? "ignore") === "ignore") return;
      if ((spec.mode ?? "position") === "trail") { trail(nx, ny); return; }
      goal = (spec.axis === "y" ? ny : nx) * last;
      goal = Math.min(last, Math.max(0, goal));
    },
    tick(dt) {
      if (shown === goal) return false;
      const k = 1 - Math.exp(-dt / (spec.smoothMs ?? 80));
      shown += (goal - shown) * k;
      if (Math.abs(goal - shown) < 0.01) shown = goal;
      emit();
      return shown !== goal;
    },
    refresh() {
      if (env.reducedMotion) { shown = goal = poster; prev = null; emit(); }
    },
  };
}
