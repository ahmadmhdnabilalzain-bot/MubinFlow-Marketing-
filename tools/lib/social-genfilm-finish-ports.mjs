// The real doors of the film's finish (social-genfilm-finish.mjs): the
// edit package's measures, colour match and loudness normaliser, the
// ffmpeg that applies them, and ElevenLabs Music for `film.score`
// (the key is read from the host's environment; none is set here).
// Run under tsx. Nothing in this file judges how a film looks.
import { wholeOutput } from './atomic-write.mjs';
import { mixBed, speechSpans } from './bed-duck.mjs';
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
  const r = wholeOutput(args, (a) => spawnSync('ffmpeg',
    ['-y', '-v', 'error', ...a], { encoding: 'utf8' }));
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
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
    speechSpans,
    /** The bed under the film's own sound, faded out over the last
     * second; picture copied. With `gainDb` it is ducked and limited
     * (bed-duck); without, a fifth of its level. */
    async mix(film, bed, secs, gainDb, duck) {
      if (gainDb !== undefined) {
        mixBed({ film, bed, seconds: secs, gainDb, ...duck });
        return;
      }
      const tmp = path.join(path.dirname(film), `${path.basename(film)}.`
        + 'mix.mp4');
      ffmpeg(['-i', film, '-i', bed, '-filter_complex',
        `[1:a]volume=0.2,afade=t=out:st=${Math.max(0, secs - 1)}:d=1[b];`
        + '[0:a][b]amix=inputs=2:duration=first:normalize=0[a]', '-map',
        '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', tmp]);
      fs.renameSync(tmp, film);
    } };
}
