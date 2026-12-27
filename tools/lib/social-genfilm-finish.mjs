// The finish of the generated film (LEDGER 4vy, parity T22 T23 T24):
// after the shots are made and before they are joined, each shot is
// brought to the colour and light of the first by a measured match
// (media edit grade: matchGrade); after the join, an optional music bed
// (`film.score`) is laid under the film and the loudness is measured
// and, when it sits outside the working range of a reel, set to it by
// the edit package's normaliser. Every number is a measure, none is a
// verdict on how the film looks. Every call is a port of `d`; a port
// that is absent means that step is not run (nothing is guessed).
// Cuts on the beat and captions: social-genfilm-assemble.mjs.
import { copyAtomic, writeAtomic } from './atomic-write.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { sceneFaults } from './social-people.mjs';
import { laidBed } from './social-genfilm-bed.mjs';
import { laidEffects } from './social-genfilm-effects.mjs';
import { assemblyText, captioned } from './social-genfilm-assemble.mjs';

/** How near the shots end: distance of their mean colour and of their
 * spread, on the 0 to 255 scale of the edit package's `distance`. */
export const MATCH_WITHIN = { mean: 6, spread: 10 };
/** The loudness of a reel (the delivery-profiles figure: -14 LUFS,
 * true peak -1 dBTP, 2 LU either side). */
export const LOUD = { targetLufs: -14, maxTruePeakDb: -1, toleranceLu: 2 };
const round = (n, k = 10) => Math.round(n * k) / k;
const tried = async (fn) => {
  try { return await fn(); } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  }
};

/** The reasons, in words, `film.score` cannot be made; [] when fine. */
export function scoreFaults(film) {
  const s = film?.score;
  if (s === undefined) return [];
  if (!s || typeof s !== 'object' || typeof s.prompt !== 'string'
    || !s.prompt.trim()) {
    return ['score is { prompt }: the mood of an instrumental bed in '
      + 'English words'];
  }
  return sceneFaults(s.prompt).map((x) => `score: ${x}`);
}

const near = (d) => d.mean <= MATCH_WITHIN.mean
  && d.spread <= MATCH_WITHIN.spread;

/** The later shots brought to the look of the first, in place (the
 * shot as made is kept beside it as `-raw`). Returns one row a shot
 * after the first: the distance before and after, and whether it was
 * brought; [] when there is one shot or no door. */
export async function matchLook({ made, id, dir, d }) {
  if (made.length < 2 || !d.shotLook) return [];
  const ref = await tried(() => d.shotLook(made[0].file, made[0].seconds));
  if (ref.verdict) return made.slice(1).map((m) => ({ id: m.id, ...ref }));
  const rows = [];
  for (const m of made.slice(1)) {
    rows.push({ id: m.id, ...await tried(() => oneShot({ m, ref, id, dir,
      d })) });
  }
  return rows;
}

async function oneShot({ m, ref, id, dir, d }) {
  const from = await d.shotLook(m.file, m.seconds);
  const before = d.distance(from, ref);
  if (near(before)) return { id: m.id, applied: false,
    before: rounded(before), after: rounded(before) };
  const raw = path.join(dir, `${id}-${m.id}-raw.mp4`);
  const graded = path.join(dir, `${id}-${m.id}-graded.mp4`);
  await d.applyGrade(m.file, d.matchGrade(from, ref), graded);
  const after = d.distance(await d.shotLook(graded, m.seconds), ref);
  // a match that takes the shot further off is dropped
  if (!near(after) && after.mean > before.mean) return { id: m.id,
    applied: false, before: rounded(before), after: rounded(before),
    refused: rounded(after) };
  fs.copyFileSync(m.file, raw);
  copyAtomic(graded, m.file);
  return { id: m.id, applied: true, before: rounded(before),
    after: rounded(after), within: near(after) };
}
const rounded = (x) => ({ mean: round(x.mean), spread: round(x.spread) });

// "no music", "without any music", "بدون موسيقى" in the client's words
const NO_MUSIC = new RegExp('\\b(?:no|without)\\s+(?:(?:any|background)'
  + '\\s+)?music\\b|(?:بدون|بلا) (?:أي )?(?:موسيقى|موسيقا)', 'i');

/** Whether any of the client's words ask for no music (4um). */
export const noMusicAsked = (v) => (typeof v === 'string' ? NO_MUSIC.test(v)
  : Boolean(v) && typeof v === 'object'
    && Object.values(v).some(noMusicAsked));

const refusing = (why) => async () => { throw new Error(why); };

/** The door to generated music: shut unless the setting that says the
 * music plan covers client work is on (off by default). An owner's own
 * test sets it; a client piece waits for the plan. */
export function musicDoor({ music, musicPlanInPlace, brief }) {
  if (music && noMusicAsked(brief)) {
    return refusing('the client asked for no music (4um)');
  }
  if (!music || musicPlanInPlace === true) return music;
  return refusing('generated music is refused: the music plan that '
    + 'covers client work is not set as in place');
}

/** The music bed made and laid under the joined film; { error } and
 * the film left as it was when it cannot be made. */
export async function laidScore({ film, out, seconds, d, bed }) {
  if (!film.score) return undefined;
  if (!d.music || !d.mix) return { verdict: 'not run',
    reason: 'no music door on this host' };
  // `bed`: made before the join (social-genfilm-assemble): not made again
  let paid = bed?.costUsd ?? 0;
  const got = await tried(async () => {
    let file = bed?.file;
    if (!file) {
      const m = await d.music({ prompt: film.score.prompt, seconds });
      paid = m.costUsd ?? 0;
      file = `${out}.bed.mp3`;
      writeAtomic(file, m.bytes);
    }
    try { await d.mix(out, file, seconds); } finally {
      fs.rmSync(file, { force: true });
    }
    return { verdict: 'laid', costUsd: paid,
      prompt: film.score.prompt };
  });
  // the bed was paid for even when it could not be laid: the spend says so
  return got.verdict === 'not run' && paid ? { ...got, costUsd: paid }
    : got;
}

/** The loudness of the joined film measured, and set to the reel's
 * range when it is outside it. */
export async function loudened({ out, d, always }) {
  if (!d.loudness) return undefined;
  const before = await tried(() => d.loudness(out));
  if (before.verdict) return before;
  const off = Math.abs(before.integratedLufs - LOUD.targetLufs);
  const over = before.truePeakDb > LOUD.maxTruePeakDb;
  if (!always && off <= LOUD.toleranceLu && !over) return { normalised: false,
    before: figs(before), after: figs(before), target: LOUD };
  if (!d.normalise) return { verdict: 'not run', before: figs(before),
    reason: 'no normaliser on this host' };
  const done = await tried(() => d.normalise(out));
  if (done?.verdict) return { ...done, before: figs(before) };
  const after = await tried(() => d.loudness(out));
  // the claim follows the measure: a true peak over the limit after the
  // pass means the film is not normalised, whatever the pass reported
  const held = !after.verdict && after.truePeakDb <= LOUD.maxTruePeakDb;
  return { normalised: held, before: figs(before),
    after: after.verdict ? after : figs(after), target: LOUD,
    ...(after.verdict || !missed(after) ? {} : { reason: missed(after) }) };
}
const missed = (l) => [
  ...(l.truePeakDb > LOUD.maxTruePeakDb ? [`true peak ${round(l
    .truePeakDb)} dBTP is over the ${LOUD.maxTruePeakDb} limit`] : []),
  ...(Math.abs(l.integratedLufs - LOUD.targetLufs) > LOUD.toleranceLu
    ? [`${round(l.integratedLufs)} LUFS is outside ${LOUD.targetLufs} +/- ${
      LOUD.toleranceLu}`] : [])].join('; ');
const figs = (l) => ({ lufs: round(l.integratedLufs),
  truePeakDb: round(l.truePeakDb) });

/** The film's score laid and its loudness set (social-genfilm-finish):
 * what each step did, or nothing when no step has a door. */
/** The whole mix, bed and all, brought to the platform's aim within the
 * peak as the last step on the sound; what it then reads is filed. */
async function finalMix({ library, out, d }) {
  const done = await loudened({ out, d, always: true });
  if (done?.reason) library.short = done.reason;
  library.film = await d.loudness(out);
}

export async function finishOf({ film, out, made, grade, bed, beat, cut, dir,
  id, d, hitAt }) {
  const secs = made.reduce((a, m) => a + m.seconds, 0);
  const score = await laidScore({ film, out, seconds: secs, d,
    bed: bed?.file ? bed : undefined });
  const effects = await laidEffects({ film, made, cut, out, d, hitAt });
  if (hitAt !== undefined && effects?.verdict !== 'laid') {
    throw Object.assign(new Error('film held: the title\'s deep hit was not '
      + `laid: ${effects?.reason ?? 'no sound step'} (LEDGER 5ax)`),
    { unprepared: true });
  }
  const loudness = await loudened({ out, d });
  // the library bed goes on after, so the loudness step cannot lift it
  const library = film.score ? undefined
    : await laidBed({ bed, film, made, cut, out, seconds: secs, d });
  if (library?.verdict === 'laid') await finalMix({ library, out, d });
  // the captions are burned last: the film's own sound is copied
  const captions = await captioned({ film, made, cut, out, id, dir, d });
  const fin = { ...(grade.length ? { grade } : {}),
    ...(score ? { score } : {}), ...(library ? { bed: library } : {}),
    ...(effects ? { effects } : {}),
    ...(beat ? { beat } : {}),
    ...(loudness ? { loudness } : {}), ...(captions ? { captions } : {}) };
  return Object.keys(fin).length ? fin : undefined;
}

/** What the finish did of a film, in words for the seat; '' if none. */
export function finishText(fin) {
  if (!fin) return '';
  const col = (fin.grade ?? []).filter((g) => g.applied).map((g) => `${
    g.id} brought to the first shot (colour distance ${g.before.mean} to `
    + `${g.after.mean})`);
  const l = fin.loudness?.reason && fin.loudness.after
    ? ` Loudness not met: ${fin.loudness.reason}.`
    : fin.loudness?.normalised ? ` Loudness set from ${fin.loudness.before
      .lufs} to ${fin.loudness.after.lufs} LUFS.` : '';
  const b = fin.bed;
  const m = b?.verdict === 'laid' ? ` Bed: "${b.track.title}" by ${
    b.track.author} (${b.track.licence})${b.underSpeechDb ? `, ${
    b.underSpeechDb} dB under the speech and ${b.betweenDb} dB under it `
    + 'between' : ''}; the mix measures ${b.film.integratedLufs} LUFS (aim `
    + `${b.aimLufs}), true peak ${b.film.truePeakDb} dBTP.${b.short
    ? ` Aim not met: ${b.short}.` : ''}`
    : b ? ` No music bed: ${b.reason}.` : '';
  const x = fin.effects?.verdict === 'laid' ? ` Effects laid: ${fin.effects
    .cues.map((c) => `${c.kind} at ${c.at.toFixed(1)} s`).join(', ')}.`
    : '';
  const s = fin.score?.verdict === 'laid' ? ' A music bed is laid under '
    + 'the film.' : '';
  return ` Finish:${col.length ? ` ${col.join('; ')}.` : ' shots left '
    + 'as made.'}${l}${s}${m}${x}${assemblyText(fin)}`;
}
