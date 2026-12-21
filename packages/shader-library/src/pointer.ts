// The pointer of a shader page: where it is over the canvas and how
// strongly the shader should lean toward it. `follow` leans while the
// pointer is over the block and lets go when it leaves; `hold` keeps
// leaning at the last place. A touch has no hover: a tap leans at the
// tapped place and lets go after HOLD_TOUCH_MS. Nothing is read until
// an event arrives; reduced motion never builds one (runtime.ts).
export type PointerMode = "off" | "follow" | "hold";
export const POINTER_MODES: readonly PointerMode[] =
  ["off", "follow", "hold"];
export const HOLD_TOUCH_MS = 1600;

/** Place over the canvas, 0..1 from the top left, and strength 0..1. */
export type PointerSample = { x: number; y: number; k: number };
export type PointerFeed = {
  /** The smoothed pointer at `nowMs` (call once a frame). */
  sample: (nowMs: number) => PointerSample;
  dispose: () => void;
};
type Ev = { clientX: number; clientY: number; pointerType: string };

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export function createPointerFeed(on: EventTarget,
  rect: () => { left: number; top: number; width: number; height: number },
  mode: PointerMode): PointerFeed {
  let x = 0.5, y = 0.5, sx = 0.5, sy = 0.5, k = 0, goal = 0;
  let last = -1, touchUntil = 0, touching = false;
  const place = (e: Ev): void => {
    const r = rect();
    if (!(r.width > 0 && r.height > 0)) return;
    x = clamp01((e.clientX - r.left) / r.width);
    y = clamp01((e.clientY - r.top) / r.height);
  };
  const move = (e: Ev): void => { place(e); goal = 1; };
  const down = (e: Ev): void => {
    move(e);
    if (e.pointerType === "touch") {
      touching = true; touchUntil = -1; // armed on the next sample
    }
  };
  const leave = (e: Ev): void => {
    if (e.pointerType === "touch") return;
    if (mode === "follow") goal = 0;
  };
  const types: [string, EventListener][] = [["pointermove", move],
    ["pointerdown", down], ["pointerleave", leave]] as never;
  for (const [t, f] of types) on.addEventListener(t, f);
  return {
    sample(now) {
      const dt = last < 0 ? 0 : Math.max(0, now - last);
      last = now;
      if (touching && touchUntil < 0) touchUntil = now + HOLD_TOUCH_MS;
      if (touching && touchUntil > 0 && now >= touchUntil) {
        touching = false; touchUntil = 0; goal = 0;
      }
      k += (goal - k) * (1 - Math.exp(-dt / 220));
      const f = 1 - Math.exp(-dt / 90);
      sx += (x - sx) * f; sy += (y - sy) * f;
      return { x: sx, y: sy, k: k < 0.001 ? 0 : k };
    },
    dispose() { for (const [t, f] of types) on.removeEventListener(t, f); },
  };
}
