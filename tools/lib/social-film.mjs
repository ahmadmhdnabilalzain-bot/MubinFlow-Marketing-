// The film of a reel or a story in the social order (LEDGER 4vy, R3):
// what refuses a piece's motion in words before any render, the piece's
// film record once the studio has rendered it (or why it did not), and
// the facts the creative director reads (paths, never the bytes).
// `mp` is the motion's two doors: { refusal, render } of
// social-motion.mjs; a test passes its own.
import path from 'node:path';
import { filmFacts } from './seat-eyes.mjs';
import { CANVAS, motionRefusal, renderMotion } from './social-motion.mjs';
import { isStory, storyFaults } from './social-story.mjs';
import { renderStory } from './social-story-render.mjs';
import { renderArt } from './social-art.mjs';
import { artShape } from './social-art-story.mjs';
import { dialogueFilm } from './social-genfilm-plan.mjs';
import { filmFaults } from './social-genfilm-long.mjs';
import { takesText } from './social-genfilm-takes.mjs';
import { finishText } from './social-genfilm-finish.mjs';
import { keepTrace, planFaults, traceOf } from './plan-trace.mjs';

// a story film is drawn by its own composer; a single component by R3's
const render = (a) => {
  if (!a.motion?.story) return renderMotion(a);
  return artShape(a.motion.story) ? renderArt(a) : renderStory(a);
};
export const REAL = { refusal: motionRefusal, render };

/** A reel or a story is a video; a post and a carousel are pictures. */
export const isFilm = (w) => w.kind === 'reel' || w.kind === 'story';

/** Why the piece's motion cannot be rendered, in words; [] if it can. */
export async function motionReasons(w, mp = REAL, files, facts = '') {
  if (isFilm(w) && w.film !== undefined) return w.motion !== undefined
    ? ['a reel or a story carries `motion` or `film`, not both']
    : [...await filmFaults(w.film, files), ...planFaults(w)];
  // the order's motion piece is a story, never one template (4zb)
  if (isFilm(w)) return storyFaults(w.motion, { facts });
  return w.motion || w.film ? [`a ${w.kind} is a picture and carries `
    + 'no motion or film; only a reel or a story does'] : [];
}

/** What the film is made of, for its record: the component and each
 * step the motion asked for (the output shows the technique). */
export function usesOf(m) {
  if (m.story) return { component: 'story', beats: m.story.beats.length,
    drawn: m.story.beats.map((b) => b.show.kind) };
  return { component: m.component,
    ...(m.finish ? { finish: m.finish.kind } : {}),
    ...(m.then ? { then: m.then.component, join: m.then.join?.kind } : {}),
    ...(m.lottie ? { lottie: m.lottie.make ?? `file:${m.lottie.file}` }
      : {}),
    ...(m.rive ? { rive: m.rive.file } : {}),
    ...(m.alpha ? { alpha: true } : {}), ...(m.loop ? { loop: true } : {}),
    ...(m.batch ? { batchRows: m.batch.rows?.length } : {}),
    ...(m.dialogue ? { dialogue: true } : {}),
    ...(m.captions ? { captions: m.captions.lang } : {}) };
}

/** The piece's film record: made, or `{ error }`. Not a film: none. A
 * `film` ask goes to `gen` (the generated film, social-genfilm.mjs);
 * a `motion` ask to the studio's composition route. */
export async function makeFilm({ w, plate, id, dir, mp = REAL, gen,
  files, brand }) {
  if (!isFilm(w)) return undefined;
  if (w.film !== undefined) return gen ? gen({ w, plate, id, dir, files })
    : { error: 'the generated film has no door on this host' };
  const r = await mp.render({ motion: w.motion, plate, id, dir, files,
    brand });
  if (!r.ok) return { error: r.message };
  // a story is all the client approved: no spoken take rides along
  const say = w.motion.story ? { files: [] } : await spokenTake({ w, plate,
    id, dir, gen,
    record: r.more?.record?.dialogue });
  return { file: path.basename(r.film),
    contactSheet: path.basename(r.sheet), lengthMs: r.measures.lengthMs,
    frames: r.measures.framesWritten, width: CANVAS.width,
    height: CANVAS.height, frameTimesMs: r.frames, uses: usesOf(w.motion),
    ...(r.more?.files.length || say.files.length
      ? { more: [...(r.more?.files ?? []), ...say.files] } : {}),
    ...(Object.keys(r.more?.record ?? {}).length || say.record
      ? { steps: { ...(r.more?.record ?? {}),
        ...(say.record ? { dialogue: say.record } : {}) } } : {}) };
}

/** The spoken take a reel's `dialogue` step asks for when it names a
 * speaker (cm-vb-dialogue-shot): made by the generated film's doors
 * (speaker picture, the voice, one shot whose mouth follows it, the
 * mouth and face measures), kept beside the reel as `<id>-dialogue.mp4`.
 * No speaker, no door: the fitted plan stays as it was. */
async function spokenTake({ w, plate, id, dir, gen, record }) {
  const film = dialogueFilm(w.motion.dialogue);
  if (!film) return { files: [], record: undefined };
  const base = { ...(record ?? {}), planned: true };
  if (!gen) return { files: [], record: { ...base, made: {
    error: 'the generated film has no door on this host' } } };
  const got = await gen({ w: { film }, plate, id: `${id}-dialogue`,
    dir });
  if (got.error) return { files: [], record: { ...base,
    made: { error: got.error } } };
  return { files: [got.file], record: { ...base, made: got } };
}

/** What the seat is given of a film: its path and measured figures,
 * or the error. The written description is added by `seatFacts`; the
 * contact sheet and the frame times never go to a seat (LEDGER 4or). */
export function factsOf(dir, film) {
  if (!film) return undefined;
  if (film.error) return { error: film.error };
  const { file, lengthMs, width, height, frames } = film;
  return { file: path.join(dir, file), lengthMs, width, height, frames };
}

/** The film facts with its written description: `describe(file)` gives
 * { text }; it makes the description once and reuses it (motion-gemini
 * describeFilm). A film that was not made has no description to give. */
export async function seatFacts(dir, film, describe, w) {
  const facts = factsOf(dir, film);
  if (!facts || facts.error) return facts;
  const text = (await describe(facts.file)).text;
  const trace = traceOf({ w, film, text });
  const seen = filmFacts(facts, [text, film.checks ? checkText(film) : '',
    trace?.text ?? ''].filter(Boolean).join('\n\n'));
  return keepTrace(seen, trace);
}

/** The measures code took of a generated film, in words (the mouth
 * against the sound, the face against the speaker's picture). */
export function checkText({ checks, shots = [], finish }) {
  const one = (name, c) => c ? `${name}: ${c.verdict}${c.reason ? ` (${
    c.reason})` : ''}.` : `${name}: no spoken shot to measure.`;
  return `Measured by code, not seen: ${shots.length} shots. `
    + `${one('mouth against sound', checks.sync)} `
    + one('face against the speaker picture', checks.face)
    + takesText(shots) + finishText(finish);
}

/** The piece's files: the film first (when made), then the plate. */
export const filesOf = (id, film) => [
  ...(film?.file ? [film.file] : []), ...(film?.more ?? []),
  `${id}.png`];

export const sameMotion = (a, b) =>
  JSON.stringify([a.motion ?? null, a.film ?? null])
  === JSON.stringify([b.motion ?? null, b.film ?? null]);
