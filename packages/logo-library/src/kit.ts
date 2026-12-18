// Small drawing helpers. Each returns a string of SVG; numbers are
// rounded to two places so the files stay short.
export type P = [number, number];

export const n = (v: number): string => String(Math.round(v * 100) / 100);
export const rad = (deg: number): number => deg * Math.PI / 180;
export const pt = (p: P): string => `${n(p[0])} ${n(p[1])}`;
export const polar = (cx: number, cy: number, r: number, deg: number): P =>
  [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

export const path = (d: string, fill: string, extra = ""): string =>
  `<path d="${d}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;
export const stroke = (d: string, c: string, w: number, extra = ""):
  string => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}"`
  + ` stroke-linecap="round" stroke-linejoin="round" pathLength="1"`
  + `${extra ? ` ${extra}` : ""}/>`;
export const poly = (pts: P[], fill: string, extra = ""): string =>
  path(`M${pts.map(pt).join("L")}Z`, fill, extra);
export const circle = (cx: number, cy: number, r: number, fill: string,
  extra = ""): string => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"`
  + ` fill="${fill}"${extra ? ` ${extra}` : ""}/>`;
export const ring = (cx: number, cy: number, r: number, w: number,
  c: string, extra = ""): string => `<circle cx="${n(cx)}" cy="${n(cy)}" `
  + `r="${n(r)}" fill="none" stroke="${c}" stroke-width="${n(w)}"`
  + `${extra ? ` ${extra}` : ""}/>`;
export const line = (a: P, b: P, w: number, c: string, extra = ""):
  string => stroke(`M${pt(a)}L${pt(b)}`, c, w, extra);
export const rect = (x: number, y: number, w: number, h: number,
  r: number, fill: string, extra = ""): string => `<rect x="${n(x)}" `
  + `y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" `
  + `fill="${fill}"${extra ? ` ${extra}` : ""}/>`;

/** A part that the load motion moves; `i` orders the delay. */
export const part = (i: number, inner: string): string =>
  `<g class="a" style="--i:${i}">${inner}</g>`;

/** `count` copies of `make(k)` turned about (cx, cy), start degrees. */
export function spin(count: number, cx: number, cy: number,
  make: (k: number) => string, start = 0): string {
  let out = "";
  for (let k = 0; k < count; k++) {
    const a = start + (360 / count) * k;
    out += part(k, `<g transform="rotate(${n(a)} ${n(cx)} ${n(cy)})">`
      + `${make(k)}</g>`);
  }
  return out;
}

/** A linear gradient in defs and the fill that points to it. */
export function grad(id: string, a: string, b: string, x2 = 1, y2 = 1):
  { defs: string; fill: string } {
  return { fill: `url(#${id})`, defs: `<defs><linearGradient id="${id}" `
    + `x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" `
    + `stop-color="${a}"/><stop offset="1" stop-color="${b}"/>`
    + "</linearGradient></defs>" };
}

/** A leaf: two curves from (0,0) up to (0,-len), `w` wide at most. */
export const leafD = (len: number, w: number): string =>
  `M0 0C${n(w)} ${n(-len * 0.25)} ${n(w)} ${n(-len * 0.75)} 0 ${n(-len)}`
  + `C${n(-w)} ${n(-len * 0.75)} ${n(-w)} ${n(-len * 0.25)} 0 0Z`;

/** A point of a Catmull-Rom spline through `pts` (t in 0..1). */
function spline(pts: P[], t: number): P {
  const n = pts.length - 1, f = Math.min(n - 1e-9, t * n);
  const i = Math.floor(f), u = f - i;
  const p = (k: number) => pts[Math.max(0, Math.min(n, k))]!;
  const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const c = (a: number, b: number, c2: number, d: number) => 0.5 * (2 * b
    + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b
    - 3 * c2 + d) * u * u * u);
  return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
}

/** A brush stroke: a smooth line through `pts` as a filled shape whose
 * width follows `w(t)` (0..1 along the line): thin ends, a full belly. */
export function brush(pts: P[], w: (t: number) => number, fill: string,
  extra = "", steps = 60): string {
  const mid: P[] = [];
  for (let i = 0; i <= steps; i++) mid.push(spline(pts, i / steps));
  const left: P[] = [], right: P[] = [];
  mid.forEach((p, i) => {
    const a = mid[Math.max(0, i - 1)]!, b = mid[Math.min(steps, i + 1)]!;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const h = w(i / steps) / 2;
    left.push([p[0] + nx * h, p[1] + ny * h]);
    right.push([p[0] - nx * h, p[1] - ny * h]);
  });
  return path(`M${[...left, ...right.reverse()].map(pt).join("L")}Z`, fill,
    extra);
}

/** A width profile: thin at both ends, fullest at `at`, `max` wide. */
export const belly = (max: number, at = 0.5, min = 0.6) => (t: number):
  number => min + (max - min) * Math.sin(Math.PI * (t < at ? t / at / 2
  : 0.5 + (t - at) / (1 - at) / 2)) ** 1.4;
