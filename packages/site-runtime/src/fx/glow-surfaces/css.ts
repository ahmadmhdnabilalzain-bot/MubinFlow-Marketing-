// The stylesheet for spotlight and glare cards. The light's alpha is
// capped per theme so the card's text keeps 4.5:1 at the brightest
// point of the glow, in dark and in light.
import { safeAlpha, type Rgb } from "./contrast";

export interface GlowTheme {
  text: Rgb; base: Rgb; glow: Rgb;
  /** the most light the design would like, 0..1 */
  want?: number;
}
const rgb = (c: Rgb, a: number): string =>
  `rgb(${c.map((v) => Math.round(v)).join(" ")} / ${a})`;

// Alpha for the spotlight peak and for the glare band peak.
export function glowAlphas(t: GlowTheme): { spot: number; glare: number } {
  const want = t.want ?? 0.28;
  const spot = safeAlpha(t.text, t.base, t.glow, want);
  return { spot, glare: Math.min(spot, want * 0.8) };
}

export function glowCss(selector: string, t: GlowTheme): string {
  const a = glowAlphas(t), s = selector;
  return [
    `${s}[data-glow="spotlight"]{position:relative;isolation:isolate;` +
      `--spot-x:30%;--spot-y:20%;--spot-on:1;--spot-r:220px}`,
    `${s}[data-glow="spotlight"]::before{content:"";position:absolute;` +
      `inset:0;border-radius:inherit;pointer-events:none;z-index:-1;` +
      `opacity:var(--spot-on);transition:opacity 150ms ease-out;` +
      `background:radial-gradient(var(--spot-r) circle at ` +
      `var(--spot-x) var(--spot-y),${rgb(t.glow, a.spot)},transparent 70%)}`,
    `${s}[data-glow="glare"]{position:relative;overflow:hidden;` +
      `isolation:isolate;--glare-angle:135deg;--glare-from:10%;` +
      `--glare-on:0.5}`,
    `${s}[data-glow="glare"]::before{content:"";position:absolute;` +
      `inset:0;pointer-events:none;z-index:-1;opacity:var(--glare-on);` +
      `background:linear-gradient(var(--glare-angle),transparent ` +
      `calc(var(--glare-from) - 18%),${rgb(t.glow, a.glare)} ` +
      `var(--glare-from),transparent calc(var(--glare-from) + 18%))}`,
    `@property --glare-from{syntax:"<percentage>";inherits:true;` +
      `initial-value:10%}`,
    `@media (prefers-reduced-motion:no-preference){` +
      `${s}[data-glow="glare"]{transition:--glare-from 700ms ease-out}}`,
  ].join("\n");
}
