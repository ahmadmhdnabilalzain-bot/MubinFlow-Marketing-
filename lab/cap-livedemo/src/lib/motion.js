// Motion policy: one place decides whether anything animates.
// Reduced motion or a weak device gets the same UI, state to state,
// with no interpolation (the "lite" path).

const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

export function isLite() {
  const weak = (navigator.hardwareConcurrency || 8) <= 2
    || (navigator.deviceMemory || 8) <= 2;
  const forced = new URLSearchParams(location.search).get('lite') === '1';
  return mq.matches || weak || forced;
}

export const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * Tween a number (or array of numbers) from -> to over ms.
 * Calls step(value) every frame. Returns a cancel function.
 * In lite mode it jumps straight to the end.
 */
export function tween(from, to, ms, step) {
  if (isLite() || ms <= 0) { step(to); return () => {}; }
  const t0 = performance.now();
  let raf = 0;
  const frame = (now) => {
    const t = Math.min(1, (now - t0) / ms);
    step(mix(from, to, easeOut(t)));
    if (t < 1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

function mix(a, b, t) {
  if (Array.isArray(a)) return a.map((v, i) => v + (b[i] - v) * t);
  return a + (b - a) * t;
}

/** FLIP: remember boxes, change the DOM, then glide to the new place. */
export function flip(nodes, change) {
  const before = new Map(nodes.map((n) => [n, n.getBoundingClientRect()]));
  change();
  if (isLite()) return;
  for (const [node, a] of before) {
    const b = node.getBoundingClientRect();
    const dx = a.left - b.left;
    const dy = a.top - b.top;
    if (!dx && !dy) continue;
    node.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` },
        { transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}
