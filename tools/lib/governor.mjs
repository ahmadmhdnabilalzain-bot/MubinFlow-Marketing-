// The one governor of every real-time effect on a page (rule 5ai):
// frames are asked for here instead of from the browser, so nothing
// draws over 60 a second on a faster screen, and when the device gives
// under 30 every effect steps down (fewer pixels, fewer particles).
import { CLASSES } from './frame-rate.mjs';

const GAP_MS = 1000 / CLASSES.animation.max - 2;
const SLOW_MS = 1000 / CLASSES.animation.min + 1;
const WINDOW = 45;        // frames read before a verdict
const STEP = 0.75;        // each step down keeps this share per side
const FLOOR = 0.25;
const STALL_MS = 500;     // a hidden tab or a stall is not a rate

const fresh = () => ({ share: 1, at: -Infinity, inside: 0, sum: 0, n: 0,
  id: 0 });
let st = fresh();
const pending = new Map();
const listeners = new Set();

function stepDown() {
  if (st.share <= FLOOR) return;
  st.share = Math.max(FLOOR, st.share * STEP);
  for (const f of listeners) f(st.share);
  globalThis.dispatchEvent?.(new Event('resize'));
}

/** Reads one interval between a frame and the one it asked for. */
function read(dt) {
  if (dt <= 0 || dt > STALL_MS) return;
  st.sum += dt; st.n++;
  if (st.n < WINDOW) return;
  const slow = st.sum / st.n > SLOW_MS;
  st.sum = 0; st.n = 0;
  if (slow) stepDown();
}

/** As requestAnimationFrame, at most 60 times a second. */
export function nextFrame(callback, win = globalThis) {
  const handle = ++st.id;
  const ask = (f) => pending.set(handle, [win, win.requestAnimationFrame(f)]);
  const from = st.inside;
  const fire = (now) => {
    const early = now > st.at && now - st.at < GAP_MS;
    if (early) return void ask(fire);
    pending.delete(handle);
    if (now !== st.at) { st.at = now; if (from) read(now - from); }
    st.inside = now;
    try { callback(now); } finally { st.inside = 0; }
  };
  ask(fire);
  return handle;
}

export function stopFrame(handle) {
  const [win, raf] = pending.get(handle) ?? [];
  win?.cancelAnimationFrame(raf);
  pending.delete(handle);
}

/** The share of each side an effect draws now; 1 until a step down. */
export const share = () => st.share;

/** The canvas pixels to one CSS pixel, at most `max`, stepped down. */
export const ratio = (max = 2) => Math.min(
  globalThis.devicePixelRatio || 1, max) * st.share;

/** Told of each step down; returns the way to stop listening. */
export function onStep(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Back to the start (tests). */
export function reset() {
  st = fresh();
  pending.clear();
  listeners.clear();
}
