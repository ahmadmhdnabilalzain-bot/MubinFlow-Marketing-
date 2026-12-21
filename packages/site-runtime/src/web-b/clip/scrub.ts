// Scroll or click to clip time. The clip never plays by itself: its
// time is set from the scroll position (exactly progress times the
// length) or walked toward an end by a click. A paused action is
// evaluated at its own time, so a seek is one mixer update of zero.
import type { AnimationAction, AnimationClip, AnimationMixer } from "three";

export const TRIGGERS = ["scroll", "click"] as const;
export type Trigger = (typeof TRIGGERS)[number];
export type TriggerCheck =
  | { ok: true; trigger: Trigger } | { ok: false; reason: string };

export function checkTrigger(t: string | undefined): TriggerCheck {
  if (t === "scroll" || t === "click") return { ok: true, trigger: t };
  if (t === undefined) {
    return { ok: false, reason: "a trigger is needed: scroll or click" };
  }
  if (/^(load|auto|autoplay|ready|mount)$/i.test(t)) {
    return { ok: false, reason: `a clip never starts on ${t}; use scroll ` +
      "or click" };
  }
  return { ok: false, reason: `unknown trigger ${t}; use scroll or click` };
}

export const clamp01 = (x: number): number =>
  Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0;
export const progressToTime = (p: number, duration: number): number =>
  clamp01(p) * duration;

export interface Box { top: number; height: number }
// "pin": a tall section whose child sticks; 0 when its top reaches the
// top of the view, 1 when its bottom reaches the bottom of the view.
// "pass": 0 as the block enters at the bottom, 1 as it leaves the top.
export function scrollProgress(box: Box, vh: number,
  mode: "pin" | "pass" = "pin"): number {
  if (mode === "pass") return clamp01((vh - box.top) / (vh + box.height));
  return clamp01(-box.top / Math.max(1, box.height - vh));
}

export interface Scrub {
  readonly mixer: AnimationMixer;
  readonly duration: number;
  time(): number; progress(): number; target(): number;
  seek(p: number): number;     // set progress now; returns the clip time
  click(): number;             // flip the goal between the ends
  step(dt: number): number;    // walk toward the goal at real speed
  dispose(): void;
}
export interface ScrubOptions { still?: boolean }

export function createScrub(mixer: AnimationMixer, clip: AnimationClip,
  o: ScrubOptions = {}): Scrub {
  const action: AnimationAction = mixer.clipAction(clip);
  action.play();
  action.paused = true;
  let p = 0, goal = 0;
  const seek = (q: number): number => {
    p = o.still ? 0 : clamp01(q);
    action.time = progressToTime(p, clip.duration);
    mixer.update(0);
    return action.time;
  };
  seek(0);                                  // frame zero, never a start
  return {
    mixer, duration: clip.duration, time: () => action.time,
    progress: () => p, target: () => goal, seek,
    click: () => { goal = goal < 0.5 ? 1 : 0; return goal; },
    step: (dt) => {
      if (o.still || p === goal) return action.time;
      const d = Math.max(0, dt) / clip.duration;
      return seek(goal > p ? Math.min(goal, p + d) : Math.max(goal, p - d));
    },
    dispose: () => { action.stop(); mixer.uncacheAction(clip); },
  };
}
