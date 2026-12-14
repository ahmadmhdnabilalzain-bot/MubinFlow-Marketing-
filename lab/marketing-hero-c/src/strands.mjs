// The 31 strands: one per specialist. Shared by the page build (static
// poster) and the scene (as vertex attributes), so both draw the same.
export const COUNT = 31;

function rnd(i, n) {
  const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function strand(i) {
  const r = (n) => rnd(i, n);
  return {
    s: i / (COUNT - 1),
    a1: 0.16 + 0.34 * r(1), f1: 1.1 + 1.5 * r(2),
    p1: 6.2832 * r(3), v1: 0.22 + 0.3 * r(4),
    a2: 0.05 + 0.13 * r(5), f2: 3.0 + 3.2 * r(6),
    p2: 6.2832 * r(7), v2: -0.25 - 0.3 * r(8),
    z: (r(9) - 0.5) * 1.3, speed: 0.6 + 0.8 * r(10), ph: r(11),
  };
}

const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Flow-space position at time t. x runs along the flow, y across it.
export function strandY(p, x, t, gate, energy = 0.6) {
  const yo = (p.s - 0.5) * 0.95;
  const yc = (p.s - 0.5) * 1.1 * 1.0
    + energy * (p.a1 * Math.sin(p.f1 * x + p.p1 + t * p.v1)
    + p.a2 * Math.sin(p.f2 * x + p.p2 + t * p.v2));
  const w = sstep(gate - 0.45, gate + 0.02, x);
  return yc + (yo - yc) * w;
}
