// Canvas painting for bolts and lines: a soft glow, a body, a hot core.
import type { Pt, Seg } from "./bolt";

export type Ctx2 = Pick<CanvasRenderingContext2D,
  "clearRect" | "stroke" | "beginPath" | "moveTo" | "lineTo" | "closePath" |
  "save" | "restore" | "strokeStyle" | "lineWidth" | "globalAlpha" |
  "shadowBlur" | "shadowColor" | "lineCap" | "lineJoin">;

export interface Look { colour: string; core: string; width: number;
  alpha: number }

const PASSES = [
  { k: 5, a: 0.22, blur: 18, hot: false },
  { k: 2, a: 0.6, blur: 6, hot: false },
  { k: 1, a: 1, blur: 0, hot: true },
];

function pass(ctx: Ctx2, look: Look, p: typeof PASSES[number]) {
  ctx.strokeStyle = p.hot ? look.core : look.colour;
  ctx.shadowColor = look.colour;
  ctx.shadowBlur = p.blur;
  ctx.globalAlpha = look.alpha * p.a;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
}

export function drawSegs(ctx: Ctx2, segs: readonly Seg[], look: Look) {
  ctx.save();
  for (const p of PASSES) {
    pass(ctx, look, p);
    for (const s of segs) {
      ctx.lineWidth = Math.max(0.5, look.width * s.w * p.k);
      ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawLoop(ctx: Ctx2, pts: readonly Pt[], look: Look,
  dx = 0, dy = 0) {
  ctx.save();
  for (const p of PASSES) {
    pass(ctx, look, p);
    ctx.lineWidth = Math.max(0.5, look.width * p.k);
    ctx.beginPath();
    pts.forEach((q, i) => (i ? ctx.lineTo(q.x + dx, q.y + dy)
      : ctx.moveTo(q.x + dx, q.y + dy)));
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}
