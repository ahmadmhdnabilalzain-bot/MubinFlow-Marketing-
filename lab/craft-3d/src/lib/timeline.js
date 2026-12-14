// A tiny keyframe timeline. No GSAP: progress p in 0..1 in, values out.
import { MathUtils, Vector3 } from 'three';

export const smooth = (a, b, x) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// keys: [{ at, v: [x, y, z] }] sorted by `at`. Catmull-style ease.
export function sample(keys, p, out = new Vector3()) {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].at) i++;
  const a = keys[i], b = keys[i + 1];
  const t = smooth(a.at, b.at, p);
  return out.set(...a.v).lerp(new Vector3(...b.v), t);
}

// Panel opacities for N sections with overlapping hand-offs. The weights
// always sum to >= 1, so the viewport never shows an empty stage.
export function panelWeights(n, p, overlap = 0.5) {
  const x = p * n, w = [];
  for (let i = 0; i < n; i++) {
    const rise = i === 0 ? 1 : smooth(i - overlap / 2, i + overlap / 2, x);
    const fall = i === n - 1 ? 1
      : 1 - smooth(i + 1 - overlap / 2, i + 1 + overlap / 2, x);
    w.push(Math.min(rise, fall));
  }
  return w;
}

// Scroll progress of the pinned section, 0..1, without any library.
export const scrollProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
};

// Critically damped spring: pointer-driven rotation that settles softly.
export class Spring {
  constructor(value = 0, stiffness = 90, damping = 14) {
    this.x = value; this.v = 0; this.target = value;
    this.k = stiffness; this.d = damping;
  }
  step(dt) {
    const a = (this.target - this.x) * this.k - this.v * this.d;
    this.v += a * dt;
    this.x += this.v * dt;
    return this.x;
  }
}
