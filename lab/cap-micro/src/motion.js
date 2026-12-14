// Shared motion helpers: reduced-motion check, spring configs.
import { animate } from 'motion';

export { animate };

// Spring configs for Motion. Match the CSS linear() tokens.
export const SPRING = {
  snap: { type: 'spring', stiffness: 520, damping: 34 },
  soft: { type: 'spring', stiffness: 260, damping: 26 },
  pop: { type: 'spring', stiffness: 700, damping: 22 },
};

const mq = matchMedia('(prefers-reduced-motion: reduce)');

// True when the visitor asked for less motion, or the demo forces it.
export function reduced() {
  const forced = document.documentElement.dataset.motion;
  if (forced) return forced === 'reduced';
  return mq.matches;
}

// Run a spring only when movement is allowed; otherwise jump.
export function move(el, keyframes, spring = SPRING.snap) {
  if (reduced()) {
    const end = {};
    for (const [k, v] of Object.entries(keyframes)) {
      end[k] = Array.isArray(v) ? v[v.length - 1] : v;
    }
    return animate(el, end, { duration: 0 });
  }
  return animate(el, keyframes, spring);
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
