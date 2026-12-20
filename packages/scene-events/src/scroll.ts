// Scroll in view (progress of the element's pass through the viewport)
// and while scrolling (a level that rises with scroll speed and falls
// back when the scrolling stops). Reduced motion holds a fixed value.
import { clamp01, writeRanges, type SceneTarget } from "./ease";
import type { Binding, Env, ScrollInViewSpec,
  WhileScrollingSpec } from "./types";

export interface ScrollInView extends Binding {
  /** `top` and `height` of the element, `vh` the viewport height. */
  measure(top: number, height: number, vh: number): void;
  readonly progress: number;
}

export function createScrollInView(target: SceneTarget,
  spec: ScrollInViewSpec, env: Env): ScrollInView {
  let p = 0;
  const put = () => writeRanges(target, spec.params,
    env.reducedMotion ? 1 : p);
  put();
  return {
    get progress() { return p; },
    measure(top, height, vh) {
      const s = spec.start ?? 1, e = spec.end ?? 0;
      const run = (s - e) * vh + height;
      p = run <= 0 ? 1 : clamp01((s * vh - top) / run);
      put();
    },
    tick: () => false,
    refresh: put,
  };
}

export interface WhileScrolling extends Binding {
  scroll(y: number, nowMs: number): void;
  readonly level: number;
}

export function createWhileScrolling(target: SceneTarget,
  spec: WhileScrollingSpec, env: Env): WhileScrolling {
  let level = 0, lastY: number | null = null, lastT = 0;
  const put = () => writeRanges(target, spec.params, level);
  put();
  return {
    get level() { return level; },
    scroll(y, now) {
      if (env.reducedMotion) { lastY = y; lastT = now; return; }
      if (lastY !== null && now > lastT) {
        const speed = Math.abs(y - lastY) / (now - lastT) * 1000;
        level = Math.max(level, clamp01(speed / (spec.fullSpeed ?? 2000)));
        put();
      }
      lastY = y; lastT = now;
    },
    tick(dt) {
      if (level <= 0) return false;
      level = Math.max(0, level - dt / (spec.settleMs ?? 300));
      put();
      return level > 0;
    },
    refresh() { if (env.reducedMotion) { level = 0; put(); } },
  };
}
