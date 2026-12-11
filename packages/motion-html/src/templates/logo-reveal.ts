import type { Piece } from "../compose";
import { anim, fadeOut } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { clampDuration, dirFor, text, type Common } from "./util";

export type LogoRevealInput = { tagline?: string } & Common;

const CSS = `
.stage{position:absolute;inset:0;display:flex;flex-direction:column;
align-items:center;justify-content:center;gap:calc(var(--u)*4)}
#mark svg{width:calc(var(--u)*34);height:auto;display:block}
.word{font:700 calc(var(--u)*13)/1.1 var(--display);color:var(--ink);
text-align:center}
#tag{font:400 calc(var(--u)*4)/1.3 var(--body);color:var(--accent);
text-align:center;padding:0 calc(var(--u)*8)}
.bar{position:absolute;bottom:calc(var(--u)*6);height:calc(var(--u)*.8);
width:calc(var(--u)*20);background:var(--accent);
left:calc(50% - var(--u)*10)}`;

/** The mark wipes in from the reading start edge and settles, then the
 * tagline rises. With no logo the name is set as a wordmark. */
export function logoReveal(t: BrandTokens, i: LogoRevealInput = {}): Piece {
  const duration = clampDuration(i.duration, 3);
  const dir = dirFor(i, t.name, i.tagline ?? "");
  const mark = t.logoSvg ?? `<div class="word">${esc(t.name)}</div>`;
  const tag = i.tagline ? `<div id="tag">${text(i.tagline)}</div>` : "";
  const rtl = dir === "rtl" ? " rtl" : "";
  const html = `<div class="stage${rtl}">
<div id="mark">${mark}</div>${tag}</div>
<div class="bar" id="bar"></div>`;
  return {
    html,
    css: CSS,
    dir,
    duration,
    anims: [
      anim("#mark", 0.1, 0.9, { wipe: 0, scale: 0.92 }, { wipe: 1, scale: 1 }),
      anim("#bar", 0.5, 0.7, { wipe: 0 }, { wipe: 1 }, "inOut"),
      anim("#tag", 1, 0.6, { opacity: 0, y: 24 }, { opacity: 1, y: 0 }),
      fadeOut(".stage,#bar", duration),
    ],
  };
}
