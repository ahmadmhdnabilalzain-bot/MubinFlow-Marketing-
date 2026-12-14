// The instrument: four concentric tracks, one per section of the
// agency. Shared by the 3D scene and the static poster.
export const RINGS = [
  { name: 'leadership', n: 4, r: 1.9, speed: 0.05, phase: 0.4 },
  { name: 'operations', n: 7, r: 3.1, speed: -0.035, phase: 0.1 },
  { name: 'creative', n: 15, r: 4.5, speed: 0.022, phase: 0.0 },
  { name: 'performance', n: 5, r: 5.9, speed: -0.03, phase: 0.7 },
];

export function nodePositions(ring, t = 0) {
  const out = [];
  for (let i = 0; i < ring.n; i++) {
    const a = ring.phase + (i / ring.n) * Math.PI * 2 + ring.speed * t;
    out.push([Math.cos(a) * ring.r, Math.sin(a) * ring.r, a]);
  }
  return out;
}
