// The real doors of the film's finish (social-genfilm-finish.mjs): the
// edit package's measures, colour match and loudness normaliser, the
// ffmpeg that applies them, and ElevenLabs Music for `film.score`
// (the key is read from the host's environment; none is set here).
// Run under tsx. Nothing in this file judges how a film looks.
import { chain, END_709 } from './rec709.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { LOUD, musicDoor } from './social-genfilm-finish.mjs';
import { mixEffects } from './social-genfilm-effects.mjs';
import { assemblePorts } from './social-genfilm-assemble-ports.mjs';

const here = new URL('../../', import.meta.url);
const mod = (rel) => import(new URL(rel, here).href);

const ffmpeg = (args) => {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...args],
    { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr.slice(0, 300)}`);
};

/** `o`: { ctx (the call context of a paid door), metered (step, fn) }
 * for the music; both optional (no music door without them).
 * `musicPlanInPlace` opens that door (see musicDoor). */
export async function finishPorts(o = {}) {
  const g = await mod('packages/edit/src/grade.ts');
  const s = await mod('packages/edit/src/stats.ts');
  const lk = await mod('packages/edit/src/look.ts');
  const ln = await mod('packages/edit/src/loudnorm.ts');
  const pr = await mod('packages/edit/src/probe.ts');
  return { distance: s.distance, matchGrade: g.matchGrade,
    shotLook: (file, secs) => lk.measureSpan(file, 0, secs ?? 4),
    async applyGrade(file, grade, out) {
      const vf = g.gradeFilter(grade);
      ffmpeg(['-i', file, '-vf', chain(vf, END_709),
        '-c:v', 'libx264', '-c:a', 'copy', out]);
    },
    async loudness(file) {
      const l = await pr.loudnessOf(file);
      if (!l) throw new Error('the film holds no sound to measure');
      return { integratedLufs: l.integrated, truePeakDb: l.truePeak };
    },
    normalise: (file) => ln.normaliseLoudness(file, LOUD,
      { codec: 'AAC', kbps: 192 }),
    ...assemblePorts(o.assemble),
    effects: mixEffects,
    ...(o.music ? { music: musicDoor(o) } : {}),
    /** The bed under the film's own sound at `gainDb` (none: a fifth of
     * its level), faded out over the last second; picture copied. */
    async mix(film, bed, secs, gainDb) {
      const level = gainDb === undefined ? '0.2' : `${gainDb}dB`;
      const tmp = path.join(path.dirname(film), `${path.basename(film)}.`
        + 'mix.mp4');
      // a library bed goes on a film already at its peak limit: the sum
      // is held 2 dB under, so the encoder cannot push it over
      const held = gainDb === undefined ? '' : ',alimiter=limit=0.794:'
        + 'level=false:latency=true';
      ffmpeg(['-i', film, '-i', bed, '-filter_complex',
        `[1:a]volume=${level},afade=t=out:st=${Math.max(0, secs - 1)}:d=1[b];`
        + `[0:a][b]amix=inputs=2:duration=first:normalize=0${held}[a]`, '-map',
        '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
        tmp]);
      fs.renameSync(tmp, film);
    } };
}
