// Which film model makes a shot (LEDGER 5at, 5av): the agent names a model
// and writes why; every shot must be backed by a kept side-by-side result
// or by the film's own test take, unless a hard limit leaves one model. No
// model is fixed to a kind of shot. The record is
// org/film-model-results.json.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const DEFAULT_MODEL = 'muse_video_2_0';
export const MODELS = [DEFAULT_MODEL, 'happy_wan'];
export const FRAMINGS = ['close-up', 'medium', 'wide'];
/** Muse makes no film shorter than this (fal schema). */
export const MUSE_MIN_SECONDS = 4;
export const RECORD = fileURLToPath(new URL(
  '../../org/film-model-results.json', import.meta.url));

export const readRecord = (file = RECORD) => JSON.parse(fs.readFileSync(
  file, 'utf8'));

const str = (x) => typeof x === 'string' && x.trim() !== '';

/** True where a hard limit leaves one model, so there is nothing to
 * choose: Muse takes no last frame and makes no film under its minimum. */
export const oneModel = (p) => Boolean(p.end) || p.seconds
  < MUSE_MIN_SECONDS;

/** Faults of the shot list's own model words. `plan`: the planned shots. */
export function modelFaults(shotList, plan) {
  return plan.flatMap((p) => {
    const e = shotList.find((x) => x?.shot === p.id);
    if (!e) return [];
    const at = `shot ${p.id}`;
    if (!MODELS.includes(e.model)) return [`${at} names no film model `
      + `(${MODELS.join(' or ')})`];
    const out = [];
    if (!str(e.reason)) out.push(`${at} has no written reason for its model`);
    if (!FRAMINGS.includes(e.framing)) out.push(`${at}: framing is one of `
      + FRAMINGS.join(', '));
    if (typeof e.person !== 'boolean') out.push(`${at}: person is true or `
      + 'false');
    if (e.model === DEFAULT_MODEL && p.seconds < MUSE_MIN_SECONDS) out.push(
      `${at} is ${p.seconds} s and Muse makes ${MUSE_MIN_SECONDS} s at `
      + 'least: lengthen it or name happy_wan');
    if (e.model === DEFAULT_MODEL && p.end) out.push(`${at}: Muse takes no `
      + 'last frame: name happy_wan');
    return out;
  });
}

/** Shots whose model nothing backs: no matching kept result and no test
 * verdict for it.
 * `takes`: the film's test takes with their verdicts. */
export function unbacked(shotList, plan, record, takes = []) {
  const matches = (e) => record.entries.some((r) => r.shot.framing
    === e.framing && r.moreReal === e.model);
  const tested = (e) => takes.some((t) => t.pass === true
    && t.moreReal === e.model && t.shot?.framing === e.framing);
  return plan.filter((p) => {
    const e = shotList.find((x) => x?.shot === p.id);
    if (!e || !MODELS.includes(e.model) || oneModel(p)) return false;
    return !matches(e) && !tested(e);
  }).map((p) => p.id);
}

/** Piece ids repeat between orders, so the order's folder marks whose
 * comparison it is (hashed: the record holds no client name). */
const ofOrder = (dir) => dir === undefined ? undefined : createHash(
  'sha256').update(path.resolve(dir)).digest('hex').slice(0, 12);

/** A pair judged to pass goes into the record, once: a failed one says
 * nothing for either model. */
export function keepResult({ id, take, index, file = RECORD, dir }) {
  if (!take.moreReal || take.pass !== true) return false;
  const rec = readRecord(file);
  const key = `${id}-test${index + 1}`;
  const of = ofOrder(dir);
  if (rec.entries.some((e) => e.id === key && e.of === of)) return false;
  rec.entries.push({ id: key, of, shot: take.shot, models: take.files.map(
    (f) => f.model), moreReal: take.moreReal, judge: take.judge
    ?? 'not stated', clips: 1, real: take.real ?? [], fake: take.fake
    ?? [] });
  fs.writeFileSync(file, `${JSON.stringify(rec, null, 1)}\n`);
  return true;
}
