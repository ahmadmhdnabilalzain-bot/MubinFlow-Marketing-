import type { Cue } from "./schema";

function stamp(t: number, sep: "," | "."): string {
  const ms = Math.round(t * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(h)}:${p(m)}:${p(s)}${sep}${p(ms % 1000, 3)}`;
}

function clean(text: string): string {
  return text.replace(/\r?\n+/g, " ").replace(/-->/g, "→").trim();
}

/** SubRip. Arabic is written in logical order; players apply the
 * bidirectional rules, so nothing is reversed here. */
export function toSrt(cues: Cue[]): string {
  return (
    cues
      .map(
        (c, i) =>
          `${i + 1}\n${stamp(c.start, ",")} --> ${stamp(c.end, ",")}\n` +
          clean(c.text),
      )
      .join("\n\n") + "\n"
  );
}

export function toVtt(cues: Cue[]): string {
  const body = cues
    .map(
      (c) =>
        `${stamp(c.start, ".")} --> ${stamp(c.end, ".")}\n` +
        clean(c.text).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    )
    .join("\n\n");
  return `WEBVTT\n\n${body}\n`;
}
