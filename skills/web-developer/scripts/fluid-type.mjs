// Builds a fluid clamp() font size and checks it against WCAG 1.4.4.
// Usage: node fluid-type.mjs <minPx> <maxPx> <minVw> <maxVw>
import { fileURLToPath } from 'node:url';

const round = (n) => Math.round(n * 1000) / 1000;

export function fluid(minPx, maxPx, minVw, maxVw) {
  if (![minPx, maxPx, minVw, maxVw].every(Number.isFinite)) {
    throw new Error('all four values must be numbers');
  }
  if (minVw >= maxVw) throw new Error('minVw must be below maxVw');
  if (minPx > maxPx) throw new Error('minPx must not exceed maxPx');
  const slope = (maxPx - minPx) / (maxVw - minVw);
  const base = minPx - slope * minVw;
  const css = `clamp(${round(minPx / 16)}rem, ${round(base / 16)}rem + `
    + `${round(slope * 100)}vw, ${round(maxPx / 16)}rem)`;
  return { css, slope, base, ratio: maxPx / minPx };
}

// Page zoom scales rem and vw alike, so the risk is the ratio of the
// ends: a size that only grows with vw cannot be doubled by the user.
// Keep the rem part in the middle term and the ratio at or below 2.5.
export function check(minPx, maxPx, minVw, maxVw) {
  const r = fluid(minPx, maxPx, minVw, maxVw);
  const fails = [];
  if (r.ratio > 2.5) fails.push('max is more than 2.5 times min');
  if (r.base <= 0) fails.push('no rem part: text ignores user size');
  return { ...r, ok: fails.length === 0, fails };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [a, b, c, d] = process.argv.slice(2).map(Number);
  const r = check(a, b, c, d);
  console.log(r.css);
  console.log(r.ok ? 'ok' : `fail: ${r.fails.join('; ')}`);
  process.exit(r.ok ? 0 : 1);
}
