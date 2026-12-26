// Shared motion helpers: reduced-motion check and spring configs.
import { animate } from 'motion';

export { animate };

type Spring = { type: 'spring'; stiffness: number; damping: number };

// Match the linear() spring tokens in tokens.css.
export const SPRING: Record<'snap' | 'soft' | 'pop', Spring> = {
  snap: { type: 'spring', stiffness: 520, damping: 34 },
  soft: { type: 'spring', stiffness: 260, damping: 26 },
  pop: { type: 'spring', stiffness: 700, damping: 22 },
};

const mq = matchMedia('(prefers-reduced-motion: reduce)');

// ?motion=reduced forces the calm path for review shots.
const forced = new URLSearchParams(location.search).get('motion');
if (forced) document.documentElement.dataset.motion = forced;

export function reduced(): boolean {
  const f = document.documentElement.dataset.motion;
  return f ? f === 'reduced' : mq.matches;
}

export const wait = (ms: number) =>
  new Promise<void>((r) => setTimeout(r, ms));

// Run a spring only when movement is allowed; otherwise jump.
export function move(
  el: Element,
  keyframes: Record<string, number | string | Array<number | string>>,
  spring: Spring = SPRING.snap,
) {
  if (!reduced()) return animate(el, keyframes, spring);
  const end: Record<string, number | string> = {};
  for (const [k, v] of Object.entries(keyframes)) {
    end[k] = Array.isArray(v) ? v[v.length - 1] : v;
  }
  return animate(el, end, { duration: 0 });
}
