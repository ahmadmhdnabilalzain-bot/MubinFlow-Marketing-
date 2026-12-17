import type { Piece } from "../compose";
import { anim, fadeOut, type Anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { markAnims, markSvg, plate } from "./scene";
import { clampDuration, dirFor, type Common } from "./util";

export type LogoRevealInput = { tagline?: string } & Common;

const CSS = `
.r1,.r2,.dev{display:none}
.stage{position:absolute;inset:0;display:flex;flex-direction:column;
align-items:center;justify-content:center;gap:calc(var(--u)*5)}
.lock{display:flex;align-items:center;gap:calc(var(--u)*3.4)}
.mk{width:calc(var(--u)*22);height:calc(var(--u)*22)}
.word{font:800 calc(var(--u)*13)/1 var(--display);color:var(--ink);
letter-spacing:-.02em}
.rtl .word{letter-spacing:0;line-height:1.3}
#tag{font:600 calc(var(--u)*3.4)/1.3 var(--display);color:var(--accent);
letter-spacing:.2em;text-transform:uppercase;text-align:center}
.rtl #tag{letter-spacing:0;text-transform:none}
.pulse{position:absolute;left:50%;top:50%;border-radius:50%;
width:calc(var(--u)*30);height:calc(var(--u)*30);
margin:calc(var(--u)*-15) 0 0 calc(var(--u)*-15);
border:calc(var(--u)*.5) solid var(--accent)}`;

/** The mark itself is the show: its ring spins in and its leaf springs
 * open while pulses ripple out; then the mark slides aside as the name
 * wipes in beside it and the line below rises. */
export function logoReveal(t: BrandTokens, i: LogoRevealInput = {}): Piece {
  const duration = clampDuration(i.duration, 4.6);
  const dir = dirFor(i, t.name, i.tagline ?? "");
  const rtl = dir === "rtl";
  const p = plate(t, i, duration);
  const tag = i.tagline ? `<div id="tag">${esc(i.tagline)}</div>` : "";
  const html = `${p.html}<div class="pulse" id="p1"></div>` +
    `<div class="pulse" id="p2"></div><div class="stage">` +
    `<div class="lock" id="lock"><div class="mk" id="mk">${markSvg(t)}` +
    `</div><div class="word" id="word">${esc(t.name)}</div></div>${tag}` +
    `</div>`;
  const anims: Anim[] = [
    ...p.anims, ...markAnims("#mk", 0.2, 4),
    anim("#p1", 0.4, 1.6, { scale: 0.3, opacity: 0.7 },
      { scale: 3.4, opacity: 0 }, "expo"),
    anim("#p2", 0.7, 1.8, { scale: 0.3, opacity: 0.45 },
      { scale: 4.6, opacity: 0 }, "expo"),
    anim("#word", 1.6, 1.0, { wipe: 0, opacity: 0, x: rtl ? 70 : -70 },
      { wipe: 1, opacity: 1, x: 0 }, "expo"),
    anim("#tag", 2.3, 0.9, { opacity: 0, y: 30, blur: 8 },
      { opacity: 1, y: 0, blur: 0 }, "expo"),
    fadeOut(".stage", duration, 0.5),
  ];
  return { html, css: p.css + CSS, anims, duration, dir,
    ...(i.image ? { assets: [i.image] } : {}) };
}
