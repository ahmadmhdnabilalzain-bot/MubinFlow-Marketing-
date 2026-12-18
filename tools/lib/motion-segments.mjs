// LEDGER 4os: a long video cannot be described in one answer that meets
// the floor (a model writes about 1,500 words at most in one go), so it
// is described in parts of at most SEGMENT_S seconds. Each part meets
// the floor of its own length; the parts are merged into one note.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SECTIONS } from './motion-notes.mjs';

export const WHOLE_MAX_S = 60;
export const SEGMENT_S = 45;

/** The parts of a video this long: [{ start, length }] (one when it is
 * short enough to describe whole). */
export function planSegments(durationS) {
  if (durationS <= WHOLE_MAX_S) return [{ start: 0, length: durationS }];
  const n = Math.ceil(durationS / SEGMENT_S);
  const length = durationS / n;
  return Array.from({ length: n }, (_, i) => ({ start: length * i,
    length }));
}

/** A part of a file as small mp4 bytes (720 p, with its sound). */
export function cutPart(file, seg) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-part-'));
  const out = path.join(dir, 'part.mp4');
  try {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(seg.start),
      '-t', String(seg.length), '-i', file, '-vf',
      'scale=-2:min(720\\,ih)', '-c:v', 'libx264', '-crf', '30',
      '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '64k', out]);
    return new Uint8Array(fs.readFileSync(out));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const shift = (n, by) => Math.round((n + by) * 1000) / 1000;
const span = (seg, k) => `[${seg.start.toFixed(1)}-${(seg.start
  + seg.length).toFixed(1)} s]`;

/** The sheet fields of every part, each joined with its time span. */
function mergeSheet(parts) {
  const keys = new Set(parts.flatMap(({ answer }) => Object.keys(
    answer.sheet ?? {})));
  return Object.fromEntries([...keys].map((k) => [k, parts.filter(
    ({ answer }) => answer.sheet?.[k]).map(({ seg, answer }) =>
    `${span(seg)} ${answer.sheet[k]}`).join(' ')]));
}

/** The parts' answers (each in its own time, from 0) as one answer in
 * the video's time. */
export function mergeAnswers(parts) {
  return {
    timeline: parts.flatMap(({ seg, answer }) => answer.timeline.map(
      (e) => ({ ...e, start: shift(e.start, seg.start),
        end: shift(e.end, seg.start) }))),
    sections: Object.fromEntries(SECTIONS.map((k) => [k, parts.map(
      ({ seg, answer }) => `${span(seg)} ${answer.sections[k]}`)
      .join(' ')])),
    archetypes: parts.flatMap(({ seg, answer }) => (answer.archetypes
      ?? []).map((a) => ({ ...a, from: shift(a.from, seg.start),
      to: shift(a.to, seg.start) }))),
    sheet: mergeSheet(parts),
    arabicCaptions: parts.flatMap(({ seg, answer }) => (answer
      .arabicCaptions ?? []).map((c) => ({ ...c,
      at: shift(c.at, seg.start) }))) };
}
