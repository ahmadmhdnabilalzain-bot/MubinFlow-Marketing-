// Turns the flat deliverables into particle target positions.
import { CARDS, TONE } from './draw.js';

const TONES = [TONE.dim, TONE.mid, TONE.paper, TONE.mint];
const CODE = [0, 0.33, 0.66, 1];
const WEIGHT = [0.2, 0.5, 1, 1.4];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const PAL = TONES.map(rgb);

function nearest(r, g, b) {
  let best = 0, bd = 1e9;
  for (let k = 0; k < 4; k++) {
    const d = (r - PAL[k][0]) ** 2 + (g - PAL[k][1]) ** 2 +
      (b - PAL[k][2]) ** 2;
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}

function sampleCard(spec) {
  const c = document.createElement('canvas');
  c.width = spec.w; c.height = spec.h;
  const g = c.getContext('2d', { willReadFrequently: true });
  spec.draw(g);
  const px = g.getImageData(0, 0, spec.w, spec.h).data;
  const xs = [], ys = [], tn = [], cum = [];
  let total = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 128) continue;
    const k = nearest(px[i], px[i + 1], px[i + 2]);
    const p = i / 4;
    xs.push(p % spec.w); ys.push((p / spec.w) | 0); tn.push(CODE[k]);
    total += WEIGHT[k]; cum.push(total);
  }
  return { spec, xs, ys, tn, cum, total };
}

function pick(s) {
  const r = Math.random() * s.total;
  let lo = 0, hi = s.cum.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (s.cum[m] < r) lo = m + 1; else hi = m;
  }
  return lo;
}

// Camera frame: right = +x, up = u (faces the lens), depth = d.
export function buildTargets(n, elev, mob) {
  const u = [0, Math.cos(elev), -Math.sin(elev)];
  const d = [0, Math.sin(elev), Math.cos(elev)];
  const S = CARDS.map(sampleCard);
  const T = [0, 1, 2, 3].map(() => new Float32Array(n * 3));
  const tone = new Float32Array(n * 4);
  const FAN = mob ? [
    { x: -0.7, y: 2.4, z: -0.3, yaw: 0.3, s: 0.8 },
    { x: 0.2, y: 0, z: 0.8, yaw: 0, s: 0.8 },
    { x: 0.7, y: -2.4, z: -0.3, yaw: -0.3, s: 0.8 },
  ] : [
    { x: -4.4, y: 0.1, z: -0.4, yaw: 0.4, s: 1 },
    { x: 0, y: -0.2, z: 1.2, yaw: 0, s: 0.92 },
    { x: 4.4, y: 0.1, z: -0.4, yaw: -0.4, s: 1 },
  ];
  for (let i = 0; i < n; i++) {
    for (let t = 0; t < 4; t++) {
      const ci = t < 3 ? t : i % 3;
      const s = S[ci], j = pick(s), sp = s.spec;
      const k = sp.W / sp.w;
      let x = (s.xs[j] + Math.random() - sp.w / 2) * k;
      let y = -(s.ys[j] + Math.random() - sp.h / 2) * k;
      let z = (Math.random() - 0.5) * 0.06;
      if (t === 3) {
        const f = FAN[ci];
        x *= f.s; y *= f.s;
        z += f.z + x * Math.sin(f.yaw) * -1;
        x = x * Math.cos(f.yaw) + f.x; y += f.y;
      }
      const o = i * 3;
      for (let a = 0; a < 3; a++) {
        T[t][o + a] = (a === 0 ? x : 0) + u[a] * y + d[a] * z;
      }
      tone[i * 4 + t] = s.tn[j];
    }
  }
  return { T, tone };
}
