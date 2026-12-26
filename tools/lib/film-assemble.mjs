// The film assembled and compared with the bar, and assembled again as
// long as its makers change something after the judge's "no"
// (film-remake.mjs). `make(plan, film)` makes the shots; what was already
// paid for is not bought again.
import path from 'node:path';
import { barRecord, comparedWithBar } from './film-bar.mjs';
import { recutFilm, recutMade } from './film-remake.mjs';
import { lookedShots } from './social-genfilm-mend.mjs';
import { matchLook, finishOf } from './social-genfilm-finish.mjs';
import { laidTitle } from './social-genfilm-title.mjs';
import { beatRecord, bedOf, beatCut, trimmed }
  from './social-genfilm-assemble.mjs';
import { rated } from './film-cut-rate.mjs';
import { libraryBed } from './social-genfilm-bed.mjs';

const at = (dir, name) => path.join(dir, name);

/** The music bed made before the join when the cuts are fitted to its
 * beat (`film.beat`), and the shots fitted: files to join and record. */
async function assembled({ film, made, id, dir, d }) {
  const secs = made.reduce((a, m) => a + m.seconds, 0);
  const want = { film, seconds: Math.ceil(secs) + 1, id, dir, d };
  // generated music where a film asks for it, else the licensed library
  const bed = film.score ? await bedOf(want) : await libraryBed(want);
  const cut = await beatCut({ made, bed, id, dir, d });
  // with no beat to cut on, the handles still come off
  const files = cut ? cut.files : await trimmed({ made, id, dir, d });
  return { bed, cut, files };
}

export async function cutToBar(a) {
  const { film, plan, id, dir, d, make } = a;
  // what the makers have changed so far
  const { recut = {} } = barRecord(dir, id);
  const now = recutFilm({ film, plan, recut });
  const whole = await lookedShots({ ...now, dir, d, make });
  const made = recutMade(whole, recut);
  const grade = await matchLook({ made, id, dir, d });
  const out = at(dir, `${id}.mp4`);
  const { bed, cut: fit, files } = await assembled({ film: now.film, made,
    id, dir, d });
  await d.join(files, out, film.shape);
  const title = await laidTitle({ film: now.film, out, made, cut: fit, dir,
    d }); // 5ax
  const beat = fit ? await beatRecord({ cut: fit, bed, out, d })
    : bed && film.score
      ? { verdict: 'not run', reason: bed.reason ?? bed.note } : undefined;
  const fin = await finishOf({ film: now.film, out, made, grade, bed, beat,
    cut: fit, dir, id, d, hitAt: title?.hitAt });
  const rate = await rated({ film: now.film, made, files, out, d });
  const scene = (m) => now.film.shots[Number(m.id.slice(1)) - 1].scene;
  const bar = await comparedWithBar({ out, id, dir, d, job: d.job,
    shots: whole
    .map((m) => ({ id: m.id, seconds: m.seconds, scene: scene(m) })) });
  if (!bar.remake) return { made, out, fit, title, fin, rate, bar };
  // the shots nobody asked to change are kept, though what they open on is
  // new
  d.refusals.keepAllBut(Object.keys(barRecord(dir, id).recut.scenes ?? {}));
  return cutToBar(a);
}
