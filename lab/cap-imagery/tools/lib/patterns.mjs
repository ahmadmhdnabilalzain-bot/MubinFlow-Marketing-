// Seeded generative SVG grounds. Same seed, same file.
import { rng } from './rng.mjs';
import { noise2, fbm } from './noise.mjs';

const svg = (w, h, bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" ` +
  `viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
  `<rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
const f1 = (n) => n.toFixed(1);

// Concentric contour rings bent by noise: topographic, calm.
export function contours({ w, h, seed, bg, ink, rings = 46 }) {
  const n = noise2(seed), r = rng(seed + 1);
  const [cx, cy] = [w * (0.3 + r() * 0.4), h * (0.3 + r() * 0.4)];
  let d = '';
  for (let k = 1; k <= rings; k++) {
    const rad = k * (Math.max(w, h) / rings) * 0.9;
    const pts = [];
    for (let a = 0; a <= 360; a += 3) {
      const t = (a * Math.PI) / 180;
      const warp = (fbm(n, Math.cos(t) * 1.2 + k * 0.05,
        Math.sin(t) * 1.2 + k * 0.05) - 0.5) * rad * 0.5;
      pts.push(`${f1(cx + Math.cos(t) * (rad + warp))},` +
        `${f1(cy + Math.sin(t) * (rad + warp))}`);
    }
    d += `<polygon points="${pts.join(' ')}"/>`;
  }
  return svg(w, h, bg, `<g fill="none" stroke="${ink}" ` +
    `stroke-width="1.1" opacity=".75">${d}</g>`);
}

// Flow field: short strokes that follow a noise angle, long and dense.
export function flow({ w, h, seed, bg, ink, accent, count = 1100 }) {
  const n = noise2(seed), r = rng(seed + 2);
  let d = '';
  for (let i = 0; i < count; i++) {
    let [x, y] = [r() * w, r() * h];
    let p = `M${f1(x)} ${f1(y)}`;
    for (let s = 0; s < 18; s++) {
      const a = fbm(n, x / 260, y / 260) * Math.PI * 4;
      x += Math.cos(a) * 7; y += Math.sin(a) * 7;
      p += `L${f1(x)} ${f1(y)}`;
    }
    const c = i % 29 === 0 ? accent : ink;
    d += `<path d="${p}" stroke="${c}" opacity="${c === accent ? 1 : 0.5}"/>`;
  }
  return svg(w, h, bg, `<g fill="none" stroke-width="1.2" ` +
    `stroke-linecap="round">${d}</g>`);
}

// Guilloche: banknote-style rosette from two summed sine radii.
export function guilloche({ w, h, seed, bg, ink, lines = 64 }) {
  const r = rng(seed);
  const [a, b] = [5 + Math.floor(r() * 6), 9 + Math.floor(r() * 9)];
  const [cx, cy] = [w / 2, h / 2], R = Math.min(w, h) * 0.46;
  let d = '';
  for (let k = 0; k < lines; k++) {
    const ph = (k / lines) * Math.PI * 2, pts = [];
    for (let t = 0; t <= 720; t += 3) {
      const u = (t * Math.PI) / 180;
      const rad = R * (0.62 + 0.2 * Math.sin(a * u + ph) +
        0.12 * Math.sin(b * u - ph));
      pts.push(`${f1(cx + rad * Math.cos(u))},${f1(cy + rad * Math.sin(u))}`);
    }
    d += `<polyline points="${pts.join(' ')}"/>`;
  }
  return svg(w, h, bg, `<g fill="none" stroke="${ink}" ` +
    `stroke-width=".7" opacity=".6">${d}</g>`);
}

// Dot grid whose radius rides a noise surface: a halftone terrain.
export function dotfield({ w, h, seed, bg, ink, accent, cell = 18 }) {
  const n = noise2(seed);
  let d = '';
  for (let y = cell / 2; y < h; y += cell) {
    for (let x = cell / 2; x < w; x += cell) {
      const v = fbm(n, x / 300, y / 300, 4);
      const rad = Math.max(0, (v - 0.3) * cell * 1.3);
      if (rad < 0.6) continue;
      const c = v > 0.62 ? accent : ink;
      d += `<circle cx="${x}" cy="${y}" r="${f1(rad)}" fill="${c}"/>`;
    }
  }
  return svg(w, h, bg, d);
}
