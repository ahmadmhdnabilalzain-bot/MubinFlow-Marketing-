import type { Piece } from "../compose";
import { anim, fadeOut, type Anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { lineBreaks, markAnims, markSvg, maskedWords, plate } from "./scene";
import { clampDuration, dirFor, words, type Common } from "./util";

export type KineticTypeInput = {
  text: string;
  /** A small line above the headline, in the accent colour. */
  kicker?: string;
  /** Zero-based word positions set in the accent colour. */
  accentWords?: number[];
} & Common;

const sizeOf = (chars: number): number =>
  chars <= 24 ? 13.5 : chars <= 40 ? 11.5 : 9.5;

const stem = (w: string): string =>
  w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").slice(0, 5);

/** True when the kicker shares a word, or a five-letter stem, with the
 * headline: a kicker must add something, never repeat. */
export function repeatsHeadline(kicker: string, headline: string): boolean {
  const heads = new Set(words(headline).map(stem).filter((x) => x));
  return words(kicker).map(stem).some((x) => x && heads.has(x));
}

function css(chars: number, rtl: boolean): string {
  const size = sizeOf(chars);
  const track = rtl ? "0" : "-.02em";
  return `
.k{position:absolute;inset:0;display:flex;flex-direction:column;
justify-content:flex-end;align-items:flex-start;
padding:calc(var(--u)*8) calc(var(--u)*8) calc(var(--u)*13)}
.top{position:absolute;top:calc(var(--u)*8);inset-inline-start:
calc(var(--u)*8);display:flex;align-items:center;gap:calc(var(--u)*2.4)}
.mk{width:calc(var(--u)*7);height:calc(var(--u)*7)}
.nm{font:700 calc(var(--u)*2.8)/1 var(--display);color:var(--ink);
letter-spacing:${rtl ? "0" : ".04em"};opacity:.92}
.kick{font:700 calc(var(--u)*2.6)/1.2 var(--display);color:var(--accent);
letter-spacing:${rtl ? "0" : ".22em"};
text-transform:${rtl ? "none" : "uppercase"};
margin-bottom:calc(var(--u)*3)}
.line{display:flex;flex-wrap:wrap;gap:0 .26em;color:var(--ink);
font:800 calc(var(--u)*${size})/${rtl ? 1.3 : 1.04} var(--display);
letter-spacing:${track}}
.mask{display:inline-block;overflow:hidden;
padding:.1em 0 ${rtl ? ".3em" : ".16em"}}
.w{display:inline-block}.hot{color:var(--accent)}
.rule{height:calc(var(--u)*.7);width:calc(var(--u)*18);
background:var(--accent);margin-top:calc(var(--u)*4)}`;
}

/** A picture plate, the brand mark drawn in, then words rising out of
 * masked lines on a hard ease, the accent words held in colour. */
export function kineticType(t: BrandTokens, i: KineticTypeInput): Piece {
  const duration = clampDuration(i.duration, 4.2);
  const ws = words(i.text);
  if (ws.length === 0) throw new RangeError("kinetic type needs some text");
  const dir = dirFor(i, i.text);
  const rtl = dir === "rtl";
  const p = plate(t, i, duration);
  const fit = Math.floor(82 / (sizeOf(i.text.length) * (rtl ? 0.64 : 0.6)));
  const m = maskedWords(ws, new Set(i.accentWords ?? []), 0.55, 0.1,
    lineBreaks(ws, fit));
  const cls = rtl ? " rtl" : "";
  const showKick = i.kicker && !repeatsHeadline(i.kicker, i.text);
  const kick = showKick
    ? `<div class="kick" id="kick">${esc(i.kicker!)}</div>` : "";
  const html = `${p.html}<div class="top" id="top"><div class="mk" ` +
    `id="mk">${markSvg(t)}</div><div class="nm" id="nm">${esc(t.name)}` +
    `</div></div><div class="k"><div>${kick}<div class="line${cls}" id="ln">` +
    `${m.html}</div><div class="rule" id="rule"></div></div></div>`;
  const anims: Anim[] = [
    ...p.anims, ...markAnims("#mk", 0.15), ...m.anims,
    anim("#nm", 0.7, 0.8, { opacity: 0, x: rtl ? 30 : -30 },
      { opacity: 0.92, x: 0 }, "expo"),
    anim("#kick", 0.3, 0.8, { opacity: 0, y: 30 }, { opacity: 1, y: 0 },
      "expo"),
    anim("#rule", 0.55 + ws.length * 0.1 + 0.3, 0.9, { wipe: 0 },
      { wipe: 1 }, "inOutExpo"),
    fadeOut(".k,.top", duration, 0.4),
  ];
  return { html, css: p.css + css(i.text.length, rtl), anims, duration, dir,
    ...(i.image ? { assets: [i.image] } : {}) };
}
