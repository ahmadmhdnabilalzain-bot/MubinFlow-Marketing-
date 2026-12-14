import { clamp, lerp, reduced } from './env.js';

/**
 * Velocity-reactive marquee. Each row holds the same content twice.
 * `data-dir` is the visual direction: 1 moves left, -1 moves right (use
 * -1 for Arabic rows, which mirror the Latin ones). The offset is kept
 * in [0, copy) so the loop is seamless in both writing directions: an
 * LTR track grows to the right of its box, an RTL track to the left.
 */
export function makeMarquee(rows) {
  const state = rows.map((r) => ({
    track: r.querySelector('.track'),
    v: Number(r.dataset.dir || 1),
    speed: Number(r.dataset.speed || 60),
    rtl: getComputedStyle(r).direction === 'rtl',
    x: 0, copy: 1,
  }));
  const measure = () => state.forEach((s) => {
    s.copy = s.track.scrollWidth / 2 || 1;
  });
  measure();
  addEventListener('resize', measure);
  const offset = (s) => (s.rtl
    ? (s.v < 0 ? s.x : s.copy - s.x)
    : (s.v > 0 ? -s.x : s.x - s.copy));
  let boost = 0;
  return (dt, velocity) => {
    if (reduced) return;
    boost = lerp(boost, velocity, 1 - Math.exp(-dt * 6));
    const skew = clamp(boost * -0.35, -14, 14);
    for (const s of state) {
      s.x = (s.x + (s.speed + Math.abs(boost) * 38) * dt) % s.copy;
      s.track.style.transform =
        `translate3d(${offset(s)}px,0,0) skewX(${skew}deg)`;
    }
  };
}
