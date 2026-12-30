// LEDGER 4or: the one Gemini text call that is allowed. Gemini Flash
// watches a video and writes what happens in English; it gives no
// score and judges nothing. English only, never Arabic text (4na): the
// words of an Arabic screen are named "Arabic text", not copied. The
// call goes through the usage gateway (job INT-motion-notes, role
// motion-notes); a note below the floor of 4os is asked for again, up
// to three more times, then reported, never used.
<<<<<<< HEAD
import { answeredMedia } from './paid-answers.mjs';
import { claimAudit } from './film-watch-hold.mjs';
||||||| merged common ancestors
import { claimAudit } from './film-watch-hold.mjs';
=======
import { claimAudit, claimClientFilm } from './film-watch-hold.mjs';
>>>>>>> origin/claude/w-fourth-join
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { auditProblems } from './film-audit.mjs';
import { geminiRefusal } from './gemini-role.mjs';
import { GEMINI_V1BETA, geminiFetch } from './gemini-door.mjs';
import { assertSeen, UnseenPiece } from './seen-piece.mjs';
import { withUsage } from './usage.mjs';
import { measureVideo } from './motion-measure.mjs';
import { voiceOf } from './motion-voice.mjs';
import { cutPart, mergeAnswers, planSegments } from './motion-segments.mjs';
import {
  hashOf, judgeText, MotionNoteGap, noteProblems, readNote, SECTIONS, SHEET,
  wordFloor, wordsOf, writeNote,
} from './motion-notes.mjs';

export const MOTION_MODEL = 'gemini-3.8-flash';
export const MOTION_JOB = 'INT-motion-notes';
export const MOTION_ROLE = 'film-editor';
export const MOTION_USE = 'video-notes';
export const REDOS = 3;
const FPS = 10;
const RELAY = `${GEMINI_V1BETA}/models/`;
const MIME = { '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mov': 'video/quicktime' };

const COVER = {
  hook: 'the first 3 seconds and why they stop the scroll or not',
  shots: 'each shot: start, end, framing, camera move, subject, action',
  captions: 'words on screen with timing, position, size, style, entry '
    + 'and exit',
  transitions: 'each: type, time, duration',
  effects: 'effects and VFX',
  sfx: 'each sound effect, timed, on a cut or an action',
  music: 'style, tempo, energy curve, cuts on the beat or not',
  voiceover: 'words, timing, tone, pace',
  colour: 'colour and grade', typography: 'type faces, weights, sizes',
  pacing: 'cuts per second, where it speeds up or slows down',
  branding: 'logo, product, name, and when each shows',
  cta: 'the call to action: words and timing',
  endingLoop: 'how it ends, and whether it loops',
};

/** The sheets, as the prompt gives them: each part with what to write
 * (the shared template, org/video-sheet.json). */
export function sheetPrompt() {
  const one = (k) => `Sheet ${k} (${SHEET.sheets[k].title}):\n`
    + SHEET.sheets[k].parts.map((p) => `${p.n}. ${p.title}: `
      + `${p.ask.join(' ')}${p.key ? ` [field sheet.${p.key}]`
        : ` [no field: already in ${(p.maps ?? []).join(' and ')}]`}`)
      .join('\n');
  return `${one('A')}\n${one('B')}`;
}

/** What Gemini is asked: the full breakdown (4ou), the floor of this
 * video spelled out, and the facts code has already measured. */
export function promptFor(m, problems = [], part = null) {
  const floor = wordFloor(m.durationS);
  const redo = problems.length === 0 ? '' : '\n\nYour last answer was '
    + `refused: ${problems.join('; ')}. Write it again, `
    + `${problems.some((p) => /output limit/.test(p)) ? 'tighter'
      : 'fuller'}.`;
  const sound = m.hasAudio ? 'It has a sound track.'
    : 'It has no sound track: sfx, music and voiceover are "none".';
  return 'You watch a video for a motion designer who cannot watch or '
    + 'hear it. Write a full breakdown, in English only, in great '
    + 'detail. Judge nothing and give no score or opinion of quality.\n'
    + (part ? `This clip is part ${part.n} of ${part.of} of a longer `
      + 'video; its times start at 0.\n' : '')
    + `The video lasts ${m.durationS} s, ${m.aspectRatio}. ${sound} Code `
    + `found ${m.cutCount} cuts at [${m.cutTimes.join(', ')}] s.\n`
    + (m.analystAsks ? 'The analyst who asked for this asks you to look '
      + `at this closely and answer in your breakdown: ${m.analystAsks}\n`
      : '')
    + `Write at least ${floor} words in all (aim for `
    + `${Math.ceil(floor * 1.3)}, so a short count still clears it). `
    + 'Cover every moment: no stretch of more than 2 seconds may be '
    + 'left out of the timeline. Each stretch between two cuts is a shot: '
    + 'give every shot at least one entry of its own, and let no entry '
    + 'run over a cut. Name each thing that moves, where it '
    + 'starts and ends, its direction, speed, easing (soft or abrupt '
    + 'start and stop) and whether it moves smoothly.\n'
    + 'Answer with JSON only: {"timeline":[{"start":seconds,"end":'
    + 'seconds,"what":"...","direction":"...","speed":"...","easing":'
    + '"...","smooth":true|false}],"sections":{'
    + `${SECTIONS.map((k) => `"${k}":"..."`).join(',')}},`
    + '"archetypes":[{"kind":"...","from":seconds,"to":seconds}],'
    + '"sheet":{"<field>":"..."},'
    + '"arabicCaptions":[{"at":seconds,"box":{"x":0-1,"y":0-1,"w":0-1,'
    + '"h":0-1}}]}.\nFirst name the archetype of each stretch of the '
    + `film (${Object.keys(SHEET.archetypes).join(', ')}; motion-graphics `
    + 'is sheet A, all others sheet B; a mixed film gets both, split by '
    + 'time range, the stretches covering the whole film). Then write '
    + 'the sheet for each archetype named, in the "sheet" object, using '
    + 'only the fields listed; parts without a field are written in the '
    + `sections, not repeated.\n${sheetPrompt()}\nThe typography `
    + 'section must say "baked" or "overlay" (or "no on-screen text"); '
    + 'where the film has sound the music section must give the tempo '
    + 'and say "measured" or "estimated"; the artDirection field must '
    + 'give hex colours.\nThe sections: '
    + `${SECTIONS.map((k) => `${k} (${COVER[k]})`).join('; ')}. Every `
    + 'section is filled; never write only "none": say what you see or '
    + 'hear, or that nothing of the kind appears and what is there '
    + 'instead. Arabic: never write Arabic letters or words anywhere; '
    + 'for each Arabic caption give its time and its region in '
    + 'arabicCaptions (a fraction of the picture, from the top left) '
    + 'and in the text say "Arabic caption" with its timing and '
    + `placement only.${redo}`;
}

function bodyOf(bytes, mime, prompt) {
  return JSON.stringify({ contents: [{ role: 'user', parts: [
    { inline_data: { mime_type: mime, data: Buffer.from(bytes)
      .toString('base64') }, video_metadata: { fps: FPS } },
    { text: prompt }] }],
  generationConfig: { responseMimeType: 'application/json',
    maxOutputTokens: 16384, thinkingConfig: { thinkingLevel: 'low' } } });
}

/** The model's answer (its JSON text) as an object, or throws. */
export function parseAnswer(text) {
  const clean = String(text).replace(/^```(?:json)?\s*|\s*```$/g, '');
  const j = JSON.parse(clean);
  if (!Array.isArray(j.timeline) || typeof j.sections !== 'object') {
    throw new Error('the answer has no timeline and sections');
  }
  return j;
}

const INLINE_LIMIT = 12 * 1024 * 1024;

/** The bytes Gemini is sent: the file, or for a large one a smaller
 * copy (720 p, same length, rate and sound) that fits the request. The
 * note is still kept under the original's hash and figures. */
export function bytesForGemini(file) {
  const size = fs.statSync(file).size;
  if (size <= INLINE_LIMIT) return new Uint8Array(fs.readFileSync(file));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-copy-'));
  const out = path.join(dir, 'copy.mp4');
  try {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vf',
      'scale=-2:min(720\\,ih)', '-c:v', 'libx264', '-crf', '30',
      '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '64k', out]);
    return new Uint8Array(fs.readFileSync(out));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** One call: the answer's parts and the model that served it. */
async function ask(bytes, mime, prompt, usage, reading) {
  const why = geminiRefusal({ role: MOTION_ROLE, use: MOTION_USE,
    provider: 'google',
    model: MOTION_MODEL, body: prompt });
  if (why) throw new Error(why);
  const pay = async () => {
    const res = await geminiFetch(`${RELAY}${MOTION_MODEL}:generateContent`,
      { method: 'POST', headers: { 'content-type': 'application/json',
        'user-agent': 'mubinflow-marketing-review/1' },
      body: bodyOf(bytes, mime, prompt) });
    const out = await answered(res);
    if (out.tokensIn === undefined) {
      throw new UnseenPiece('the answer states no input token count');
    }
    return out;
  };
  return withUsage(usage, () => answeredMedia({ model: MOTION_MODEL, mime,
    prompt, film: bytes }, pay, reading));
}

/** Thrown when the answer stopped at the output limit: asked again,
 * shorter (never mistaken for a bad JSON or for a refused key). */
export class OutputCut extends Error {}

/** Why a relay status is not an answer, in plain words. */
export function relayProblem(status, text) {
  const said = String(text).replace(/\s+/g, ' ').trim();
  if (status === 401 || status === 403) {
    return `the Gemini relay refused the call (HTTP ${status}, "${said}"): `
      + 'no Google key reaches it from here. The key is added by the '
      + 'egress proxy for host mf-gemini-relay.mubinflow.workers.dev; '
      + 'save a credential for that host in this environment and run '
      + 'with NODE_USE_ENV_PROXY=1';
  }
  return `gemini ${status}: ${said}`;
}

/** The status first, then the JSON: a relay's plain-text refusal is
 * never read as a bad answer. */
export async function answered(res) {
  const raw = await res.text();
  if (!res.ok) throw new Error(relayProblem(res.status, raw));
  let j;
  try { j = JSON.parse(raw); } catch {
    throw new Error(`gemini answered, but not JSON: ${raw}`);
  }
  const cand = j.candidates?.[0];
  const text = cand?.content?.parts?.map((p) => p.text).join('') ?? '';
  if (cand?.finishReason === 'MAX_TOKENS') {
    throw new OutputCut(`the answer stopped at the output limit `
      + `(${j.usageMetadata?.candidatesTokenCount ?? '?'} tokens out, `
      + `${j.usageMetadata?.thoughtsTokenCount ?? 0} of them thinking)`);
  }
  return { answer: parseAnswer(text), model: j.modelVersion
    ?? MOTION_MODEL, tokensIn: j.usageMetadata?.promptTokenCount,
  mediaTokens: mediaTokensOf(j.usageMetadata?.promptTokensDetails) };
}

/** The piece's tokens in the reply's count by modality, when given. */
const mediaTokensOf = (details) => details?.length
  ? details.filter((d) => d.modality !== 'TEXT')
    .reduce((n, d) => n + (d.tokenCount ?? 0), 0) : undefined;

/** The note of a video: the figures from `measured` (code), the rest
 * from the answer. Anything the model says about figures is dropped. */
export function assemble({ answer, measured, sha256, model, date }) {
  const note = { sha256, measured, timeline: answer.timeline.map((e) => ({
    start: e.start, end: e.end, what: e.what, direction: e.direction,
    speed: e.speed, easing: e.easing, smooth: e.smooth })),
  sections: Object.fromEntries(SECTIONS.map((k) => [k,
    answer.sections[k]])), arabicCaptions: answer.arabicCaptions ?? [],
  archetypes: answer.archetypes ?? [], sheet: answer.sheet ?? {},
  model, date };
  return { ...note, words: wordsOf(note) };
}

const MIME_OF = (file) => MIME[file.slice(file.lastIndexOf('.'))
  .toLowerCase()];

/** The measured facts of one part of the video, in its own time. */
const partFacts = (m, seg) => ({ ...m, durationS: Math.round(seg.length
  * 100) / 100, cutTimes: m.cutTimes.filter((t) => t >= seg.start
  && t < seg.start + seg.length).map((t) => Math.round((t - seg.start)
  * 100) / 100), cutCount: m.cutTimes.filter((t) => t >= seg.start
  && t < seg.start + seg.length).length });

/** One part: asked again while it falls short of its own floor. */
async function describePart({ sent, mime, facts, usage, asked, part }) {
  let problems = [];
  const refused = [];
  for (let n = 1; n <= REDOS + 1; n++) {
    let r;
    const prompt = promptFor(facts, problems, part);
    const faultsOf = (a) => {
      const note = assemble({ answer: a.answer, measured: facts,
        sha256: '', model: a.model, date: '' });
      const bad = noteProblems(note);
      return bad.length ? bad : auditProblems(note);
    };
    try {
      r = await asked(sent, mime, prompt, usage,
        (a) => faultsOf(a).length === 0);
    } catch (e) {
      if (e instanceof OutputCut) {
        problems = [`${e.message}; write every field in fewer words`];
        refused.push(problems);
        continue;
      }
      if (!(e instanceof SyntaxError) && !/no timeline/.test(e.message)) {
        throw e;
      }
      problems = [`not the JSON asked for (${e.message})`];
      refused.push(problems);
      continue;
    }
    assertSeen({ tokensIn: r.tokensIn, mediaTokens: r.mediaTokens,
      promptChars: prompt.length,
      piece: { kind: 'video', durationS: facts.durationS } });
    problems = faultsOf(r);
    if (problems.length === 0) return { r, asks: n, refused };
    refused.push(problems);
  }
  return { r: null, asks: REDOS + 1, refused, problems };
}

/** Describes a video file and stores the note. A long one is described
 * in parts (motion-segments.mjs). Returns { note, asks, problems,
 * refused } where note is null when a part fell short after its asks
 * (nothing is stored then). `analystAsks` is the question of the seat
 * that asked for the sheet, watching again. */
export async function describeVideo(file, { usage, date, root, askFn,
  voiceAsk, withVoice = true, analystAsks, claim = claimAudit }) {
  const measured = measureVideo(file);
  const mime = MIME_OF(file);
  if (!mime) throw new Error(`${file}: not mp4, webm or mov`);
  const sha256 = hashOf(new Uint8Array(fs.readFileSync(file)));
  // a paid study watch: one film's audit first (5au). A test's ask sends
  // nothing and claims nothing
  if (!askFn || askFn.paidStudy) claim(sha256);
  const segs = planSegments(measured.durationS);
  const done = [];
  let asks = 0;
  const refused = [];
  for (const [i, seg] of segs.entries()) {
    const out = await describePart({ usage, mime, asked: askFn ?? ask,
      sent: segs.length === 1 ? bytesForGemini(file) : cutPart(file, seg),
      facts: { ...partFacts(measured, seg), analystAsks },
      part: segs.length === 1 ? null : { n: i + 1, of: segs.length } });
    asks += out.asks;
    refused.push(...out.refused);
    if (!out.r) return { note: null, asks, problems: out.problems,
      refused };
    done.push({ seg, answer: out.r.answer, model: out.r.model });
  }
  const note = assemble({ answer: mergeAnswers(done), measured, sha256,
    model: done[0].model, date });
  const problems = [...noteProblems(note), ...auditProblems(note)];
  if (problems.length > 0) return { note: null, asks, problems, refused };
  // kept before the speech step: a failure there must not cost the
  // description again
  writeNote(note, root);
  // on by default: speech-to-text runs through fal (fal-scribe.mjs)
  const voice = withVoice
    ? await voiceOf(file, measured.hasAudio, usage, voiceAsk) : null;
  if (voice) {
    note.voiceLanguage = voice.language;
    if (voice.arabic) note.arabicVoice = voice.words;
    writeNote(note, root);
  }
  return { note, asks, problems: [], refused };
}

/** Adds the speech-to-text part (voice language, and Arabic words) to a
 * film's stored note, for a note written before that step existed.
 * Returns the note, or null when the film has no sound or no note. */
export async function addVoice(file, { usage, root, voiceAsk }) {
  const note = readNote(hashOf(new Uint8Array(fs.readFileSync(file))), root);
  if (!note || !note.measured.hasAudio) return null;
  const voice = await voiceOf(file, true, usage, voiceAsk);
  note.voiceLanguage = voice.language;
  if (voice.arabic) note.arabicVoice = voice.words;
  else delete note.arabicVoice;
  writeNote(note, root);
  return note;
}

/** The written description of a film a seat judges from (LEDGER 4or,
 * 4os, 4vc): made by Gemini Flash once, kept beside the film as
 * `<film>.description.txt` (the note itself under `root`, default the
 * film's folder) and reused by every seat; a film that already has a
 * valid note is never described again. Never frames: a film that falls
 * short after its asks is a gap, thrown. Returns { text, note, made }. */
export async function describeFilm(file, { usage, root, askFn, date,
  withVoice = false, claim, gate } = {}) {
  const dir = root ?? path.dirname(file);
  const hash = hashOf(new Uint8Array(fs.readFileSync(file)));
  let note = readNote(hash, dir);
  const made = !note || note.sha256 !== hash
    || noteProblems(note).length > 0;
  if (made) {
    // a film a seat is shown is a client's: claimed beside its note
    const r = await describeVideo(file, { usage, root: dir, askFn,
      withVoice, claim: claim ?? ((h) => claimClientFilm(h, dir,
        { jobs: usage?.root, ...gate })),
      date: date ?? new Date().toISOString().slice(0, 10) });
    if (!r.note) {
      throw new MotionNoteGap(`${path.basename(file)}: the description `
        + `fell short after ${r.asks} asks: ${(r.problems ?? []).join('; ')}`);
    }
    note = r.note;
  }
  const text = judgeText(path.basename(file), note);
  const side = `${file}.description.txt`;
  if (!fs.existsSync(side) || fs.readFileSync(side, 'utf8') !== text) {
    fs.writeFileSync(side, text);
  }
  return { text, note, made, file: side };
}
