// The static poster: the instrument drawn as SVG, no script needed.
import { RINGS, nodePositions } from '../src/shared/layout.js';

const TILT = 0.42;
const f = (n) => n.toFixed(1);

function glyph(k, x, y) {
  const s = 0.19;
  if (k === 0) return `<path d="M${f(x)} ${f(y - s * 1.3)}L${f(x + s)} ` +
    `${f(y)}L${f(x)} ${f(y + s * 1.3)}L${f(x - s)} ${f(y)}Z"/>`;
  if (k === 1) return `<rect x="${f(x - s)}" y="${f(y - s)}" ` +
    `width="${f(s * 2)}" height="${f(s * 2)}"/>`;
  if (k === 2) return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}"` +
    ' class="ring"/>';
  return `<path d="M${f(x)} ${f(y - s * 1.2)}L${f(x + s * 1.1)} ` +
    `${f(y + s)}L${f(x - s * 1.1)} ${f(y + s)}Z"/>`;
}

export function posterSvg(label) {
  const tracks = RINGS.map((r) => `<ellipse rx="${r.r}" ry="` +
    `${f(r.r * TILT)}"/>`).join('');
  const nodes = RINGS.map((r, k) => nodePositions(r, 0)
    .map(([x, y]) => glyph(k, x, y * TILT)).join('')).join('');
  const ticks = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2;
    const r0 = 6.5, r1 = i % 8 ? 6.7 : 6.95;
    return `M${f(Math.cos(a) * r0)} ${f(Math.sin(a) * r0 * TILT)}L` +
      `${f(Math.cos(a) * r1)} ${f(Math.sin(a) * r1 * TILT)}`;
  }).join('');
  return `<svg class="poster-svg" viewBox="-7.4 -3.4 14.8 6.8" ` +
    `role="img" aria-label="${label}" preserveAspectRatio=` +
    `"xMidYMid meet"><g class="tracks">${tracks}</g>` +
    `<path class="ticks" d="${ticks}"/><g class="nodes">${nodes}</g>` +
    '<rect class="core" x="-0.35" y="-0.35" width="0.7" height="0.7" ' +
    'transform="rotate(45)"/></svg>';
}
