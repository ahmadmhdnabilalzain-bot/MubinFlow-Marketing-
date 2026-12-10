// Captions from timed words: cues, SRT and WebVTT text, and a check on
// reading speed. Also the word being said at a moment, for words
// burned onto the picture. Does the same job as the caption tools of
// digitalsamba/agent-video-toolkit (word captions, SRT and VTT, a
// reading-pace check); written by us, no code copied. Arabic is cut
// and timed like any text; joining and direction are the renderer's.

export type TimedWord = { text: string; start: number; end: number };
export type Cue = { start: number; end: number; text: string };
export type CueOptions = {
  maxChars?: number; maxLines?: number; maxSeconds?: number;
  minSeconds?: number;
};

const BREAK = /[.!?؟…]$/;
const SOFT = /[,;:،؛]$/;

/** Group words into cues: break at a sentence end, at a long gap, or
 * when the line budget is spent. Words are never split. */
export function toCues(words: TimedWord[], o: CueOptions = {}): Cue[] {
  const cap = (o.maxChars ?? 42) * (o.maxLines ?? 2);
  const maxS = o.maxSeconds ?? 6;
  const cues: Cue[] = [];
  let cur: TimedWord[] = [];
  const flush = () => {
    if (cur.length === 0) return;
    cues.push({ start: cur[0]!.start, end: cur[cur.length - 1]!.end,
      text: cur.map((w) => w.text).join(" ") });
    cur = [];
  };
  for (const w of words) {
    const len = cur.map((x) => x.text).join(" ").length + w.text.length;
    const span = cur.length === 0 ? 0 : w.end - cur[0]!.start;
    if (cur.length > 0 && (len + 1 > cap || span > maxS)) flush();
    cur.push(w);
    if (BREAK.test(w.text)) flush();
    else if (SOFT.test(w.text) && cur.length >= 4) flush();
  }
  flush();
  return holdMinimum(cues, o.minSeconds ?? 1);
}

/** A cue shorter than `min` is held on screen, up to the next cue. */
function holdMinimum(cues: Cue[], min: number): Cue[] {
  return cues.map((c, i) => {
    const next = cues[i + 1]?.start ?? Infinity;
    const end = Math.max(c.end, Math.min(c.start + min, next));
    return { ...c, end };
  });
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** 1.5 -> "00:00:01,500" (SRT) or "00:00:01.500" (VTT). */
export function stamp(sec: number, sep: "," | "."): string {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor(ms / 60_000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}${sep}${pad(ms % 1000, 3)}`;
}

/** Wrap a cue's text onto at most `lines` lines of `maxChars`. */
export function wrap(text: string, maxChars = 42, lines = 2): string {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    if (line !== "" && (line + " " + w).length > maxChars) {
      out.push(line);
      line = w;
    } else line = line === "" ? w : `${line} ${w}`;
  }
  if (line !== "") out.push(line);
  return out.slice(0, lines - 1).concat(out.slice(lines - 1)
    .join(" ")).join("\n");
}

export function toSrt(cues: Cue[], o: CueOptions = {}): string {
  return cues.map((c, i) => `${i + 1}\n${stamp(c.start, ",")} --> `
    + `${stamp(c.end, ",")}\n${wrap(c.text, o.maxChars, o.maxLines)}\n`)
    .join("\n");
}

export function toVtt(cues: Cue[], o: CueOptions = {}): string {
  const body = cues.map((c) => `${stamp(c.start, ".")} --> `
    + `${stamp(c.end, ".")}\n${wrap(c.text, o.maxChars, o.maxLines)}\n`)
    .join("\n");
  return `WEBVTT\n\n${body}`;
}

export type CaptionIssue = { cue: number; code: string; message: string };

/** Reading checks: speed in characters a second, time on screen,
 * overlap with the next cue. */
export function checkReading(cues: Cue[], maxCps = 17, minSeconds = 1):
CaptionIssue[] {
  const out: CaptionIssue[] = [];
  cues.forEach((c, i) => {
    const d = c.end - c.start;
    const cps = c.text.length / Math.max(d, 0.001);
    if (cps > maxCps) out.push({ cue: i, code: "too-fast",
      message: `${cps.toFixed(1)} characters a second; max ${maxCps}` });
    if (d < minSeconds) out.push({ cue: i, code: "too-short",
      message: `${d.toFixed(2)} s on screen; min ${minSeconds}` });
    const n = cues[i + 1];
    if (n !== undefined && n.start < c.end) out.push({ cue: i,
      code: "overlap", message: "runs into the next cue" });
  });
  return out;
}

/** The word being said at time `t`, or the last one before it; the
 * index into `words`, or -1 before the first. */
export function activeWord(words: TimedWord[], t: number): number {
  let at = -1;
  for (const [i, w] of words.entries()) {
    if (w.start <= t) at = i;
    else break;
  }
  return at;
}

/** Timed words from a script when only the audio's length is known:
 * time is shared by letters, so long words take longer. */
export function spreadWords(text: string, start: number, end: number):
TimedWord[] {
  const toks = text.split(/\s+/).filter((t) => t !== "");
  const total = toks.reduce((n, t) => n + t.length + 1, 0);
  let at = start;
  return toks.map((t) => {
    const d = (end - start) * (t.length + 1) / total;
    const w = { text: t, start: at, end: at + d };
    at += d;
    return w;
  });
}
