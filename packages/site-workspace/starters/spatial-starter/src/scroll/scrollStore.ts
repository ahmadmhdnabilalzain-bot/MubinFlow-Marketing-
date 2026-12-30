// Module 2a: native scroll exposed as a store. The page keeps its own
// scroll; this store republishes progress (0..1) and velocity so the
// camera, the type overlay and the post stack read one source.
import { createStore } from '../store';

export const scrollStore = createStore({ progress: 0, velocity: 0 });

let rafId = 0;
let lastY = 0;
let lastT = 0;

/** Kept for the render loop: the loop reads scroll itself each frame. */
export function setExternalClock(_on: boolean): void {}

export function tickScroll(now: number): void {
  const el = document.documentElement;
  const limit = el.scrollHeight - innerHeight || 1;
  const dt = Math.max(1, now - lastT);
  scrollStore.set({
    progress: Math.min(1, Math.max(0, scrollY / limit)),
    velocity: ((scrollY - lastY) / dt) * 16.7,
  });
  lastY = scrollY;
  lastT = now;
}

/** Start reading scroll. Returns a stop function (call in cleanup). */
export function startScroll(): () => void {
  lastY = scrollY;
  lastT = performance.now();
  const loop = (t: number) => {
    tickScroll(t);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(rafId);
}

/** Reduced motion: same progress signal, no velocity. */
export function startNativeScroll(): () => void {
  const read = () => {
    const el = document.documentElement;
    const limit = el.scrollHeight - innerHeight || 1;
    scrollStore.set({ progress: Math.min(1, scrollY / limit), velocity: 0 });
  };
  addEventListener('scroll', read, { passive: true });
  read();
  return () => removeEventListener('scroll', read);
}

export function scrollToProgress(p: number): void {
  const limit = document.documentElement.scrollHeight - innerHeight;
  scrollTo({ top: p * limit, behavior: 'smooth' });
}
