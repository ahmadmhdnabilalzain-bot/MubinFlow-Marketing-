// Entrance and exit choreography for page text. One word at a time,
// rising out of a clip, then the small print and hairlines follow.
import { animate, stagger } from 'motion';

const ease = [0.16, 0.8, 0.1, 1];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** @param {ParentNode} [root]
 * Wraps each word of [data-split] in a clip so it can rise into view. */
export function splitWords(root = document) {
  root.querySelectorAll('[data-split]:not([data-done])').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const o = document.createElement('span');
      o.className = 'w';
      const n = document.createElement('span');
      n.className = 'wi';
      n.textContent = w;
      o.append(n);
      el.append(o, i < words.length - 1 ? ' ' : '');
    });
    el.dataset.done = '';
  });
}

/** Play the entrance for everything inside root.
 * @param {ParentNode} [root] */
export function enter(root = document) {
  splitWords(root);
  document.documentElement.classList.add('ready');
  if (reduce()) return Promise.resolve();
  const words = root.querySelectorAll('.wi');
  const fades = root.querySelectorAll('.fade');
  const lines = root.querySelectorAll('.rule');
  animate(words, { y: ['112%', '0%'] },
    { duration: 1.0, delay: stagger(0.07, { startDelay: 0.15 }), ease });
  animate(lines, { scaleX: [0, 1] },
    { duration: 1.1, delay: stagger(0.08, { startDelay: 0.3 }), ease });
  return animate(fades, { opacity: [0, 1], y: [18, 0] },
    { duration: 0.8, delay: stagger(0.08, { startDelay: 0.45 }), ease })
    .finished;
}

/** Play the exit; resolves when the old page text is gone.
 * @param {ParentNode} [root] */
export function leave(root = document) {
  if (reduce()) return Promise.resolve();
  const words = root.querySelectorAll('.wi');
  const rest = root.querySelectorAll('.fade, .rule');
  animate(rest, { opacity: 0 }, { duration: 0.25, ease });
  return animate(words, { y: ['0%', '-112%'] },
    { duration: 0.45, delay: stagger(0.03), ease }).finished;
}
