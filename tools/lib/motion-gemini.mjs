// LEDGER 4or: the one Gemini text call that is allowed. Gemini Flash
// watches a video and writes what happens in English; it gives no
// score and judges nothing. English only, never Arabic text (4na): the
// words of an Arabic screen are named "Arabic text", not copied. The
// call goes through the usage gateway (job INT-motion-notes, role
// motion-notes); a note below the floor of 4os is asked for again, up
// to three more times, then reported, never used.
import fs from 'node:fs';
import { geminiRefusal } from './gemini-role.mjs';
import { gatedFetch, withUsage } from './usage.mjs';
import { measureVideo } from './motion-measure.mjs';
import {
  hashOf, noteProblems, SECTIONS, wordFloor, wordsOf, writeNote,
} from './motion-notes.mjs';

export const MOTION_MODEL = 'gemini-3.8-flash';
export const MOTION_JOB = 'INT-motion-notes';
export const MOTION_ROLE = 'motion-notes';
export const REDOS = 3;
const FPS = 10;
const RELAY = 'https://mf-gemini-relay.mubinflow.workers.dev/'
  + 'generativelanguage.googleapis.com/v1beta/models/';
const MIME = { '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mov': 'video/quicktime' };

/** What Gemini is asked, with the floor of this video spelled out. */
export function promptFor(durationS, problems = []) {
  const floor = wordFloor(durationS);
  const redo = problems.length === 0 ? '' : '\n\nYour last answer was '
    + `refused: ${problems.join('; ')}. Write it again, fuller.`;
  return 'You watch a video for a motion designer who cannot watch it. '
    + 'Describe what happens, in English only, in great detail. Judge '
    + 'nothing and give no score or opinion of quality.\n'
    + `The video lasts ${durationS} s. Write at least ${floor} words in `
    + `all (aim for ${Math.ceil(floor * 1.3)}, so a short count still `
    + 'clears it). Cover every moment: no stretch of more '
    + 'than 2 seconds may be left out of the timeline. Name each thing '
    + 'that moves, where it starts and ends, its direction, its speed, '
    + 'how it eases (starts and stops softly or abruptly), and whether it '
    + 'moves smoothly. Text on screen: say what it does and where; if it '
    + 'is Arabic, write "Arabic text" and never copy its letters.\n'
    + 'Answer with JSON only: {"timeline":[{"start":seconds,"end":'
    + 'seconds,"what":"...","direction":"...","speed":"...","easing":'
    + '"...","smooth":true|false}],"sections":{'
    + `${SECTIONS.map((k) => `"${k}":"..."`).join(',')}}}. The sections: `
    + 'smoothness (judder, steps, pops), camera (moves, zoom, parallax), '
    + 'transitions (cuts, fades, wipes), text (motion and timing of '
    + 'type), loops (does it repeat, is the join seamless), rhythm '
    + '(pace, beats, pauses). Every section is filled; if one does not '
    + `apply, say so and why.${redo}`;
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

/** One call: the answer's parts and the model that served it. */
async function ask(bytes, mime, prompt, usage) {
  const why = geminiRefusal({ role: MOTION_ROLE, provider: 'google',
    model: MOTION_MODEL, body: prompt });
  if (why) throw new Error(why);
  return withUsage(usage, async () => {
    const res = await gatedFetch(`${RELAY}${MOTION_MODEL}:generateContent`,
      { method: 'POST', headers: { 'content-type': 'application/json',
        'user-agent': 'mubinflow-marketing-review/1' },
      body: bodyOf(bytes, mime, prompt) });
    const j = await res.json();
    if (!res.ok) {
      throw new Error(`gemini ${res.status}: `
        + JSON.stringify(j).slice(0, 300));
    }
    const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text)
      .join('') ?? '';
    return { answer: parseAnswer(text), model: j.modelVersion
      ?? MOTION_MODEL };
  });
}

/** The note of a video: the figures from `measured` (code), the rest
 * from the answer. Anything the model says about figures is dropped. */
export function assemble({ answer, measured, sha256, model, date }) {
  const note = { sha256, measured, timeline: answer.timeline.map((e) => ({
    start: e.start, end: e.end, what: e.what, direction: e.direction,
    speed: e.speed, easing: e.easing, smooth: e.smooth })),
  sections: Object.fromEntries(SECTIONS.map((k) => [k,
    answer.sections[k]])), model, date };
  return { ...note, words: wordsOf(note) };
}

/** Describes a video file and stores the note; asks again while the
 * note is below the floor. Returns { note, asks, problems } where note
 * is null when every ask fell short (nothing is stored then). */
export async function describeVideo(file, { usage, date, root, askFn }) {
  const bytes = new Uint8Array(fs.readFileSync(file));
  const measured = measureVideo(file);
  const mime = MIME[file.slice(file.lastIndexOf('.')).toLowerCase()];
  if (!mime) throw new Error(`${file}: not mp4, webm or mov`);
  const sha256 = hashOf(bytes);
  const asked = askFn ?? ask;
  let problems = [];
  const refused = [];
  for (let n = 1; n <= REDOS + 1; n++) {
    const prompt = promptFor(measured.durationS, problems);
    let r;
    try { r = await asked(bytes, mime, prompt, usage); } catch (e) {
      if (!(e instanceof SyntaxError) && !/no timeline/.test(e.message)) {
        throw e;
      }
      problems = [`not the JSON asked for (${e.message})`];
      refused.push(problems);
      continue;
    }
    const note = assemble({ answer: r.answer, measured, sha256,
      model: r.model, date });
    problems = noteProblems(note);
    if (problems.length === 0) {
      writeNote(note, root);
      return { note, asks: n, problems: [], refused };
    }
    refused.push(problems);
  }
  return { note: null, asks: REDOS + 1, problems, refused };
}
