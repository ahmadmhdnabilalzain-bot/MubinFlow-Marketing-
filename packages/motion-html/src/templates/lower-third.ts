import type { Piece } from "../compose";
import { anim, fadeOut } from "../runtime";
import type { BrandTokens } from "../tokens";
import { clampDuration, dirFor, text, type Common } from "./util";

export type LowerThirdInput = { title: string; subtitle?: string } & Common;

const CSS = `
.third{position:absolute;bottom:calc(var(--u)*10);
inset-inline:calc(var(--u)*6);display:flex;justify-content:flex-start}
.strap{display:flex;gap:calc(var(--u)*2.5);align-items:stretch}
.rule{width:calc(var(--u)*1.2);background:var(--accent)}
.txt{background:var(--ground);padding:calc(var(--u)*2) calc(var(--u)*3.5)}
.ttl{font:700 calc(var(--u)*4.6)/1.2 var(--display);color:var(--ink)}
.sub{font:400 calc(var(--u)*3)/1.3 var(--body);color:var(--accent);
margin-top:calc(var(--u)*.6)}`;

/** A name strap near the foot of the frame. The rule sits on the
 * reading start edge, so it is on the right for Arabic. */
export function lowerThird(t: BrandTokens, i: LowerThirdInput): Piece {
  const duration = clampDuration(i.duration, 4);
  const dir = dirFor(i, i.title, i.subtitle ?? "");
  const sub = i.subtitle ? `<div class="sub">${text(i.subtitle)}</div>` : "";
  const rtl = dir === "rtl" ? " rtl" : "";
  const html = `<div class="third${rtl}">
<div class="strap" id="strap"><div class="rule" id="rule"></div>
<div class="txt" id="txt"><div class="ttl">${text(i.title)}</div>${sub}</div>
</div></div>`;
  const slide = dir === "rtl" ? 40 : -40;
  return {
    html,
    css: CSS,
    dir,
    duration,
    anims: [
      anim("#rule", 0.1, 0.4, { wipe: 0 }, { wipe: 1 }),
      anim("#txt", 0.3, 0.6, { opacity: 0, x: slide }, { opacity: 1, x: 0 }),
      fadeOut("#strap", duration, 0.35),
    ],
  };
}
