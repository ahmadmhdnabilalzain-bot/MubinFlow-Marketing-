// Hover and mouse move. Touch has no hover: the rules say what a touch
// does instead (a tap toggles, or nothing). Reduced motion applies the
// hover state at once and leaves mouse move at rest.
import { ease, lerp, writeRanges, type SceneTarget } from "./ease";
import { createTween } from "./tween";
import type { Binding, Env, HoverSpec, MouseMoveSpec,
  PointerKind } from "./types";

export interface Hover extends Binding {
  enter(kind: PointerKind): void;
  leave(kind: PointerKind): void;
  readonly active: boolean;
  readonly progress: number;
}

export function createHover(target: SceneTarget, spec: HoverSpec,
  env: Env): Hover {
  const tw = createTween(0);
  let active = false;
  const put = () => writeRanges(target, spec.params, tw.value);
  put();
  function go(on: boolean): void {
    active = on;
    if (env.reducedMotion) { tw.jump(on ? 1 : 0); put(); return; }
    tw.to(on ? 1 : 0, spec.duration);
  }
  const ignoresTouch = (k: PointerKind) =>
    k === "touch" && (spec.touch ?? "tap") === "ignore";
  return {
    get active() { return active; },
    get progress() { return tw.value; },
    enter(k) {
      if (ignoresTouch(k)) return;
      if (k === "touch") go(!active); else go(true);
    },
    leave(k) { if (k !== "touch") go(false); },
    tick(dt) { if (tw.step(dt)) put(); return tw.busy(); },
    refresh() { if (env.reducedMotion) go(active); },
  };
}

export interface MouseMove extends Binding {
  /** Place inside the element, 0..1 on each axis. */
  move(nx: number, ny: number, kind: PointerKind): void;
  leave(): void;
  readonly x: number;
  readonly y: number;
}

export function createMouseMove(target: SceneTarget,
  spec: MouseMoveSpec, env: Env): MouseMove {
  let x = 0.5, y = 0.5, gx = 0.5, gy = 0.5;
  const put = () => {
    for (const r of spec.params) {
      const p = r.axis === "x" ? x : y;
      target.setParam(r.param, lerp(r.from, r.to, ease(r.ease, p)));
    }
  };
  put();
  return {
    get x() { return x; }, get y() { return y; },
    move(nx, ny, kind) {
      if (env.reducedMotion) return;
      if (kind === "touch" && (spec.touch ?? "ignore") === "ignore") return;
      gx = nx; gy = ny;
    },
    leave() { gx = 0.5; gy = 0.5; },
    tick(dt) {
      if (x === gx && y === gy) return false;
      const k = 1 - Math.exp(-dt / (spec.smoothMs ?? 120));
      x += (gx - x) * k; y += (gy - y) * k;
      if (Math.abs(gx - x) < 5e-4) x = gx;
      if (Math.abs(gy - y) < 5e-4) y = gy;
      put();
      return x !== gx || y !== gy;
    },
    refresh() { if (env.reducedMotion) { x = gx = 0.5; y = gy = 0.5; put(); } },
  };
}
