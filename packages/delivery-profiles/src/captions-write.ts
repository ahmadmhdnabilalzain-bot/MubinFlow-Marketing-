// SRT and WebVTT files from captions. WebVTT: https://www.w3.org/TR/
// webvtt1/ (a `WEBVTT` line, then cues timed `HH:MM:SS.mmm -->
// HH:MM:SS.mmm`; `&`, `<` and `>` in the text are escaped as
// character references), read on 2026-12-10. SubRip has no standard:
// the form is the long-used one (a number, `HH:MM:SS,mmm --> ...`,
// the lines, a blank line); WebVTT parsers and most players take it.
// Right-to-left lines: each line of an Arabic caption is wrapped in
// a right-to-left embedding (U+202B ... U+202C), so a Latin brand
// name at the start of a line, or a full stop at its end, still sits
// where an Arabic reader expects. The lines stay in reading order.
import type { Cue } from "./captions-types";

const RLE = "‫", PDF = "‬";

/** `HH:MM:SS<sep>mmm`, rounded to the millisecond. */
export function stamp(seconds: number, sep: "," | "."): string {
  const ms = Math.round(Math.max(0, seconds) * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3_600_000))}:${p(Math.floor(ms / 60_000) % 60)}`
    + `:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
}

const lineOf = (c: Cue, s: string) =>
  c.direction === "rtl" ? `${RLE}${s}${PDF}` : s;

/** A SubRip file. */
export function toSrt(cues: Cue[]): string {
  return cues.map((c) => `${c.index}\n${stamp(c.start, ",")} --> `
    + `${stamp(c.end, ",")}\n`
    + c.lines.map((s) => lineOf(c, s.replace(/-->/g, "->"))).join("\n")
    + "\n").join("\n");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

/** A WebVTT file. */
export function toVtt(cues: Cue[]): string {
  const body = cues.map((c) => `${c.index}\n${stamp(c.start, ".")} --> `
    + `${stamp(c.end, ".")}\n`
    + c.lines.map((s) => lineOf(c, esc(s))).join("\n") + "\n");
  return `WEBVTT\n\n${body.join("\n")}`;
}
