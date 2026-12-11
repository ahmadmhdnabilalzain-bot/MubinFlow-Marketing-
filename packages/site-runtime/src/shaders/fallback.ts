// The still forms: a CSS gradient and an SVG picture, both made from
// the spec's stops, and the tier choice for a browser.
import type { Env } from "../capabilities";
import { type Fallback, type ShaderSpec, type ShaderTier } from "./types";

export const fallbackCss = (f: Fallback): string =>
  `linear-gradient(${f.angle}deg, ${f.stops.join(", ")})`;

// A picture for places CSS cannot reach: an <img> poster, or a social
// card. It is a data URI with no network use.
export function fallbackSvg(f: Fallback): string {
  const n = Math.max(1, f.stops.length - 1);
  const stops = f.stops.map((c, i) =>
    `<stop offset="${Math.round((i / n) * 100)}%" stop-color="${c}"/>`)
    .join("");
  const a = ((f.angle - 90) * Math.PI) / 180;
  const x = Math.cos(a) / 2, y = Math.sin(a) / 2;
  const at = (v: number) => (0.5 + v).toFixed(3);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" ` +
    `height="360" viewBox="0 0 640 360"><defs><linearGradient id="g" ` +
    `x1="${at(-x)}" y1="${at(-y)}" x2="${at(x)}" y2="${at(y)}">` +
    `${stops}</linearGradient></defs><rect width="640" height="360" ` +
    `fill="url(#g)"/></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Phone tier: touch screens, narrow screens and low-memory devices.
export function tierFor(env: Env): ShaderTier {
  return env.coarsePointer || env.width < 700 || env.lowMemory ?
    "phone" : "full";
}

export const specFallback = (s: ShaderSpec): string => fallbackCss(s.fallback);
