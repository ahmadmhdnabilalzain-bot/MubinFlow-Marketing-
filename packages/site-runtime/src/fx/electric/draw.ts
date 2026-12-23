// Canvas painting for bolts and lines. Design bans (4sd s2): no glow, no
// neon. One hairline pass, never wider than HAIRLINE, no shadow at all;
// depth comes from the stroke's own opacity, strongest on the trunk.
import type { Pt, Seg } from "./bolt";

export type Ctx2 = Pick<CanvasRenderingContext2D,
  "clearRect" | "stroke" | "beginPath" | "moveTo" | "lineTo" | "closePath" |
  "save" | "restore" | "strokeStyle" | "lineWidth" | "globalAlpha" |
  "shadowBlur" | "lineCap" | "lineJoin">;

/** The thickest line any electric stroke may use, in px (icon rule). */
export const HAIRLINE = 1.25;
/** The brightest a stroke may be: 95% of the paper white (4sb). */
export const PEAK_ALPHA = 0.95;

export interface Look { colour: string; width: number; alpha: number }

function setup(ctx: Ctx2, look: Look, k: number) {
  ctx.strokeStyle = look.colour;
  ctx.shadowBlur = 0;
  ctx.globalAlpha = Math.min(PEAK_ALPHA, look.alpha) * k;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
}

export function drawSegs(ctx: Ctx2, segs: readonly Seg[], look: Look) {
  ctx.save();
  for (const s of segs) {
    setup(ctx, look, Math.max(0.2, s.w));
    ctx.lineWidth = Math.min(HAIRLINE, Math.max(0.5, look.width * s.w));
    ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLoop(ctx: Ctx2, pts: readonly Pt[], look: Look,
  dx = 0, dy = 0) {
  ctx.save();
  setup(ctx, look, 0.7);
  ctx.lineWidth = Math.min(HAIRLINE, Math.max(0.5, look.width));
  ctx.beginPath();
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x + dx, q.y + dy)
    : ctx.moveTo(q.x + dx, q.y + dy)));
  ctx.closePath(); ctx.stroke();
  ctx.restore();
}
