// How the badge looks: its place on screen from a rig pose, the rope
// path, and the posed still image a page shows when it must not move.
import type { Pose } from "./rig";

export interface BadgeText { name: string; role: string; org: string }
export interface View { scale: number; ox: number; oy: number } // px per m

/** The pose of the still tier: mid-swing, turned a little. */
export const STILL_POSE: Pose = { x: 0.14, y: -1.58, roll: 0.13, yaw: 0.4 };

/** Fit the rope and badge into a box, the anchor at top centre. */
export function fitView(w: number, h: number, length: number,
  half: { w: number; h: number }): View {
  const reach = length + 2 * half.h;
  return { scale: Math.min(h / (reach * 1.12), w / (half.w * 7)),
    ox: w / 2, oy: h * 0.03 };
}

export const toScreen = (v: View, x: number, y: number) =>
  ({ x: v.ox + x * v.scale, y: v.oy - y * v.scale });

/** CSS transform for the badge, centred on its own middle. */
export function badgeTransform(p: Pose, v: View): string {
  const s = toScreen(v, p.x, p.y);
  return `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) ` +
    `translate(-50%,-50%) rotate(${(-p.roll).toFixed(3)}rad) ` +
    `rotateY(${p.yaw.toFixed(3)}rad)`;
}

/** An SVG path through the rope points, smoothed by midpoints. */
export function ropePath(pts: { x: number; y: number }[], v: View): string {
  const q = pts.map((p) => toScreen(v, p.x, p.y));
  if (q.length < 2) return "";
  let d = `M${q[0]!.x.toFixed(1)} ${q[0]!.y.toFixed(1)}`;
  for (let i = 1; i < q.length - 1; i++) {
    const a = q[i]!, b = q[i + 1]!;
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    d += ` Q${q[i]!.x.toFixed(1)} ${q[i]!.y.toFixed(1)} ` +
      `${m.x.toFixed(1)} ${m.y.toFixed(1)}`;
  }
  const e = q[q.length - 1]!;
  return `${d} L${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" }[c]!));

/** The badge face as inline SVG, w by h px, used live and as the still. */
export function badgeFace(t: BadgeText, w: number, h: number): string {
  const f = (n: number) => (n * w / 100).toFixed(1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"` +
    ` viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t.name)}, ` +
    `${esc(t.role)}"><rect width="${w}" height="${h}" rx="${f(7)}" ` +
    `fill="#fffdf8" stroke="#1d3b34" stroke-width="2"/>` +
    `<rect x="${f(38)}" y="${f(5)}" width="${f(24)}" height="${f(4)}" ` +
    `rx="${f(2)}" fill="#1d3b34"/>` +
    `<circle cx="${w / 2}" cy="${h * 0.34}" r="${f(20)}" fill="#c8a24a"/>` +
    `<text x="${w / 2}" y="${h * 0.72}" text-anchor="middle" ` +
    `font-family="sans-serif" font-size="${f(9)}" font-weight="700" ` +
    `fill="#1d3b34">${esc(t.name)}</text>` +
    `<text x="${w / 2}" y="${h * 0.8}" text-anchor="middle" ` +
    `font-family="sans-serif" font-size="${f(6.5)}" fill="#3d5a52">` +
    `${esc(t.role)}</text><text x="${w / 2}" y="${h * 0.9}" ` +
    `text-anchor="middle" font-family="sans-serif" font-size="${f(5.5)}" ` +
    `fill="#6b7f78">${esc(t.org)}</text></svg>`;
}

/** The still tier: rope and badge at STILL_POSE, one SVG, no script. */
export function stillImage(t: BadgeText, w: number, h: number,
  length: number, half: { w: number; h: number }): string {
  const v = fitView(w, h, length, half), p = STILL_POSE;
  const top = { x: p.x - Math.sin(p.roll) * half.h,
    y: p.y + Math.cos(p.roll) * half.h };
  const bw = 2 * half.w * v.scale, bh = 2 * half.h * v.scale;
  const c = toScreen(v, p.x, p.y);
  const rope = ropePath([{ x: 0, y: 0 }, { x: top.x / 2, y: top.y / 2 },
    top], v);
  const face = badgeFace(t, Math.round(bw), Math.round(bh))
    .replace(/^<svg [^>]*>/, "").replace(/<\/svg>$/, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" ` +
    `height="${h}" viewBox="0 0 ${w} ${h}" role="img" ` +
    `aria-label="${esc(t.name)}, ${esc(t.role)}, ${esc(t.org)}">` +
    `<path d="${rope}" fill="none" stroke="#1d3b34" stroke-width="3"/>` +
    `<g transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) ` +
    `rotate(${(-p.roll * 180 / Math.PI).toFixed(1)}) ` +
    `translate(${(-bw / 2).toFixed(1)} ${(-bh / 2).toFixed(1)})">` +
    `${face}</g></svg>`;
}
