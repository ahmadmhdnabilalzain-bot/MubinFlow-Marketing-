import type { Piece } from "../compose";
import { anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { markAnims, markSvg } from "./scene";
import { clampDuration, dirFor, type Common } from "./util";

export type LowerThirdInput = { title: string; subtitle?: string } & Common;

const CSS = `
.bg{position:absolute;inset:-4%;background-size:cover;
background-position:center}
.third{position:absolute;bottom:calc(var(--u)*11.7);
inset-inline-start:calc(var(--u)*7.8);display:flex;align-items:stretch}
.badge{width:calc(var(--u)*14.3);background:var(--ink);display:flex;
align-items:center;justify-content:center;padding:calc(var(--u)*2.86)}
.mk{width:100%;height:100%}
.mk svg{display:block;width:100%;height:100%;overflow:visible}
.mk svg>*{transform-box:fill-box;transform-origin:center}
.panel{position:relative;background:color-mix(in srgb,var(--ground) 94%,
transparent);padding:calc(var(--u)*3.12) calc(var(--u)*6.5)
calc(var(--u)*3.12) calc(var(--u)*5.2);min-width:calc(var(--u)*49.4)}
.bar{position:absolute;top:0;inset-inline:0;height:calc(var(--u)*0.91);
background:var(--accent)}
.clip{overflow:hidden;padding:.08em 0 .14em}
.ttl{font:800 calc(var(--u)*5.98)/1.15 var(--display);color:var(--ink)}
.sub{font:600 calc(var(--u)*3.64)/1.3 var(--body);color:var(--accent);
letter-spacing:.03em}`;

/** A name strap: the mark pops into a badge, the panel wipes out from
 * it, the name and role rise out of masks, and it leaves the same way
 * it came, so it can sit over moving picture. */
export function lowerThird(t: BrandTokens, i: LowerThirdInput): Piece {
  const duration = clampDuration(i.duration, 4.5);
  const dir = dirFor(i, i.title, i.subtitle ?? "");
  const rtl = dir === "rtl";
  const img = i.image ? `<div class="bg" style="background-image:url(` +
    `'assets/${esc(i.image.split("/").pop()!)}')"></div>` : "";
  const sub = i.subtitle
    ? `<div class="clip"><div class="sub" id="sub">${esc(i.subtitle)}` +
      `</div></div>` : "";
  const html = `${img}<div class="third"><div class="badge" id="badge">` +
    `<div class="mk" id="mk">${markSvg(t)}</div></div>` +
    `<div class="panel" id="panel"><div class="bar" id="bar"></div>` +
    `<div class="clip"><div class="ttl" id="ttl">${esc(i.title)}</div>` +
    `</div>${sub}</div></div>`;
  const out = duration - 0.6;
  const dx = rtl ? 40 : -40;
  return { html, css: CSS, dir, duration, ...(i.image ? {
    assets: [i.image] } : {}), anims: [
    anim("#badge", 0.1, 0.7, { scale: 0.4, opacity: 0 },
      { scale: 1, opacity: 1 }, "spring"),
    ...markAnims("#mk", 0.3, 4),
    anim("#panel", 0.35, 0.8, { wipe: 0 }, { wipe: 1 }, "inOutExpo"),
    anim("#ttl", 0.7, 0.9, { y: 90, blur: 8 }, { y: 0, blur: 0 }, "expo"),
    anim("#sub", 0.85, 0.9, { y: 70, x: dx }, { y: 0, x: 0 }, "expo"),
    anim("#panel", out, 0.5, { wipe: 1 }, { wipe: 0 }, "inOutExpo"),
    anim("#badge", out + 0.2, 0.4, { scale: 1, opacity: 1 },
      { scale: 0.5, opacity: 0 }, "inOutExpo"),
  ] };
}
