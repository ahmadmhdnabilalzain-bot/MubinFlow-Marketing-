// Squircle clip: a superellipse corner (smoother than a round corner)
// as a CSS polygon(), so any box can wear it with clip-path. The
// polygon is computed for the box's own size and rebuilt on resize.
export interface SquircleOptions { radius?: number; n?: number; steps?: number }

/** The top-left corner, from the left edge round to the top edge. */
function corner(r: number, n: number, steps: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * (Math.PI / 2);
    const x = Math.cos(t) ** (2 / n), y = Math.sin(t) ** (2 / n);
    pts.push([r - r * x, r - r * y]);
  }
  return pts;
}

/** Outline points of a w by h squircle, clockwise from the left edge. */
export function squirclePoints(w: number, h: number,
  o: SquircleOptions = {}): [number, number][] {
  const r = Math.max(0, Math.min(o.radius ?? Math.min(w, h) * 0.28,
    w / 2, h / 2));
  const c = corner(r, o.n ?? 4, o.steps ?? 12);
  const rev = [...c].reverse();
  return [
    ...c,
    ...rev.map(([x, y]): [number, number] => [w - x, y]),
    ...c.map(([x, y]): [number, number] => [w - x, h - y]),
    ...rev.map(([x, y]): [number, number] => [x, h - y]),
  ];
}

export function squirclePath(w: number, h: number,
  o: SquircleOptions = {}): string {
  const f = (v: number): string => `${Math.round(v * 100) / 100}px`;
  return "polygon(" + squirclePoints(w, h, o)
    .map(([x, y]) => `${f(x)} ${f(y)}`).join(", ") + ")";
}

export interface Squircle { dispose: () => void }

export function mountSquircle(el: HTMLElement,
  o: SquircleOptions = {}): Squircle {
  const apply = (): void => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      el.style.clipPath = squirclePath(r.width, r.height, o);
    }
  };
  apply();
  const ro = typeof ResizeObserver === "undefined" ? null :
    new ResizeObserver(apply);
  ro?.observe(el);
  return { dispose: () => { ro?.disconnect(); el.style.clipPath = ""; } };
}
