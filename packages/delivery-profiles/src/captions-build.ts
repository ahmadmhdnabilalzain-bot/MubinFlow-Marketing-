// Captions from words: words are grouped into captions that fit the
// limits, broken into lines, and timed to be readable. A caption
// ends at a sentence end, a speaker change, a long pause, or when
// the next word would not fit the lines, the time or the reading
// speed. Where words run too fast to read, the caption stays up a
// little longer, never into the next caption.
import type {
  CaptionLanguage, CaptionLimits, CaptionWord, Cue,
} from "./captions-types";
import {
  directionOf, endsSentence, readLength, splitLines,
} from "./captions-text";

const join = (ws: CaptionWord[]) => ws.map((w) => w.text).join(" ");

function fits(ws: CaptionWord[], l: CaptionLimits): boolean {
  if (ws.length === 1) return true;
  const text = join(ws);
  const secs = Math.max(ws[ws.length - 1]!.end - ws[0]!.start,
    l.minSeconds);
  return splitLines(text, l) !== null && secs <= l.maxSeconds
    && readLength(text) / secs <= l.maxCharsPerSecond;
}

/** Groups words into runs, each one caption. */
export function groupWords(words: CaptionWord[], l: CaptionLimits):
CaptionWord[][] {
  const runs: CaptionWord[][] = [];
  let cur: CaptionWord[] = [];
  for (const w of words) {
    const last = cur[cur.length - 1];
    const split = last !== undefined && (w.speaker !== last.speaker
      || w.start - last.end > l.pauseSeconds || endsSentence(last.text)
      || !fits([...cur, w], l));
    if (split) { runs.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) runs.push(cur);
  return runs;
}

/** Sets each caption's end: long enough to read and to see, no
 * longer than the most, and `gapSeconds` before the next. */
function retime(cues: Cue[], l: CaptionLimits): void {
  cues.forEach((c, i) => {
    const need = Math.max(l.minSeconds,
      readLength(c.lines.join(" ")) / l.maxCharsPerSecond);
    const room = i + 1 < cues.length
      ? cues[i + 1]!.start - l.gapSeconds : Infinity;
    const wanted = Math.min(Math.max(c.end, c.start + need),
      c.start + l.maxSeconds);
    // A short floor keeps a caption visible, never over the next one.
    const next = cues[i + 1]?.start ?? Infinity;
    c.end = Math.max(Math.min(wanted, room), Math.min(c.start + 0.2, next));
  });
}

/** Builds the captions for `words`, in order; words must be sorted
 * by start time. */
export function buildCues(words: CaptionWord[], language: CaptionLanguage,
  l: CaptionLimits): Cue[] {
  const clean = words.filter((w) => w.text.trim().length > 0);
  const cues = groupWords(clean, l).map((ws, i): Cue => {
    const text = join(ws);
    return { index: i + 1, start: ws[0]!.start, end: ws.at(-1)!.end,
      lines: splitLines(text, l) ?? [text],
      direction: directionOf(text, language), words: ws,
      ...(ws[0]!.speaker ? { speaker: ws[0]!.speaker } : {}) };
  });
  retime(cues, l);
  return cues;
}
