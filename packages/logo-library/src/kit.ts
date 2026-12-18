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
