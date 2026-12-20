import { setAxes } from './axes.js';
import { clamp, lerp, reduced } from './env.js';

/**
 * A wall of full-width type rows. Every unit (a letter in Latin, a
 * whole word in Arabic) reacts to a pointer "lens": near it the unit is
 * heavy and wide, far from it light and narrow. After the axes change
 * each row is scaled so it still spans the viewport edge to edge.
 *   rows: [{ el: word element, units: [elements] }]
 */
export function makeWall(rows, opts = {}) {
  const { wght = [120, 900], wdth = [62.5, 100], radius = 0.34 } = opts;
  const apply = (units, centres, p) => units.forEach((u, i) => {
    const d = Math.hypot(p.x - centres[i].x, (p.y - centres[i].y) * 0.7);
    const k = reduced ? 0.35 : clamp(1 - d / (radius * innerWidth)) ** 1.5;
    setAxes(u, { wght: Math.round(lerp(wght[0], wght[1], k)),
      wdth: Math.round(lerp(wdth[0], wdth[1], k)) });
  });
  return (pointer) => {
    const p = { x: pointer.x * innerWidth, y: pointer.y * innerHeight };
    const centres = rows.map((r) => r.units.map((u) => {
      const b = u.getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    }));
    rows.forEach((r, i) => apply(r.units, centres[i], p));
    const widths = rows.map((r) => r.el.offsetWidth);
    rows.forEach((r, i) => {
      const s = (r.fit ?? innerWidth) / widths[i];
      r.el.style.transform = `scale(${s.toFixed(4)})`;
    });
  };
}
