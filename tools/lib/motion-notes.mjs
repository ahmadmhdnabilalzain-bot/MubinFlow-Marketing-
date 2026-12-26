// LEDGER 4or, 4os: a video is judged from words, not stills. Gemini
// Flash watches it and writes what happens (tools/lib/motion-gemini.mjs);
// code measures the figures (motion-measure.mjs); Opus judges from both.
// This file holds the rules a note must meet, the store
// (org/motion-notes/<sha256 of the video>.json) and the text a judge is
// given in the place of frames. A video with no valid note is a gap.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const NOTES_DIR = 'org/motion-notes';
// a path, not new URL('../../'): the app's bundler reads that as a file
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const RULES = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/motion-note-rules.json'), 'utf8'));
/** The shared video sheet (LEDGER 4oy, 4oz): org/video-sheet.json. */
export const SHEET = JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/video-sheet.json'), 'utf8'));
export const MIN_WORDS = RULES.minWords;
export const WORDS_PER_BLOCK = RULES.wordsPerBlock;
export const BLOCK_SECONDS = RULES.blockSeconds;
export const FREE_SECONDS = RULES.freeSeconds;
export const MAX_GAP_SECONDS = RULES.maxGapSeconds;
/** The full breakdown (LEDGER 4ou), each a required section. */
export const SECTIONS = RULES.sections;
/** Sections that are "none" when the video has no sound track. */
const SOUND = RULES.soundSections;
const NONE = /^\W*(none|nothing|n\/a|not applicable|no)\W*$/i;
const FIELDS = ['what', 'direction', 'speed', 'easing'];
const ARABIC = new RegExp('[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF'
  + '\\uFB50-\\uFDFF\\uFE70-\\uFEFF]');

/** A video's hash, the key of its note (the .sha256 lists' hash). */
export const hashOf = (bytes) => crypto.createHash('sha256')
  .update(bytes).digest('hex');

const countWords = (t) => String(t ?? '').trim().split(/\s+/)
  .filter(Boolean).length;

/** The fewest words a note of a video this long may have (4os): 300,
 * and 150 more for every 10 seconds after the first 20, a started block
 * counting whole (28.5 s is one block: 450). */
export function wordFloor(durationS) {
  const extra = Math.ceil(Math.max(0, durationS - FREE_SECONDS)
    / BLOCK_SECONDS);
  return MIN_WORDS + WORDS_PER_BLOCK * extra;
}

/** The words of a note, counted by code: every timeline field and every
 * section (a count the model gives is never used). */
export function wordsOf(note) {
  const t = (note.timeline ?? []).flatMap((e) => FIELDS.map((k) => e[k]));
  const s = SECTIONS.map((k) => note.sections?.[k]);
  const sh = Object.values(note.sheet ?? {});
  return [...t, ...s, ...sh].reduce((n, x) => n + countWords(x), 0);
}

/** The sheet parts a note must write: those of every sheet an
 * archetype it names points to. */
export function sheetParts(archetypes) {
  const sheets = new Set((archetypes ?? []).map((a) =>
    SHEET.archetypes[a?.kind]).filter(Boolean));
  return [...sheets].sort().flatMap((k) => SHEET.sheets[k].parts
    .map((p) => ({ ...p, sheet: k })));
}

const textOf = (note, name) => String(note.sections?.[name] ?? '');

/** What is wrong with the sheet part of a note (4oy, 4oz): the
 * archetype of every stretch, each part written, each check met. */
export function sheetProblems(note) {
  const d = note.measured.durationS;
  const rows = Array.isArray(note.archetypes) ? note.archetypes : [];
  if (rows.length === 0) return ['no archetype named'];
  const bad = rows.filter((a) => !SHEET.archetypes[a?.kind]
    || !num(a.from) || !num(a.to) || a.to <= a.from);
  if (bad.length > 0) return ['an archetype is unknown or has no time'];
  const out = [];
  const gap = longestGap(rows.map((a) => ({ start: a.from, end: a.to })), d);
  if (gap > MAX_GAP_SECONDS) out.push(`archetypes leave ${gap.toFixed(1)} s`);
  for (const p of sheetParts(rows)) {
    const v = p.key ? String(note.sheet?.[p.key] ?? '') : null;
    if (p.key && countWords(v) === 0) out.push(`sheet part ${p.key} empty`);
    if (p.key && NONE.test(v) && !p.noneOk) out.push(`sheet ${p.key} none`);
    for (const r of p.requires ?? []) {
      const on = r.when ? note.measured[r.when] !== false : true;
      const text = r.section ? textOf(note, r.section) : v;
      if (on && !new RegExp(r.pattern, 'i').test(text)) {
        out.push(`${p.key ?? r.section}: needs ${r.why}`);
      }
    }
  }
  return out;
}

/** The longest stretch of the video the timeline leaves out: from 0 to
 * the first entry, between entries, and from the last to the end. */
export function longestGap(timeline, durationS) {
  const rows = [...timeline].sort((a, b) => a.start - b.start);
  let end = 0;
  let gap = 0;
  for (const r of rows) {
    gap = Math.max(gap, r.start - end);
    end = Math.max(end, r.end);
  }
  return Math.max(gap, durationS - end);
}

/** A section that is only "none" is allowed when code confirms it: no
 * sound track (sfx, music, voice-over), no cut (transitions). */
export function noneProblems(note) {
  const m = note.measured;
  const ok = (k) => (SOUND.includes(k) && m.hasAudio === false)
    || (k === 'transitions' && m.cutCount === 0);
  return SECTIONS.filter((k) => NONE.test(String(note.sections?.[k] ?? ''))
    && !ok(k)).map((k) => `section ${k} says none and code does not `
    + 'confirm it');
}

const num = (v) => typeof v === 'number' && Number.isFinite(v);

function entryProblems(e, i, durationS) {
  const at = `timeline[${i}]`;
  const out = [];
  if (!num(e?.start) || !num(e?.end) || e.start < 0 || e.end <= e.start) {
    return [`${at}: start and end are not a stretch of time`];
  }
  if (e.start > durationS + 0.5) out.push(`${at}: starts after the end`);
  for (const k of FIELDS) {
    if (countWords(e[k]) === 0) out.push(`${at}: ${k} is empty`);
  }
  if (typeof e.smooth !== 'boolean') out.push(`${at}: smooth is not yes/no`);
  return out;
}

/** Where the Arabic captions are (time and region, 0 to 1 of the
 * picture); Gemini gives no Arabic words (4na), code cuts the crops. */
export function arabicBoxProblems(note) {
  const rows = note.arabicCaptions ?? [];
  if (!Array.isArray(rows)) return ['arabicCaptions is not a list'];
  const d = note.measured.durationS;
  return rows.flatMap((c, i) => {
    const b = c?.box;
    const good = num(c?.at) && c.at >= 0 && c.at <= d && b
      && [b.x, b.y, b.w, b.h].every(num) && b.x >= 0 && b.y >= 0
      && b.w >= 0.02 && b.h >= 0.01 && b.x + b.w <= 1.001
      && b.y + b.h <= 1.001;
    return good ? [] : [`arabicCaptions[${i}]: no time and region`];
  });
}

/** What is wrong with a note (an empty list: it may be used). The
 * figures it holds are those of `measured`, never the model's. */
export function noteProblems(note) {
  const d = note?.measured?.durationS;
  if (!num(d) || d <= 0) return ['the note has no measured duration'];
  const rows = Array.isArray(note.timeline) ? note.timeline : [];
  if (rows.length === 0) return ['the timeline is empty'];
  const out = rows.flatMap((e, i) => entryProblems(e, i, d));
  for (const k of SECTIONS) {
    if (countWords(note.sections?.[k]) === 0) {
      out.push(`section ${k} is empty`);
    }
  }
  out.push(...noneProblems(note), ...arabicBoxProblems(note),
    ...sheetProblems(note));
  if (out.length > 0) return out;
  const gap = longestGap(rows, d);
  if (gap > MAX_GAP_SECONDS) {
    out.push(`the timeline leaves ${gap.toFixed(1)} s with no entry `
      + `(at most ${MAX_GAP_SECONDS} s)`);
  }
  const words = wordsOf(note);
  if (words < wordFloor(d)) {
    out.push(`${words} words; a video of ${d} s needs ${wordFloor(d)}`);
  }
  const { arabicVoice: _speech, ...gemini } = note; // code's, not Gemini's
  if (ARABIC.test(JSON.stringify(gemini))) {
    out.push('the note holds Arabic script (English only, 4na)');
  }
  return out;
}

/** A video that has no valid note: the judge may not be given it. */
export class MotionNoteGap extends Error {
  constructor(message) { super(`motion note gap: ${message}`); }
}

export const notePath = (hash, root = ROOT) => path.join(root, NOTES_DIR,
  `${hash}.json`);

const WIDTH = 64;

/** A long text as lines of at most WIDTH characters (a JSON file keeps
 * every line within 80); a word longer than that is cut. */
export function wrapText(text) {
  const lines = [];
  let line = '';
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    for (let i = 0; i < w.length; i += WIDTH) {
      const part = w.slice(i, i + WIDTH);
      if (line && line.length + 1 + part.length > WIDTH) {
        lines.push(line);
        line = part;
      } else line = line ? `${line} ${part}` : part;
    }
  }
  return line ? [...lines, line] : lines;
}

const join = (v) => Array.isArray(v) ? v.join(' ') : v;
const mapText = (note, f) => ({ ...note,
  sheet: Object.fromEntries(Object.entries(note.sheet ?? {})
    .map(([k, v]) => [k, f(v)])),
  timeline: (note.timeline ?? []).map((e) => ({ ...e, ...Object.fromEntries(
    FIELDS.map((k) => [k, f(e[k])])) })),
  sections: Object.fromEntries(Object.entries(note.sections ?? {})
    .map(([k, v]) => [k, f(v)])) });

/** The note stored for a video's hash, or null when there is none. The
 * file keeps each text as lines; they are joined here. */
export function readNote(hash, root = ROOT) {
  const f = notePath(hash, root);
  if (!fs.existsSync(f)) return null;
  return mapText(JSON.parse(fs.readFileSync(f, 'utf8')), join);
}

/** The valid note of a video's bytes; a gap error when there is none or
 * it breaks the rules (frames are never the fallback). */
export function noteFor(bytes, name = 'video', root = ROOT) {
  const hash = hashOf(bytes);
  const note = readNote(hash, root);
  if (!note) {
    throw new MotionNoteGap(`${name} has no note ${NOTES_DIR}/${hash}.json`
      + ' (reference films: node tools/motion-notes.mjs)');
  }
  const bad = note.sha256 === hash ? noteProblems(note)
    : ['the note is for another video'];
  if (bad.length > 0) {
    throw new MotionNoteGap(`${name}: ${bad.join('; ')}`);
  }
  return note;
}

/** Writes a note that meets the rules, under its video's hash. */
export function writeNote(note, root = ROOT) {
  const bad = noteProblems(note);
  if (bad.length > 0) throw new Error(`not stored: ${bad.join('; ')}`);
  fs.mkdirSync(path.join(root, NOTES_DIR), { recursive: true });
  fs.writeFileSync(notePath(note.sha256, root),
    `${JSON.stringify(mapText(note, wrapText), null, 2)}\n`);
}

const f1 = (n) => n.toFixed(1);

const NAMES = { sfx: 'SFX', cta: 'call to action', endingLoop:
  'ending and loop', voiceover: 'voice-over' };

/** The text a judge reads in the place of the video: the figures
 * measured by code, then what Gemini saw, in time order. */
export function judgeText(name, note) {
  const m = note.measured;
  const sound = m.hasAudio ? `sound ${m.sampleRateHz} Hz, loudness `
    + `${m.loudnessLufs} LUFS` : 'no sound track';
  const head = `[${name}: a video, given as notes and figures]\n`
    + `Measured by code (true): ${f1(m.durationS)} s, ${m.width}x`
    + `${m.height} (${m.aspectRatio}), frame rate ${m.fpsStated} stated `
    + `and ${m.fpsAverage} average, ${m.frames} frames, `
    + `${m.duplicateFrames} repeating the one before, ${m.droppedFrames} `
    + `dropped, ${m.cutCount} cuts at [${m.cutTimes.join(', ')}] s, `
    + `${sound}.\n`
    + 'Written by a reader that watched it and judged nothing:\n';
  const rows = [...note.timeline].sort((a, b) => a.start - b.start)
    .map((e) => `${f1(e.start)}-${f1(e.end)} s: ${e.what} Direction: `
      + `${e.direction}. Speed: ${e.speed}. Easing: ${e.easing}. `
      + `${e.smooth ? 'Smooth' : 'Not smooth'}.`);
  const parts = SECTIONS.map((k) => `${NAMES[k] ?? k}: ${note.sections[k]}`);
  const kinds = note.archetypes.map((a) => `${a.kind} ${f1(a.from)}-`
    + `${f1(a.to)} s`).join(', ');
  const sheet = sheetParts(note.archetypes).filter((p) => p.key)
    .map((p) => `${p.title} (sheet ${p.sheet}): ${note.sheet[p.key]}`);
  const voice = note.arabicVoice ? `Arabic voice-over, read by speech-to-`
    + `text (not by Gemini): ${note.arabicVoice.map((w) => w.text)
      .join(' ')} (${f1(note.arabicVoice[0]?.start ?? 0)}-`
    + `${f1(note.arabicVoice.at(-1)?.end ?? 0)} s)\n` : '';
  return `${head}Archetype: ${kinds}.\n${voice}${sheet.join('\n')}\n`
    + `${rows.join('\n')}\n${parts.join('\n')}`;
}
