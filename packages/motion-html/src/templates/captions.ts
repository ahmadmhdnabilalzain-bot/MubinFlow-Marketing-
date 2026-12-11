import type { Piece } from "../compose";
import { anim, type Anim } from "../runtime";
import { esc, type BrandTokens } from "../tokens";
import { clampDuration, dirFor, type Common } from "./util";

export type Cue = { text: string; start: number; end: number };
export type CaptionsInput = { cues: Cue[] } & Common;

const CSS = `
.cap{position:absolute;inset-inline:calc(var(--u)*6);
bottom:calc(var(--u)*14);text-align:center;opacity:0}
.cap span{display:inline;background:var(--ground);color:var(--ink);
font:700 calc(var(--u)*4.4)/1.5 var(--display);
padding:calc(var(--u)*.6) calc(var(--u)*2);
box-decoration-break:clone;-webkit-box-decoration-break:clone}`;

function check(cues: Cue[]): void {
  if (cues.length === 0) throw new RangeError("captions need a cue");
  let prev = 0;
  for (const c of cues) {
    if (!(c.end > c.start) || c.start < prev) {
      throw new RangeError(`cue "${c.text}" overlaps or runs backwards`);
    }
    prev = c.end;
  }
}

/** One caption on screen at a time. Cues must not overlap and must run
 * forwards; both are checked so a bad timing file fails loudly. */
export function captions(t: BrandTokens, i: CaptionsInput): Piece {
  check(i.cues);
  const last = i.cues[i.cues.length - 1]!.end;
  const duration = clampDuration(i.duration, last + 0.3);
  if (last > duration) throw new RangeError("a cue ends after the clip");
  const dir = dirFor(i, ...i.cues.map((c) => c.text));
  const rtl = dir === "rtl" ? " rtl" : "";
  const html = i.cues
    .map(
      (c, n) =>
        `<div class="cap${rtl}" id="c${n}">` +
        `<span dir="auto" style="unicode-bidi:plaintext">${esc(c.text)}` +
        `</span></div>`,
    )
    .join("\n");
  const on = { opacity: 1 };
  const off = { opacity: 0 };
  const anims: Anim[] = i.cues.flatMap((c, n) => [
    anim(`#c${n}`, c.start, 0.01, off, on, "linear"),
    anim(`#c${n}`, c.end - 0.01, 0.01, on, off, "linear"),
  ]);
  return { html, css: CSS, anims, duration, dir };
}
