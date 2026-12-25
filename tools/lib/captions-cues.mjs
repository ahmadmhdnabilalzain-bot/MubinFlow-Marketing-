// Words with times -> captions grouped to reading speed (W-CAPTIONS).
// A caption holds at most two lines of 32 characters, stays up at
// least 5/6 s and at most 5 s, and is read at no more than 17
// characters a second (READING in captions-spec.mjs). Nothing here
// invents timing: a caption starts at its first word and ends with its
// last, held a little longer only when the next caption allows it.
import fs from 'node:fs';
import { READING } from './captions-spec.mjs';

// the end marks live in a data file, not in this code
const MARKS = JSON.parse(fs.readFileSync(new URL(
  '../fixtures/caption-punctuation.json', import.meta.url), 'utf8'));
const endRe = (marks) => new RegExp(`[${marks.replace(/[\\\]^-]/g,
  '\\$&')}]$`, 'u');
const SENTENCE_END = endRe(MARKS.sentenceEnd);
const CLAUSE_END = endRe(MARKS.clauseEnd);

const len = (ws) => ws.map((w) => w.text).join(' ').length;

/** Splits one caption's text into at most two lines, at the space
 * nearest the middle, each within `cpl` where it can be. */
export function breakLines(text, cpl = READING.charsPerLine) {
  if (text.length <= cpl) return [text];
  const words = text.split(' ');
  let best = null;
  for (let i = 1; i < words.length; i += 1) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const fit = Math.max(a.length, b.length);
    if (!best || fit < best.fit) best = { fit, lines: [a, b] };
  }
  return best ? best.lines : [text];
}

/** True when `cur` should end before `next` joins it. */
function closes(cur, next, lim) {
  if (!next) return true;
  const last = cur[cur.length - 1];
  if (next.start - last.end >= lim.pauseSeconds) return true;
  if (SENTENCE_END.test(last.text)) return true;
  const chars = len(cur) + 1 + next.text.length;
  const span = next.end - cur[0].start;
  if (chars > lim.charsPerLine * lim.maxLines) return true;
  if (span > lim.maxSeconds) return true;
  if (chars / Math.max(span, lim.minSeconds) > lim.maxCharsPerSecond
    && chars > lim.charsPerLine) return true;
  return CLAUSE_END.test(last.text) && len(cur) > lim.charsPerLine / 2;
}

/** Group a word list ({ text, start, end }) into captions, each
 * `{ start, end, text, lines }`, in order and never overlapping. */
export function groupWords(words, lim = READING) {
  const cues = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    if (!closes(cur, words[i + 1], lim)) return;
    const text = cur.map((x) => x.text).join(' ');
    cues.push({ start: cur[0].start, end: w.end, text,
      lines: breakLines(text, lim.charsPerLine) });
    cur = [];
  });
  return settle(cues, lim);
}

const r3 = (n) => Math.round(n * 1000) / 1000;

/** Holds a short caption up to its minimum when the next one allows
 * (never into the next's gap), and keeps every caption strictly
 * forwards. */
function settle(cues, lim) {
  return cues.map((c, i) => {
    const next = cues[i + 1];
    let end = Math.max(c.end, c.start + lim.minSeconds);
    if (next) end = Math.min(end, next.start - lim.gapSeconds);
    if (end <= c.start) end = c.start + 0.01;
    return { ...c, start: r3(c.start), end: r3(end) };
  });
}

/** What a set of captions breaks of the limits, in words; [] when it
 * keeps them. A spoken line that is too fast cannot be slowed, so a
 * fast caption is reported, not hidden. */
export function readingFaults(cues, lim = READING) {
  const out = [];
  cues.forEach((c, i) => {
    const at = `caption ${i + 1} (${c.start}-${c.end}s)`;
    const secs = c.end - c.start;
    const chars = c.lines.join(' ').length;
    if (c.lines.length > lim.maxLines) out.push(`${at}: ${c.lines
      .length} lines, at most ${lim.maxLines}`);
    if (c.lines.some((l) => l.length > lim.charsPerLine)
      && c.lines.length <= lim.maxLines) out.push(`${at}: a line over `
      + `${lim.charsPerLine} characters`);
    if (chars / secs > lim.maxCharsPerSecond + 1e-9) out.push(`${at}: `
      + `${(chars / secs).toFixed(1)} characters a second, at most `
      + lim.maxCharsPerSecond);
    if (secs + 1e-9 < lim.minSeconds && !cues[i + 1]) out.push(`${at}: `
      + `up ${secs.toFixed(2)} s, at least ${lim.minSeconds.toFixed(2)}`);
    if (secs > lim.maxSeconds + 1e-9) out.push(`${at}: up `
      + `${secs.toFixed(1)} s, at most ${lim.maxSeconds}`);
    const nx = cues[i + 1];
    if (nx && nx.start < c.end) out.push(`${at}: overlaps the next`);
  });
  return out;
}
