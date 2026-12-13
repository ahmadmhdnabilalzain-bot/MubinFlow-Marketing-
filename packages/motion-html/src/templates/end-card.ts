import type { Piece } from "../compose";
import { anim } from "../runtime";
import type { BrandTokens } from "../tokens";
import { clampDuration, dirFor, text, type Common } from "./util";

export type EndCardInput = {
  headline: string;
  cta: string;
  contact?: string;
} & Common;

const CSS = `
.card{position:absolute;inset:0;display:flex;flex-direction:column;
align-items:center;justify-content:center;gap:calc(var(--u)*4);
padding:calc(var(--u)*8);text-align:center}
.head{font:800 calc(var(--u)*9)/1.15 var(--display);color:var(--ink)}
.cta{background:var(--accent);color:var(--accent-ink);
font:700 calc(var(--u)*4)/1 var(--display);
padding:calc(var(--u)*2.4) calc(var(--u)*6);border-radius:calc(var(--u)*10)}
.contact{font:400 calc(var(--u)*3)/1.3 var(--body);color:var(--ink)}`;

/** The last beat: a line, one action, one way to reach the brand. */
export function endCard(t: BrandTokens, i: EndCardInput): Piece {
  const duration = clampDuration(i.duration, 4);
  const dir = dirFor(i, i.headline, i.cta, i.contact ?? "");
  const rtl = dir === "rtl" ? " rtl" : "";
  const contact = i.contact
    ? `<div id="ec-contact" class="contact">${text(i.contact)}</div>`
    : "";
  const html = `<div class="card${rtl}" id="card">
<div class="head" id="ec-head">${text(i.headline)}</div>
<div class="cta" id="ec-cta">${text(i.cta)}</div>${contact}</div>`;
  const pop0 = { opacity: 0, scale: 0.7 };
  const pop1 = { opacity: 1, scale: 1 };
  return {
    html,
    css: CSS,
    dir,
    duration,
    anims: [
      anim("#ec-head", 0.1, 0.6, { opacity: 0, y: 50 }, { opacity: 1, y: 0 }),
      anim("#ec-cta", 0.6, 0.6, pop0, pop1, "back"),
      anim("#ec-contact", 1.1, 0.5, { opacity: 0 }, { opacity: 0.8 }, "linear"),
    ],
  };
}
