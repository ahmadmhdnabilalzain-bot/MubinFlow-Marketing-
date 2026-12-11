import type { Piece } from "../compose";
import { anim, fadeOut, type Anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { clampDuration, dirFor, words, type Common } from "./util";

export type KineticTypeInput = {
  text: string;
  /** Zero-based word positions set in the accent colour. */
  accentWords?: number[];
} & Common;

function css(count: number): string {
  const size = count > 6 ? 9 : 12;
  return `
.line{position:absolute;inset:0;display:flex;flex-wrap:wrap;
align-content:center;justify-content:center;
gap:calc(var(--u)*1) calc(var(--u)*3);
padding:calc(var(--u)*8);text-align:center}
.w{display:inline-block;color:var(--ink);
font:800 calc(var(--u)*${size})/1.15 var(--display)}
.hot{color:var(--accent)}`;
}

/** Words rise in one after another. The split is by word, never by
 * letter, so Arabic keeps its joined letter forms. */
export function kineticType(t: BrandTokens, i: KineticTypeInput): Piece {
  const duration = clampDuration(i.duration, 3);
  const ws = words(i.text);
  if (ws.length === 0) throw new RangeError("kinetic type needs some text");
  const dir = dirFor(i, i.text);
  const hot = new Set(i.accentWords ?? []);
  const spans = ws
    .map((w, n) => {
      const cls = hot.has(n) ? "w hot" : "w";
      return `<span class="${cls}" id="w${n}">${esc(w)}</span>`;
    })
    .join(" ");
  const gap = Math.min(0.28, (duration - 1.2) / ws.length);
  const from = { opacity: 0, y: 60, scale: 0.9 };
  const to = { opacity: 1, y: 0, scale: 1 };
  const anims: Anim[] = ws.map((_, n) =>
    anim(`#w${n}`, 0.15 + n * gap, 0.55, from, to, "back"),
  );
  anims.push(fadeOut(".line", duration));
  const rtl = dir === "rtl" ? " rtl" : "";
  return {
    html: `<div class="line${rtl}">${spans}</div>`,
    css: css(ws.length),
    anims,
    duration,
    dir,
  };
}
