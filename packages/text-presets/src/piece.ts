// A text preset as a motion-html piece: the line set on the brand
// ground, one span per unit (a letter, or a whole word for joined
// scripts), drawn by the same runtime as every other clip.
import type { Piece } from "@payroll/marketing-motion-html";
import { toAnims } from "./emit";
import { makePlan } from "./plan";
import type { PlanOptions } from "./types";

/** Line size in `--u` units (a hundredth of the short side). */
export const LINE_U = 9;
/** The same size in pixels on the 1080 short side every format has. */
export const LINE_PX = LINE_U * 10.8;

export interface TextPieceOptions extends PlanOptions {
  /** Seconds the finished (or, for an out, the starting) line holds. */
  hold?: number;
  /** Words set in the accent colour (zero-based). */
  accentWords?: number[];
}

const CSS = `
.tp{position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:0 .3em;
align-content:center;justify-content:center;text-align:center;
padding:0 8%;color:var(--ink);font:700 calc(var(--u)*${LINE_U})/1.35
var(--display)}
.tp.rtl{letter-spacing:0;line-height:1.7}
.tp .w{display:inline-block;white-space:nowrap}
.tp .g{display:inline-block;will-change:transform,opacity}
.tp .hot{color:var(--accent)}`;

const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The units of one word as spans, ids running on from `from`. */
function wordHtml(units: string[], from: number, hot: boolean): string {
  const inner = units.map((u, k) =>
    `<span class="g" id="g${from + k}" aria-hidden="true">${esc(u)}</span>`)
    .join("");
  return `<span class="w${hot ? " hot" : ""}">${inner}</span>`;
}

export function textPiece(text: string, id: string, o: TextPieceOptions = {}):
  Piece {
  const plan = makePlan(text, id, {
    ...o,
    start: o.start ?? (id.endsWith("-out") ? 0.9 : 0.25),
  });
  const words = new Map<number, string[]>();
  plan.units.forEach((u) =>
    words.set(u.word, [...(words.get(u.word) ?? []), u.text]));
  let at = 0;
  const hot = new Set(o.accentWords ?? []);
  const html = [...words].map(([w, us]) => {
    const h = wordHtml(us, at, hot.has(w));
    at += us.length;
    return h;
  }).join(" ");
  const cls = plan.rtl ? "tp rtl" : "tp";
  return {
    html: `<div class="${cls}" role="img" aria-label="${esc(text)}">` +
      `${html}</div>`,
    css: CSS,
    anims: toAnims(plan, LINE_PX) as Piece["anims"],
    duration: Math.round((plan.end + (o.hold ?? 1)) * 100) / 100,
    dir: plan.rtl ? "rtl" : "ltr",
  };
}
