// A tiny scrubbable timeline: tweens on plain objects, no library.
// seek(t) is a pure function of t, so scroll can run it both ways.
const pow = (n) => ({
  in: (p) => p ** n,
  out: (p) => 1 - (1 - p) ** n,
  inOut: (p) => (p < 0.5 ? 0.5 * (2 * p) ** n
    : 1 - 0.5 * (2 * (1 - p)) ** n),
});
const back = (s) => (p) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;
export const EASE = {
  none: (p) => p,
  'power2.in': pow(2).in, 'power2.out': pow(2).out,
  'power2.inOut': pow(2).inOut, 'power3.out': pow(3).out,
  'power3.inOut': pow(3).inOut, 'power4.in': pow(4).in,
  'expo.out': (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  'sine.inOut': (p) => -(Math.cos(Math.PI * p) - 1) / 2,
  'back.out(2)': back(2), 'back.out(2.2)': back(2.2),
  bump: (p) => Math.sin(Math.PI * p),
};

export class Timeline {
  constructor() { this.tweens = []; this.dur = 0; this.t = -1; }

  // Tween obj[key] from -> to between `at` and `at + duration`.
  fromTo(obj, from, to, at) {
    const { duration, ease = 'none', ...rest } = to;
    const keys = Object.keys(rest);
    this.tweens.push({ obj, from, to: rest, keys, at, duration,
      f: EASE[ease] });
    this.dur = Math.max(this.dur, at + duration);
    return this;
  }

  // Hold the end of the timeline open until `t`.
  pad(t) { this.dur = Math.max(this.dur, t); return this; }

  // Order by start; the first tween of each property owns the rest state.
  build() {
    this.tweens.sort((a, b) => a.at - b.at);
    const seen = new Map();
    this.tweens.forEach((w) => {
      w.first = w.keys.filter((k) => {
        const id = seen.get(w.obj) || new Set();
        seen.set(w.obj, id);
        const fresh = !id.has(k); id.add(k); return fresh;
      });
    });
    return this;
  }

  seek(t) {
    for (const w of this.tweens) {
      if (t < w.at) { w.first.forEach((k) => { w.obj[k] = w.from[k]; });
        continue; }
      const p = Math.min(1, (t - w.at) / w.duration);
      const e = w.f(p);
      for (const k of w.keys) {
        w.obj[k] = w.from[k] + (w.to[k] - w.from[k]) * e;
      }
    }
    this.t = t;
  }
}
