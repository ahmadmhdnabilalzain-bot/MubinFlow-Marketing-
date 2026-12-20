// Appear: the parameters play from their first to their last value
// when the element comes into view. Reduced motion skips to the end.
import { writeRanges, type SceneTarget } from "./ease";
import { createTween } from "./tween";
import type { AppearSpec, Binding, Env } from "./types";

export interface Appear extends Binding {
  inView(visible: boolean): void;
  readonly progress: number;
}

export function createAppear(target: SceneTarget, spec: AppearSpec,
  env: Env): Appear {
  const tw = createTween(0);
  let visible = false, waited = 0, pending = false;
  const put = () => writeRanges(target, spec.params, tw.value);
  put();

  function show(): void {
    if (env.reducedMotion) { tw.jump(1); put(); pending = false; return; }
    waited = 0; pending = true;
  }
  return {
    get progress() { return tw.value; },
    inView(v) {
      if (v === visible) return;
      visible = v;
      if (v) show();
      else if (spec.once === false) { pending = false; tw.jump(0); put(); }
    },
    tick(dt) {
      if (pending) {
        waited += dt;
        if (waited >= (spec.delay ?? 0)) {
          tw.to(1, spec.duration); pending = false;
        }
      }
      const moved = tw.step(dt);
      if (moved) put();
      return pending || tw.busy();
    },
    refresh() { if (visible && env.reducedMotion) show(); },
  };
}
