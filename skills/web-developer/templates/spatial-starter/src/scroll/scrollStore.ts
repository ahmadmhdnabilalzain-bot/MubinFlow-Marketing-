// Module 2a: Lenis smooth scroll exposed as a store. Lenis owns the
// scrolling; this store republishes progress (0..1) and velocity so the
// camera, the type overlay and the post stack read one source.
import Lenis from 'lenis';
import { createStore } from '../store';

export const scrollStore = createStore({ progress: 0, velocity: 0 });

let lenis: Lenis | null = null;
let rafId = 0;
let external = false;

/** The render loop takes over Lenis's clock: one clock, no drift. */
export function setExternalClock(on: boolean): void {
  external = on;
}

export function tickScroll(now: number): void {
  lenis?.raf(now);
}

function publish(l: Lenis): void {
  const limit = l.limit || 1;
  scrollStore.set({
    progress: Math.min(1, Math.max(0, l.scroll / limit)),
    velocity: l.velocity,
  });
}

/** Start smooth scroll. Returns a stop function (call in cleanup). */
export function startScroll(): () => void {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, autoRaf: false });
  lenis.on('scroll', publish);
  publish(lenis);
  // Until the canvas mounts (or if it never does) Lenis ticks itself.
  const loop = (t: number) => {
    if (!external) lenis?.raf(t);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(rafId);
    lenis?.destroy();
    lenis = null;
  };
}

/** Reduced motion: no Lenis, native scroll, same progress signal. */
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
  if (lenis) lenis.scrollTo(p * limit, { duration: 1.4 });
  else scrollTo({ top: p * limit });
}
