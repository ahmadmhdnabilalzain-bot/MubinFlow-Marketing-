import type { Piece } from "../compose";
import { anim, fadeOut, type Anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { markAnims, markSvg, maskedWords, plate } from "./scene";
import { clampDuration, dirFor, words, type Common } from "./util";

export type EndCardInput = {
  headline: string;
  cta: string;
  contact?: string;
} & Common;

const CSS = `
.card{position:absolute;inset:0;display:flex;flex-direction:column;
justify-content:flex-end;align-items:flex-start;
gap:calc(var(--u)*5);
padding:calc(var(--u)*8) calc(var(--u)*8) calc(var(--u)*16)}
.top{position:absolute;top:calc(var(--u)*8);inset-inline-start:
calc(var(--u)*8);display:flex;align-items:center;gap:calc(var(--u)*2.4)}
.mk{width:calc(var(--u)*8);height:calc(var(--u)*8)}
.nm{font:700 calc(var(--u)*3)/1 var(--display);color:var(--ink)}
.head{display:flex;flex-wrap:wrap;gap:0 .26em;color:var(--ink);
font:800 calc(var(--u)*10.5)/1.08 var(--display)}
.rtl .head{line-height:1.3}
.mask{display:inline-block;overflow:hidden;padding:.1em 0 .2em}
.w{display:inline-block}
.cta{position:relative;overflow:hidden;display:flex;align-items:center;
gap:calc(var(--u)*2.4);background:var(--accent);color:var(--accent-ink);
font:800 calc(var(--u)*3.8)/1 var(--display);
padding:calc(var(--u)*3) calc(var(--u)*5.5);
border-radius:calc(var(--u)*10)}
.arrow{font-size:calc(var(--u)*4.4)}
.shine{position:absolute;top:0;bottom:0;width:30%;left:-40%;
background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),
transparent);transform:skewX(-20deg)}
.contact{font:500 calc(var(--u)*3.2)/1.3 var(--body);color:var(--ink);
opacity:.85;border-top:calc(var(--u)*.25) solid var(--accent);
padding-top:calc(var(--u)*2.6)}`;

/** The last beat: the mark, a line that rises word by word, one action
 * that springs in and catches the light, one way to reach the brand. */
export function endCard(t: BrandTokens, i: EndCardInput): Piece {
  const duration = clampDuration(i.duration, 5);
  const dir = dirFor(i, i.headline, i.cta, i.contact ?? "");
  const rtl = dir === "rtl";
  const p = plate(t, i, duration);
  const ws = words(i.headline);
  const m = maskedWords(ws, new Set(), 0.5, 0.12);
  const contact = i.contact
    ? `<div class="contact" id="ec-contact">${esc(i.contact)}</div>` : "";
  const html = `${p.html}<div class="top"><div class="mk" id="mk">` +
    `${markSvg(t)}</div><div class="nm" id="nm">${esc(t.name)}</div></div>` +
    `<div class="card"><div class="head" id="ec-head">${m.html}</div>` +
    `<div class="cta" id="ec-cta"><span>${esc(i.cta)}</span>` +
    `<span class="arrow">${rtl ? "&#8592;" : "&#8594;"}</span>` +
    `<span class="shine" id="shine"></span></div>${contact}</div>`;
  const at = 0.5 + ws.length * 0.12 + 0.35;
  const anims: Anim[] = [
    ...p.anims, ...markAnims("#mk", 0.1), ...m.anims,
    anim("#nm", 0.6, 0.8, { opacity: 0, x: rtl ? 30 : -30 },
      { opacity: 1, x: 0 }, "expo"),
    anim("#ec-cta", at, 0.9, { opacity: 0, scale: 0.8, y: 40 },
      { opacity: 1, scale: 1, y: 0 }, "spring"),
    anim("#shine", at + 0.9, 0.9, { x: 0 }, { x: 900 }, "smooth"),
    anim("#ec-contact", at + 0.4, 0.8, { opacity: 0, y: 24 },
      { opacity: 0.85, y: 0 }, "expo"),
    fadeOut(".card,.top", duration, 0.4),
  ];
  return { html, css: p.css + CSS, anims, duration, dir,
    ...(i.image ? { assets: [i.image] } : {}) };
}
