// The long generated film (LEDGER 4wi, parity f-long T07 and T18): a
// reel's film of up to 60 seconds, 30 to 45 the standard. A long film is
// asked as a `script` (beats, in words) and a total `seconds`; the beats
// are cut into shots no longer than the model's own per-shot length by
// the media-gen film-chain (splitTakes), and planned as job waves by the
// media-gen storyboard-batch (batchPlan): a frame for each shot that
// starts on its own, a video for each shot, a chained shot waiting for
// the shot before it. The spend of the film is estimated before anything
// is made, counted with what the order has spent against its cap, and a
// film that would pass the cap is refused in words. Nothing here calls
// fal; the media-gen code is loaded on demand under tsx (as the ports).
import { isRestyle, restyleFaults } from './social-genfilm-restyle.mjs';
import { LIMITS, MUSIC_MICROS, RATE, filmRefusal, fitSeconds, planShots,
  priceOf }
  from './social-genfilm-plan.mjs';

/** 4wi: standard 30 to 45 s; the film's ceiling is LIMITS.totalSeconds
 * (60); an ask that names no length is planned at the suggestion. */
export const LONG = { standard: [30, 45], suggested: 45 };

const mg = () => import(new URL('../../packages/media-gen/src/index.ts',
  import.meta.url).href);

/** `short`, `standard` or `long` (past 45 s, up to the ceiling). */
export const lengthClass = (s) => s < LONG.standard[0] ? 'short'
  : s <= LONG.standard[1] ? 'standard' : 'long';

/** What the writer is told to aim at when the client names no length. */
export const suggestion = () => ({ seconds: LONG.suggested,
  standard: LONG.standard, max: LIMITS.totalSeconds });

const beatOf = (b) => typeof b === 'string' ? { scene: b } : b;
const whole = (n) => Number.isInteger(n) && n >= LIMITS.minShot;

function scriptFaults(film) {
  const { script, seconds } = film;
  if (film.shots !== undefined) return ['a film carries `script` or '
    + '`shots`, not both'];
  if (!Array.isArray(script) || script.length < 1
    || script.length > LIMITS.shots) return ['`script` is 1 to '
    + `${LIMITS.shots} beats, each a scene in words or { scene, line?, `
    + 'seconds? }'];
  if (seconds !== undefined && !whole(seconds)) return ['`seconds` is a '
    + 'whole number of seconds for the whole film'];
  if ((seconds ?? LONG.suggested) > LIMITS.totalSeconds) return [`the film `
    + `is ${seconds} s; ${LIMITS.totalSeconds} s is the limit (standard `
    + `is ${LONG.standard[0]} to ${LONG.standard[1]} s)`];
  return script.flatMap((b, i) => beatFaults(beatOf(b), i));
}

function beatFaults(b, i) {
  const at = `beat ${i + 1}`;
  if (!b || typeof b.scene !== 'string' || !b.scene.trim()) return [
    `${at} is a scene in words or { scene, line?, seconds? }`];
  if (b.seconds !== undefined && !whole(b.seconds)) return [`${at}: `
    + 'seconds are a whole number, 2 or more'];
  return [];
}

/** The shares: each beat's whole seconds, the asked total shared among
 * the beats that name none. [] seconds with a reason when it cannot. */
function shares(film) {
  const beats = film.script.map(beatOf);
  const total = film.seconds ?? LONG.suggested;
  const own = beats.reduce((a, b) => a + (b.seconds ?? 0), 0);
  const free = beats.filter((b) => b.seconds === undefined).length;
  if (!free) return own === total || film.seconds === undefined
    ? { secs: beats.map((b) => b.seconds), total: own }
    : { why: `the beats add to ${own} s but the film asks ${total} s` };
  const left = total - own;
  if (left < free * LIMITS.minShot) return { why: `${total} s is too `
    + `short for ${beats.length} beats (each needs ${LIMITS.minShot} s)` };
  const each = Math.floor(left / free);
  let extra = left - each * free;
  return { secs: beats.map((b) => b.seconds ?? each + (extra-- > 0 ? 1 : 0)),
    total };
}

/** The whole seconds of a beat's takes: the beat cut by film-chain's
 * splitTakes at the model's per-shot length, the seconds made whole. */
async function takesOf(scene, seconds) {
  const { splitTakes } = await mg();
  const lim = { min: LIMITS.minShot, max: LIMITS.maxShot };
  const n = splitTakes({ id: 'b', prompt: scene, seconds }, LIMITS.maxShot,
    lim).length;
  const base = Math.floor(seconds / n);
  return Array.from({ length: n }, (_, i) => base
    + (i < seconds - base * n ? 1 : 0));
}

/** The ask as an ordinary film (`shots`), its script cut. `{ film, cut }`
 * or `{ faults }`. A film with `shots` goes through as it is. */
export async function expandFilm(film) {
  if (!film || typeof film !== 'object' || film.script === undefined) {
    return { film, faults: filmRefusal(film) };
  }
  const bad = scriptFaults(film);
  if (bad.length) return { faults: bad };
  const sh = shares(film);
  if (sh.why) return { faults: [sh.why] };
  const shots = []; const cut = [];
  for (const [i, raw] of film.script.entries()) {
    const b = beatOf(raw);
    const secs = await takesOf(b.scene, sh.secs[i]);
    cut.push({ beat: i + 1, shots: secs.map((_s, k) => `s${shots.length
      + k + 1}`), seconds: sh.secs[i] });
    secs.forEach((s, k) => shots.push({ scene: b.scene, seconds: s,
      ...(k === 0 && b.line !== undefined ? { line: b.line } : {}) }));
  }
  const out = { ...film, shots };
  delete out.script; delete out.seconds;
  return { film: out, cut, faults: filmRefusal(out) };
}

/** The film's cheapest honest cost in USD millionths before anything is
 * made: the shots at the model's rate (a spoken shot at the length its
 * voice will fit it to), the speech, the speaker's picture, and a dub
 * at `dubMicros(seconds)` when one is asked. */
export function estimate(film, { dubMicros = () => 0,
  voiceSeconds } = {}) {
  const plan = planShots(film);
  const words = (l) => l.trim().split(/\s+/).length;
  let chars = 0;
  const shots = plan.shots.map((s) => {
    if (!s.spoken) return s;
    chars += s.line.length;
    const voice = voiceSeconds ?? words(s.line) / 2.5;
    return { ...s, seconds: fitSeconds(voice, s.seconds) };
  });
  const total = shots.reduce((a, s) => a + s.seconds, 0);
  const spoken = shots.find((s) => s.spoken);
  // worst case: every shot made twice (`retry`), and a paid music bed
  const again = film.retry ? total * RATE : 0;
  const bed = film.score ? Math.ceil(total * MUSIC_MICROS / 60) : 0;
  const micros = priceOf({ shots, total }, { chars }) + again + bed
    + (film.dub && spoken ? dubMicros(spoken.seconds) : 0);
  return { micros, seconds: total, class: lengthClass(total) };
}

const usd = (micros) => `$${(micros / 1e6).toFixed(2)}`;

/** Words when the film's length (the spoken shot fitted to its voice)
 * passes the limit, or when its estimated spend with what the order has
 * spent passes the order's cap; [] when it may be made. Free. With
 * `voiceSeconds` (the voice as made) the spoken shot is fitted to it
 * and the film is checked again, before any shot is paid for. */
export function spendRefusal(film, budget, voiceSeconds) {
  const e = estimate(film, { dubMicros: budget?.dubMicros,
    voiceSeconds });
  if (e.seconds > LIMITS.totalSeconds) return [`the film is ${e.seconds} s`
    + ` once the spoken shot is fitted to its voice; ${LIMITS.totalSeconds}`
    + ' s is the limit'];
  // the owner's no-cap rule (4ys): the spend is recorded, never held
  if (budget?.noLimit === true) return [];
  const cap = budget?.capUsd;
  if (typeof cap !== 'number') return ['the order holds no spend cap, so '
    + 'the film\'s spend cannot be checked and nothing is made'];
  const held = budget.spentUsd ?? 0;
  if (held + e.micros / 1e6 <= cap + 1e-9) return [];
  return [`the film (${e.seconds} s) is estimated at ${usd(e.micros)}; `
    + `with ${usd(held * 1e6)} already spent it passes the order's cap of `
    + `${usd(cap * 1e6)}, so nothing was made. Make it shorter (30 to 45 `
    + 'seconds is the standard) or ask for a higher cap'];
}

/** The job waves of the planned film, by media-gen's batchPlan: a frame
 * job for each shot that starts on its own (the plate or the speaker),
 * a video job for each shot, a chained shot waiting for the one before.
 * `{ waves, jobs }` (ids), or `{ faults }` from the free checks. */
export async function jobWaves(film, parallel = 4) {
  const { batchPlan, emptyContinuity } = await mg();
  const plan = planShots(film);
  const takes = plan.shots.map((s) => ({ id: s.id, prompt: s.scene,
    seconds: s.seconds, chain: s.start === 'last-frame' }));
  const board = { doc: { title: 'film', outline: '', people: [],
    scenes: [] }, shots: [], sheet: emptyContinuity(), film: takes,
  needs: [], gaps: [] };
  const guard = { registry: [], estimate: () => 1,
    request: (s) => ({ model: 'happy_wan', mode: s.chain ? 'i2v' : 't2v',
      fields: { duration: s.seconds, ratio: '9:16' } }),
    need: (s) => ({ shot: s.id, seconds: s.seconds, ratio: '9:16',
      needs: [s.chain ? 'image-to-video' : 'text-to-video'] }) };
  const r = batchPlan(board, guard, { parallel });
  if (!r.ok) return { faults: [r.message] };
  return { waves: r.waves, jobs: r.jobs.length };
}

/** Why a film ask cannot be made, in words, before any call: the ask's
 * own refusals (a `script` is cut first). Free. */
export async function filmFaults(film, files) {
  if (isRestyle(film)) return restyleFaults(film, files);
  return (await expandFilm(film)).faults;
}

/** The record of a long film on the piece: its length class, the
 * estimate it was checked at, the script's cut and the job waves.
 * `{}` for a film asked as `shots`. */
export async function longRecord(film, cut, budget) {
  if (!cut) return {};
  const e = estimate(film, { dubMicros: budget?.dubMicros });
  const w = await jobWaves(film);
  return { long: { class: e.class, seconds: e.seconds,
    estimateUsd: Math.round(e.micros) / 1e6, cut, ...(w.waves
      ? { waves: w.waves, jobs: w.jobs } : { wavesRefused: w.faults }) } };
}
