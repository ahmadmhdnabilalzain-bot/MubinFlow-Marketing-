// Takes of the generated film (LEDGER 4vy, parity T20): a shot that
// fails its measures is made again ONCE, by the retry ladder, and both
// takes are kept. The measures are the ones the film already takes: the
// shot's length against the seconds asked, and for a spoken shot the
// mouth against the sound and the face against the speaker's picture.
// A measure that cannot run is never a failure (nothing is retried on a
// guess). The ladder (media-gen takes-ladder) names the one thing to
// change between takes; a second failure is recorded, never retried
// again. Every call is a port of `d` (`d.ladder` is nextStep). Free
// logic: this file sends nothing itself.
import { writeAtomic, copyAtomic } from './atomic-write.mjs';
import fs from 'node:fs';
import path from 'node:path';

/** A shot is made at most this many times. */
export const MAX_TAKES = 2;
/** The one thing changed between takes, by what was wrong. Plain words
 * added to the shot's scene; none names a person or a place. */
export const FIXES = {
  face: 'Exactly one face, the same face as Image 1, held steady.',
  mouth: 'The mouth moves only with the words of the voice.',
  length: 'The shot runs for its whole length.',
  empty: 'The picture is never blank.' };
const tried = async (fn) => {
  try { return await fn(); } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  }
};
const usd = (...xs) => Math.round(xs.reduce((a, x) => a + (x ?? 0), 0)
  * 1e6) / 1e6;

/** The reasons, in words, a `film.retry` ask is wrong; [] when fine. */
export function takesFaults(film) {
  if (!film || film.retry === undefined || typeof film.retry
    === 'boolean') return [];
  return ['retry is true or false: a failing shot is made again once'];
}

/** The flaws of one made shot, from its measures; [] when none. A
 * measure that did not run is not a flaw. */
export function shotFlaws({ seconds, probe, sync, face }) {
  const out = [];
  if (!probe || probe.verdict === 'not run') return out;
  if (!(probe.frames > 0)) out.push('empty');
  const len = probe.lengthMs / 1000;
  if (Math.abs(len - seconds) > Math.max(1, seconds * 0.25)) {
    out.push('length');
  }
  if (face?.verdict === 'fail') out.push('face');
  if (sync?.verdict === 'fail') out.push('mouth');
  return out;
}

async function measured({ file, s, speaker, d }) {
  const probe = await tried(() => d.probe(file));
  const spoken = s.spoken && speaker;
  const sync = spoken && d.sync ? await tried(() => d.sync(file))
    : undefined;
  const face = spoken && d.face ? await tried(() => d.face(speaker.bytes,
    [file])) : undefined;
  return { probe, sync, face, flaws: shotFlaws({ seconds: s.seconds,
    probe, sync, face }) };
}

/** Whether `b` ran every measure `a` ran: a take nobody could measure
 * has no flaws to show and is not the better one for it. */
const asMeasured = (a, b) => ['probe', 'sync', 'face'].every((k) =>
  !a[k] || a[k].verdict === 'not run'
  || (b[k] && b[k].verdict !== 'not run'));

/** A take, as the ladder reads it. */
const record = (id, s, n, m, cost) => ({ shot: `${id}-${s.id}`
  .toLowerCase().replace(/[^a-z0-9-]/g, '-'), kind: 'film-shot',
attempt: n, role: 'final', model: s.model ?? 'happy_wan', prompt: s.scene,
promptVersion: n, settings: {}, move: n === 1 ? 'first' : 'reword',
change: n === 1 ? '' : 'one clause added', cost: { amount: cost,
  unit: 'usd' }, verdict: m.flaws.length ? 're-roll' : 'keep',
...(m.flaws[0] ? { flaw: m.flaws[0] } : {}) });

const view = (n, file, m, cost, kept) => ({ attempt: n,
  file: path.basename(file), flaws: m.flaws, costUsd: cost, kept });

/** The shot as made (`got`, already at `file`), measured; made again
 * once when it fails and the ladder says to change one thing. `make
 * (extra)` makes the shot again with `extra` words added to its scene.
 * Returns { got: { bytes, costUsd } (the take kept, the cost of every
 * take), takes, files (the take files kept beside the shot) }. */
export async function retake({ s, got, file, id, make, speaker, d }) {
  const m1 = await measured({ file, s, speaker, d });
  const c1 = got.costUsd ?? 0;
  if (!m1.flaws.length) return { got, takes: [view(1, file, m1, c1,
    true)], files: [] };
  const step = d.ladder ? d.ladder([record(id, s, 1, m1, c1)])
    : { step: 'none' };
  if (step.step !== 'rewrite-one-thing') return { got,
    takes: [{ ...view(1, file, m1, c1, true), stopped: step.step }],
    files: [] };
  const one = file.replace(/\.mp4$/, '-take1.mp4');
  const two = file.replace(/\.mp4$/, '-take2.mp4');
  fs.copyFileSync(file, one);
  let again;
  try { again = await make(FIXES[m1.flaws[0]]); } catch (e) {
    fs.rmSync(one, { force: true });
    // the second take was refused (the order's cap, fal): the first take
    // is paid for and kept; the film goes on, the refusal is recorded
    return { got, takes: [{ ...view(1, file, m1, c1, true), stopped:
      `second take refused: ${String(e?.message ?? e)}` }],
    files: [] };
  }
  writeAtomic(two, again.bytes);
  const m2 = await measured({ file: two, s, speaker, d });
  const c2 = again.costUsd ?? 0;
  const second = asMeasured(m1, m2) && m2.flaws.length < m1.flaws.length;
  copyAtomic(second ? two : one, file);
  return { got: { bytes: fs.readFileSync(file), costUsd: usd(c1, c2) },
    takes: [view(1, one, m1, c1, !second), view(2, two, m2, c2, second)],
    files: [path.basename(one), path.basename(two)] };
}

/** The retakes of a film, in words for the seat; '' when none. */
export function takesText(shots = []) {
  const made = shots.filter((x) => x.takes?.length > 1);
  if (!made.length) return '';
  return ` Retakes: ${made.map((x) => `${x.id} made twice (${x.takes[0]
    .flaws.join(', ')}), take ${x.takes.find((t) => t.kept).attempt} `
    + 'kept').join('; ')}.`;
}
