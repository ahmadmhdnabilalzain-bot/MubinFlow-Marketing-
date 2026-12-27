// The sound effects of the generated film: the cues of the sound plan
// (social-genfilm-sound), placed on the cuts as fitted, each played by
// our own synthesised library (./sound) and laid under the film's
// sound. Free: nothing is bought or sent. It says where a sound starts
// and how long it lasts, never how it sounds to a person.
import { copyAtomic, wholeOutput } from './atomic-write.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { bedPlan, cuesOf } from './social-genfilm-sound.mjs';
import { synth } from './sound/build.mjs';
import { RECIPES } from './sound/recipes.mjs';
import { SR } from './sound/dsp.mjs';
import { encodeWav } from './sound/wav.mjs';
import { FPS } from './social-genfilm-rules.mjs';

/** The recipe each kind of cue plays, and its level under the voice. */
export const PLAYS = { whoosh: ['whoosh-up-01', -12],
  riser: ['riser-noise-01', -14], impact: ['impact-boom-01', -8],
  sting: ['sting-01', -10] };

/** The cues of the film as cut: `made` in join order, `cut` the beat
 * fit (none: the shots' own lengths). */
export function effectsOf({ film, made, cut, hitAt }) {
  const shots = made.filter((m) => !m.absorbed).map((m, i) => ({ ...m,
    seconds: cut?.rows[i]?.seconds ?? m.seconds }));
  const plan = { shots, total: shots.reduce((a, s) => a + s.seconds, 0) };
  const { cues } = cuesOf(plan, bedPlan(film, plan, film.sector),
    film.sector);
  // the hero title lands with a deep hit (5ax), two frames ahead like the
  // others
  return hitAt === undefined ? cues : [...cues, { kind: 'impact', at: hitAt,
    frame: Math.max(0, Math.round(hitAt * FPS) - 2), seconds: 0.6 }];
}

/** One input a cue: trimmed to its length (a riser keeps its end),
 * faded, set to its level and delayed to its frame. */
function chainOf(c, i, seconds) {
  const from = c.kind === 'riser' ? Math.max(0, seconds - c.seconds) : 0;
  const fade = Math.min(0.15, c.seconds / 4);
  const ms = Math.max(0, Math.round(c.frame / FPS * 1000));
  return `[${i + 1}:a]atrim=${from.toFixed(3)}:${(from + c.seconds)
    .toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${(c.seconds - fade)
    .toFixed(3)}:d=${fade.toFixed(3)},volume=${PLAYS[c.kind][1]}dB,`
    + `aresample=48000,adelay=${ms}:all=1[c${i}]`;
}

/** Lays the cues under `film`'s sound, in place; the picture is
 * copied. Returns the cues as laid. */
export async function mixEffects(film, cues) {
  if (!cues.length) return [];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-fx-'));
  try {
    const got = cues.map((c, i) => {
      const rec = RECIPES.find((r) => r.slug === PLAYS[c.kind][0]);
      if (!rec) throw new Error(`no sound for a ${c.kind}`);
      const x = synth(rec), file = path.join(tmp, `${i}.wav`);
      fs.writeFileSync(file, encodeWav(x));
      return { file, seconds: x.length / SR };
    });
    const out = path.join(tmp, 'out.mp4');
    const graph = [...cues.map((c, i) => chainOf(c, i, got[i].seconds)),
      `[0:a]${cues.map((_, i) => `[c${i}]`).join('')}amix=inputs=${
        cues.length + 1}:duration=first:normalize=0[a]`].join(';');
    const r = wholeOutput(['-i', film,
      ...got.flatMap((g) => ['-i', g.file]), '-filter_complex', graph,
      '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a',
      '192k', out], (a) => spawnSync('ffmpeg', ['-y', '-v', 'error', ...a],
      { encoding: 'utf8' }));
    if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
    copyAtomic(out, film);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return cues.map((c) => ({ kind: c.kind, at: c.frame / FPS,
    seconds: c.seconds }));
}

/** The record of the effects laid, a `not run` verdict with the reason
 * (the film is then left as it was), or undefined for no cue or no
 * door. */
export async function laidEffects({ film, made, cut, out, d, hitAt }) {
  const cues = effectsOf({ film, made, cut, hitAt });
  // a host with no finish doors makes the film as before
  if (!cues.length || !d.effects) return undefined;
  try {
    return { verdict: 'laid', cues: await d.effects(out, cues) };
  } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  }
}
