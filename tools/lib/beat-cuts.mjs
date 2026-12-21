// Beat markers (blender-ecosystem plan, item 4): the beats of a music
// bed found locally (packages/edit's beat grid: ffmpeg reads the
// sound, an onset curve is correlated with itself; no model, no
// service) and cut points that snap to them. An order names a bed
// from the small list below; a bed the order brings is not read here.
// Run under tsx (the beat grid is TypeScript).
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('../../', import.meta.url).pathname;
const edit = (f) => new URL(`../../packages/edit/src/${f}`,
  import.meta.url).href;

/** The beds an order may name (name -> file). Each is synthesised by
 * ffmpeg and dedicated to the public domain (CC0); see the README. */
export const BEDS = { 'pulse-120': 'tools/assets/beds/pulse-120.mp3',
  'pulse-96': 'tools/assets/beds/pulse-96.mp3' };
/** Least confidence (the comb's score over its mean) of a clear beat. */
export const MIN_CONFIDENCE = 5;
export const WITHIN = 0.12;

const num = (v) => typeof v === 'number' && Number.isFinite(v);

/** The reasons an order's `beats` cannot be made; [] when it can. */
export function beatsRefusal(spec) {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) {
    return ['beats is { bed, cuts, within, every }: the bed is one of '
      + Object.keys(BEDS).join(', ')];
  }
  const out = [];
  for (const k of Object.keys(spec)) {
    if (!['bed', 'cuts', 'within', 'every'].includes(k)) {
      out.push(`beats has no key "${k}"; it has bed, cuts, within, every`);
    }
  }
  if (!BEDS[spec.bed]) {
    out.push(`beats.bed is one of ${Object.keys(BEDS).join(', ')}`);
  }
  const c = spec.cuts;
  if (c !== undefined && (!Array.isArray(c) || c.length > 20
    || c.some((x) => !num(x) || x <= 0 || x > 120))) {
    out.push('beats.cuts is up to 20 times in seconds (more than 0, at '
      + 'most 120) where the edit would cut');
  }
  if (spec.within !== undefined && !(num(spec.within)
    && spec.within >= 0.02 && spec.within <= 0.5)) {
    out.push('beats.within is 0.02 to 0.5 seconds: how far a cut may '
      + 'move to reach a beat');
  }
  if (spec.every !== undefined && !(Number.isInteger(spec.every)
    && spec.every >= 1 && spec.every <= 16)) {
    out.push('beats.every is a whole number of beats, 1 to 16 (4 is a bar)');
  }
  return out;
}

/** The beat list of a bed, or `{ error }` in words. */
export async function readBeats(file) {
  const { beatGrid } = await import(edit('audio.ts'));
  const g = await beatGrid(file).catch(() => null);
  if (!g) return { error: 'no beat could be found in the music bed '
    + '(it is silent or unreadable)' };
  if (g.confidence < MIN_CONFIDENCE) {
    return { error: 'the music bed has no clear beat (confidence '
      + `${g.confidence.toFixed(1)}, a clear beat scores at least `
      + `${MIN_CONFIDENCE}); cuts are not snapped to a guess` };
  }
  return { grid: g };
}

const r3 = (v) => Number(v.toFixed(3));

/** Snaps each asked cut to the nearest beat within `within` seconds;
 * the ones too far are kept where they are and said so. */
export function snapCuts(grid, cuts, within) {
  const snapped = [], unsnapped = [];
  for (const asked of cuts) {
    const near = grid.beats.reduce((b, x) => (Math.abs(x - asked)
      < Math.abs(b - asked) ? x : b), grid.beats[0]);
    if (Math.abs(near - asked) <= within) {
      snapped.push({ asked, at: r3(near), shift: r3(near - asked) });
    } else unsnapped.push({ asked, reason: `the nearest beat, ${r3(near)}s, `
      + `is ${r3(Math.abs(near - asked))}s away (more than ${within}s)` });
  }
  return { snapped, unsnapped };
}

/** The beats step of an order: { files, record } or { error }. */
export async function beatCuts({ spec, seconds, id, dir }) {
  const file = path.join(root, BEDS[spec.bed]);
  if (!fs.existsSync(file)) return { error: `the bed "${spec.bed}" is `
    + 'missing from this machine' };
  const r = await readBeats(file);
  if (r.error) return { error: r.error };
  const g = r.grid, within = spec.within ?? WITHIN;
  const inFilm = g.beats.filter((b) => b < seconds);
  const every = spec.every ?? 4;
  const offered = inFilm.filter((_, i) => i % every === 0 && i > 0)
    .map((t) => r3(t));
  const cuts = snapCuts({ ...g, beats: g.beats }, spec.cuts ?? [], within);
  const record = { bed: spec.bed, method: 'packages/edit beatGrid '
    + '(ffmpeg onsets, local)', bpm: r3(g.bpm), firstBeat: r3(g.firstBeat),
    confidence: r3(g.confidence), beats: inFilm.map(r3), every,
    offered, within, ...cuts };
  const name = `${id}-beats.json`;
  fs.writeFileSync(path.join(dir, name), JSON.stringify(record, null, 1));
  return { files: [name], record };
}
