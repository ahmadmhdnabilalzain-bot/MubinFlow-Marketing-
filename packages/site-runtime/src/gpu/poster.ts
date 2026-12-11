// The poster rung: the field frozen as an SVG, drawn from the same
// rules and a seeded random source, so it is identical every build.
// It is written into the HTML, so it paints first and is the floor.
import { MEMBRANE, hash, isSalt } from "./sim";

export interface PosterOptions {
  width?: number;
  height?: number;
  rtl?: boolean;
  dots?: number;
}

const FRESH = "#73f2ff", RAW = "#4d9ed1", SALT = "#f2a84d";

export function posterSvg(o: PosterOptions = {}): string {
  const w = o.width ?? 1600, h = o.height ?? 900, n = o.dots ?? 520;
  const aspect = w / h, mem = MEMBRANE * aspect;
  const px = (x: number) => (w / 2 + (x / aspect) * (w / 2)).toFixed(1);
  const py = (y: number) => (h / 2 - y * (h / 2)).toFixed(1);
  const dots: string[] = [];
  for (let i = 0; i < n; i++) {
    const salt = isSalt(i), r = hash(i * 5 + 1);
    const hi = salt ? mem : aspect;
    let x = -aspect + r * (hi + aspect);
    let y = hash(i * 5 + 2) * 2 - 1;
    if (salt && x > mem - 0.12) y = (hash(i) > 0.5 ? 1 : -1) *
      (0.2 + hash(i * 5 + 3) * 0.8);
    if (salt && x > mem - 0.05) x = mem - hash(i * 5 + 4) * 0.02;
    const col = salt ? SALT : x > mem ? FRESH : RAW;
    const rad = (salt ? 3.4 : 2.6) * (0.7 + hash(i * 5 + 4) * 0.6);
    dots.push(`<circle cx="${px(x)}" cy="${py(y)}" r="${rad.toFixed(1)}" ` +
      `fill="${col}" opacity="${(0.35 + hash(i * 5 + 3) * 0.5).toFixed(2)}"/>`);
  }
  const mx = px(mem);
  const flip = o.rtl ? ` transform="translate(${w} 0) scale(-1 1)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ` +
    `preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
    `focusable="false"><g${flip}><line x1="${mx}" x2="${mx}" y1="0" ` +
    `y2="${h}" stroke="#bfefff" stroke-opacity="0.35" stroke-width="2"/>` +
    `${dots.join("")}</g></svg>`;
}

export const posterDataUri = (o?: PosterOptions): string =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(posterSvg(o));
