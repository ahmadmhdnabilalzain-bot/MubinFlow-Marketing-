import { clamp, lerp, reduced } from './env.js';

/**
 * Velocity-reactive marquee. Each row holds the same content twice;
 * the track shifts by `speed` px/s plus scroll velocity, wrapped by one
 * copy width. Fast scroll speeds it up and skews it; rest eases back.
 */
export function makeMarquee(rows) {
  const state = rows.map((r) => ({
    track: r.querySelector('.track'),
    dir: Number(r.dataset.dir || 1),
    speed: Number(r.dataset.speed || 60),
    x: 0, copy: 1,
  }));
  const measure = () => state.forEach((s) => {
    s.copy = s.track.scrollWidth / 2;
  });
  measure();
  addEventListener('resize', measure);
  let boost = 0;
  return (dt, velocity) => {
    if (reduced) return;
    boost = lerp(boost, velocity, 1 - Math.exp(-dt * 6));
    const skew = clamp(boost * -0.35, -14, 14);
    for (const s of state) {
      s.x += (s.speed + Math.abs(boost) * 38) * s.dir * dt;
      s.x = ((s.x % s.copy) + s.copy) % s.copy;
      s.track.style.transform =
        `translate3d(${-s.x}px,0,0) skewX(${skew}deg)`;
    }
  };
}
