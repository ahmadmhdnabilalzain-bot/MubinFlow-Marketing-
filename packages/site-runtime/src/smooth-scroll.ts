// Smooth scroll with Lenis (MIT). It keeps the native scroll position,
// so find, anchors and the keyboard still work. Off for reduced motion
// and for touch screens, and it follows the setting if it changes.
import { smoothScrollAllowed, type Env } from "./capabilities";

export interface Smooth { active: boolean; stop: () => void }

export async function startSmoothScroll(
  env: Env, win: Window = window,
): Promise<Smooth> {
  let lenis: { destroy: () => void } | null = null;
  let gone = false;
  const start = async () => {
    if (lenis || !smoothScrollAllowed(env)) return;
    const { default: Lenis } = await import("lenis");
    if (lenis || gone || !smoothScrollAllowed(env)) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.1 });
    win.document.documentElement.dataset.smooth = "on";
  };
  const stop = () => {
    lenis?.destroy();
    lenis = null;
    delete win.document.documentElement.dataset.smooth;
  };
  const mq = win.matchMedia("(prefers-reduced-motion: reduce)");
  const onChange = () => {
    env.reducedMotion = mq.matches;
    if (mq.matches) stop(); else void start();
  };
  mq.addEventListener("change", onChange);
  await start();
  return {
    get active() { return lenis !== null; },
    stop: () => { gone = true;
      mq.removeEventListener("change", onChange); stop(); },
  };
}
