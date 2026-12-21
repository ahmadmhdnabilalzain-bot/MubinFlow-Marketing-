import type { Piece } from "../compose";
import { anim, type Anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { lineBreaks } from "./scene";
import { clampDuration, dirFor, words, type Common } from "./util";

export type PostLoopInput = {
  /** The headline revealed over the slide. */
  headline: string;
  /** Zero-based word positions set in the accent colour. */
  accentWords?: number[];
} & Common;

/** The picture's file name as a URL path piece: # ? % and a quote in a
 * name must not act as URL or CSS syntax. */
const urlName = (file: string): string => esc(encodeURIComponent(
  file.split("/").pop()!).replace(/'/g, "%27"));

const sizeOf = (chars: number): number =>
  chars <= 24 ? 9.5 : chars <= 40 ? 8 : 6.5;

function css(chars: number, rtl: boolean): string {
  return `
.slide{position:absolute;inset:0;background-size:cover;
background-position:center;transform-origin:50% 50%}
.scrim{position:absolute;inset:0;opacity:0;background:
linear-gradient(to top,var(--ground) 0%,
color-mix(in srgb,var(--ground) 82%,transparent) 34%,
color-mix(in srgb,var(--ground) 0%,transparent) 78%)}
.hl{position:absolute;inset:0;display:flex;flex-direction:column;
justify-content:flex-end;align-items:flex-start;
padding:calc(var(--u)*8) calc(var(--u)*8) calc(var(--u)*10)}
.line{display:flex;flex-wrap:wrap;gap:0 .26em;color:var(--ink);
font:800 calc(var(--u)*${sizeOf(chars)})/${rtl ? 1.3 : 1.04} var(--display);
letter-spacing:${rtl ? "0" : "-.02em"}}
.mask{display:inline-block;overflow:hidden;
padding:.1em 0 ${rtl ? ".3em" : ".16em"}}
.w{display:inline-block}.hot{color:var(--accent)}
.rule{height:calc(var(--u)*.8);width:calc(var(--u)*20);
background:var(--accent);margin-top:calc(var(--u)*3)}
.pulse{position:absolute;border-radius:50%;opacity:0;
width:calc(var(--u)*24);height:calc(var(--u)*24);
inset-inline-start:calc(var(--u)*6);bottom:calc(var(--u)*4);
border:calc(var(--u)*.7) solid var(--accent)}`;
}

/** An animated still: a finished slide pushes in slowly, a headline
 * rises word by word from the start edge of its reading direction
 * (right in Arabic), an accent ring pulses over it; then everything
 * eases back so the last frame is the first and the loop is seamless. */
export function postLoop(t: BrandTokens, i: PostLoopInput): Piece {
  const duration = clampDuration(i.duration, 4);
  if (duration < 1.5) {   // the fades need it to end where it began
    throw new RangeError("a loop needs at least 1.5 seconds to close");
  }
  const ws = words(i.headline);
  if (ws.length === 0) throw new RangeError("the loop needs a headline");
  const dir = dirFor(i, i.headline);
  const rtl = dir === "rtl";
  const fit = Math.floor(84 / (sizeOf(i.headline.length) * (rtl ? 0.64 : 0.6)));
  const breaks = lineBreaks(ws, fit);
  const hot = new Set(i.accentWords ?? []);
  const spans = ws.map((w, n) =>
    (breaks.has(n) ? `<span class="br" style="flex-basis:100%;height:0">` +
      `</span>` : "") +
    `<span class="mask"><span class="w${hot.has(n) ? " hot" : ""}" ` +
    `id="w${n}">${esc(w)}</span></span>`).join(" ");
  const bg = i.image
    ? `style="background-image:url('assets/${urlName(i.image)}')"`
    : "";
  const html = `<div class="slide" id="bg" ${bg}></div>` +
    `<div class="scrim" id="scrim"></div><div class="pulse" id="pulse">` +
    `</div><div class="hl" id="hl"><div class="line">${spans}</div>` +
    `<div class="rule" id="rule"></div></div>`;
  const half = duration / 2;
  const out = duration - 0.9;
  const anims: Anim[] = [
    anim("#bg", 0, half, { scale: 1 }, { scale: 1.06 }, "smooth"),
    anim("#bg", half, half, { scale: 1.06 }, { scale: 1 }, "smooth"),
    anim("#scrim", 0.2, 0.6, { opacity: 0 }, { opacity: 1 }, "out"),
    anim("#scrim", out, 0.6, { opacity: 1 }, { opacity: 0 }, "linear"),
    anim("#pulse", 0, 0.3, { opacity: 0 }, { opacity: 0 }, "linear"),
    anim("#pulse", 0.3, 1.5, { scale: 0.3, opacity: 0.75 },
      { scale: 3.2, opacity: 0 }, "expo"),
    anim("#rule", 0.9, 0.8, { wipe: 0 }, { wipe: 1 }, "expo"),
    ...ws.flatMap((_, n): Anim[] => [
      anim(`#w${n}`, 0.5 + n * 0.09, 0.9, { y: 120, blur: 12 },
        { y: 0, blur: 0 }, "expo"),
      anim(`#w${n}`, 0.5 + n * 0.09, 0.3, { opacity: 0 }, { opacity: 1 },
        "out"),
    ]),
    anim("#hl", 0.3, 0.2, { opacity: 0 }, { opacity: 1 }, "linear"),
    anim("#hl", out, 0.6, { opacity: 1 }, { opacity: 0 }, "linear"),
  ];
  return { html, css: css(i.headline.length, rtl),
    anims, duration, dir, ...(i.image ? { assets: [i.image] } : {}) };
}
