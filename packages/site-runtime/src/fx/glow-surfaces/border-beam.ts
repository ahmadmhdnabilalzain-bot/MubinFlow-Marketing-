// Travelling border light. The light is a conic gradient cut to the
// border ring, so it follows whatever border-radius the card has (one
// radius, four, or an elliptical corner) with no path to keep in
// step. `roundedRectPath` and `beamPoint` give the same route as a
// path for the offset-path variant and for tests.
import type { Env } from "../../capabilities";
import { clamp } from "../../interact/math";
import type { Surface } from "./spotlight";

export interface Radii { tl: number; tr: number; br: number; bl: number }

// Radii held to the box the way CSS does it: when two radii on one
// side add up to more than the side, all are scaled down together.
export function fitRadii(w: number, h: number, r: Radii): Radii {
  const pos = (n: number) => Math.max(0, n);
  const f = Math.min(1,
    w / Math.max(1e-9, pos(r.tl) + pos(r.tr)),
    w / Math.max(1e-9, pos(r.bl) + pos(r.br)),
    h / Math.max(1e-9, pos(r.tl) + pos(r.bl)),
    h / Math.max(1e-9, pos(r.tr) + pos(r.br)));
  return { tl: pos(r.tl) * f, tr: pos(r.tr) * f,
    br: pos(r.br) * f, bl: pos(r.bl) * f };
}

export function roundedRectPath(w: number, h: number, radii: Radii): string {
  const r = fitRadii(w, h, radii), n = (v: number) => +v.toFixed(2);
  return [`M ${n(r.tl)} 0`, `H ${n(w - r.tr)}`,
    `A ${n(r.tr)} ${n(r.tr)} 0 0 1 ${n(w)} ${n(r.tr)}`,
    `V ${n(h - r.br)}`,
    `A ${n(r.br)} ${n(r.br)} 0 0 1 ${n(w - r.br)} ${n(h)}`,
    `H ${n(r.bl)}`,
    `A ${n(r.bl)} ${n(r.bl)} 0 0 1 0 ${n(h - r.bl)}`,
    `V ${n(r.tl)}`,
    `A ${n(r.tl)} ${n(r.tl)} 0 0 1 ${n(r.tl)} 0 Z`].join(" ");
}

export function perimeter(w: number, h: number, radii: Radii): number {
  const r = fitRadii(w, h, radii);
  const straight = 2 * (w + h) - 2 * (r.tl + r.tr + r.br + r.bl);
  return straight + (Math.PI / 2) * (r.tl + r.tr + r.br + r.bl);
}

// A point t (0..1, wrapping) of the way round the outline, clockwise
// from the top-left start of the top edge.
export function beamPoint(w: number, h: number, radii: Radii,
  t: number): { x: number; y: number } {
  const r = fitRadii(w, h, radii), total = perimeter(w, h, r);
  let d = (((t % 1) + 1) % 1) * total;
  const arc = (c: number) => (Math.PI / 2) * c;
  const segs: Array<[number, (u: number) => [number, number]]> = [
    [w - r.tl - r.tr, (u) => [r.tl + u, 0]],
    [arc(r.tr), (u) => corner(w - r.tr, r.tr, r.tr, -90, u)],
    [h - r.tr - r.br, (u) => [w, r.tr + u]],
    [arc(r.br), (u) => corner(w - r.br, h - r.br, r.br, 0, u)],
    [w - r.br - r.bl, (u) => [w - r.br - u, h]],
    [arc(r.bl), (u) => corner(r.bl, h - r.bl, r.bl, 90, u)],
    [h - r.bl - r.tl, (u) => [0, h - r.bl - u]],
    [arc(r.tl), (u) => corner(r.tl, r.tl, r.tl, 180, u)],
  ];
  for (let i = 0; i < segs.length; i++) {
    const [len, at] = segs[i]!;
    if (d <= len || i === segs.length - 1) {
      const p = at(clamp(d, 0, Math.max(len, 0)));
      return { x: p[0], y: p[1] };
    }
    d -= len;
  }
  return { x: r.tl, y: 0 };
}

function corner(cx: number, cy: number, rad: number, startDeg: number,
  along: number): [number, number] {
  const a = (startDeg * Math.PI) / 180 + (rad > 0 ? along / rad : 0);
  return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
}

export const STILL_ANGLE = 45;
export const beamLive = (env: Env): boolean => !env.reducedMotion;

// Angle in degrees at time `ms` for a loop of `seconds`. Reduced
// motion holds the one still angle whatever the time.
export function beamAngle(ms: number, seconds: number,
  reduced: boolean): number {
  if (reduced || seconds <= 0) return STILL_ANGLE;
  return ((ms / 1000 / seconds) % 1) * 360;
}

export interface BeamCss { selector: string; seconds?: number;
  width?: number; colour?: string; tail?: number }

// The rule set for a beam card. The animation sits inside a
// no-preference query, so reduced motion keeps the still angle.
export function beamCss(o: BeamCss): string {
  const s = o.selector, sec = o.seconds ?? 6, w = o.width ?? 1.5;
  const c = o.colour ?? "var(--beam, #c9a45c)", tail = o.tail ?? 70;
  return [
    `@property --beam-angle{syntax:"<angle>";inherits:false;` +
      `initial-value:${STILL_ANGLE}deg}`,
    `${s}{position:relative;--beam-angle:${STILL_ANGLE}deg}`,
    `${s}::after{content:"";position:absolute;inset:0;` +
      `border-radius:inherit;padding:${w}px;pointer-events:none;` +
      `background:conic-gradient(from var(--beam-angle),transparent ` +
      `${100 - tail}%,${c} 100%);` +
      `-webkit-mask:linear-gradient(#000 0 0) content-box,` +
      `linear-gradient(#000 0 0);-webkit-mask-composite:xor;` +
      `mask-composite:exclude}`,
    `@media (prefers-reduced-motion:no-preference){` +
      `${s}::after{animation:beam-turn ${sec}s linear infinite}}`,
    `@keyframes beam-turn{to{--beam-angle:` +
      `${STILL_ANGLE + 360}deg}}`,
  ].join("\n");
}

// Marks the card; the stylesheet does the travelling. With reduced
// motion the card is marked still, so a page can also key on it.
export function mountBeam(el: HTMLElement, env: Env): Surface {
  const live = beamLive(env);
  el.dataset.beam = live ? "live" : "still";
  if (!live) el.style.setProperty("--beam-angle", `${STILL_ANGLE}deg`);
  return { live, dispose() {
    delete el.dataset.beam; el.style.removeProperty("--beam-angle");
  } };
}
