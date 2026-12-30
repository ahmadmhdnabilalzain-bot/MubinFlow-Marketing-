// The cases of tools/social-genfilm-long.test.mjs, run under tsx (the
// media-gen film-chain and storyboard-batch are loaded on demand): a
// long film's script is cut into shots and job waves, its length and
// spend are checked before anything is made, and a real order seam
// (socialSeams) given a writer that asks for a script film reaches it.
// Fake doors; nothing is sent.
import { standInBriefSeats }
  from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-approved-seams.mjs';
import { standInPng } from './social-pictures.mjs';
import { fakePorts } from './genfilm-fakes.mjs';
import { expandFilm, jobWaves, suggestion, lengthClass }
  from './social-genfilm-long.mjs';
import { makeGenFilm } from './social-genfilm.mjs';
import { filmRefusal } from './social-genfilm-plan.mjs';

const CAPTION_AR = JSON.parse(fs.readFileSync(new URL(
  '../fixtures/genfilm-long-caption-ar.json', import.meta.url),
  'utf8')).caption;

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'gflong-'));
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const BEATS = ['The oven door opens on a tray of dates, steam rising',
  'Hands roll dough on a marble counter in morning light',
  'Loaves slide onto the counter beside a brass scale',
  'A customer\'s hands take a bag of bread across the counter',
  'The shop sign is turned to open in the early light',
  'The tray of loaves is carried to the window display'];
const script = (seconds) => ({ script: BEATS, ...(seconds ? { seconds }
  : {}) });
const sum = (f) => f.shots.reduce((a, s) => a + s.seconds, 0);
const make = (film, d) => makeGenFilm({ w: { film }, plate: Buffer.from(
  'plate'), id: 'p1', dir: fs.mkdtempSync(path.join(base, 'd-')), d });
const out = {};
{ // 1. a 60 s script is planned: cut into shots, then job waves
  const e = await expandFilm(script(60));
  const w = e.faults.length ? {} : await jobWaves(e.film);
  out.sixty = { faults: e.faults, total: e.film && sum(e.film),
    shots: e.film?.shots.length, longest: Math.max(...e.film.shots
      .map((s) => s.seconds)), shortest: Math.min(...e.film.shots
      .map((s) => s.seconds)), cut: e.cut.map((c) => c.shots.length),
    waves: w.waves, jobs: w.jobs, again: filmRefusal(e.film) };
}
{ // 2. 61 s is refused in words, before anything
  const e = await expandFilm(script(61));
  out.sixtyOne = { faults: e.faults, film: e.film ?? null };
  const direct = filmRefusal({ shots: [...Array(7).fill(8), 5]
    .map((seconds) => ({ scene: 'a', seconds })) });
  out.sixtyOneShots = direct;
}
{ // 3. no length asked: the default suggestion is 45 s, standard
  const e = await expandFilm(script());
  out.dflt = { faults: e.faults, total: sum(e.film),
    suggestion: suggestion(), klass: lengthClass(sum(e.film)),
    classes: [29, 30, 45, 46, 60].map(lengthClass) };
}
{ // 4. the spend check: over the cap nothing is made; under it, made
  const run = async (film, o) => {
    const log = []; const r = await make(film, fakePorts(log, o));
    return { error: r.error, calls: log.length, spend: r.spendUsd,
      long: r.long && { class: r.long.class, usd: r.long.estimateUsd,
        waves: r.long.waves?.length } };
  };
  const f60 = (await expandFilm(script(60))).film;
  out.over = await run(f60, { cap: 2.5 });
  out.spentOver = await run((await expandFilm(script(45))).film,
    { cap: 3, spent: 1 });
  out.fits = await run((await expandFilm(script(60))).film, { cap: 6 });
  out.scriptFits = await run(script(45), { cap: 3 });
  out.noBudget = await makeGenFilm({ w: { film: f60 }, plate: Buffer.from(
    'p'), id: 'p2', dir: fs.mkdtempSync(path.join(base, 'd-')),
  d: { ...fakePorts([]), budget: undefined } });
}
{ // 5. a real order seam reaches the long film through the coded flow
  const AT = '2026-12-21T08:00:00Z';
  const reel = (film) => ({ kind: 'reel', platform: 'instagram',
    day: '2026-12-25', picture: 'Loaves on marble in morning light',
    caption: { en: 'Bread, ready by 3 pm.', ar: CAPTION_AR },
    film });
  const rig = (name, film, fix) => {
    const log = { calls: [], repairs: [] };
    const agents = { ...standInBriefSeats, write: async () => [reel(film)],
      repair: async (_b, p, why) => { log.repairs.push(why);
        return fix(p); },
      seat: async () => SEAT_YES, revise: async (_b, p) => p };
    const seams = socialSeams({ arabicGate: standInArabic,
  agents, base, platform: 'instagram',
      pictures: async () => ({ bytes: standInPng(), standIn: true }),
      jobsRoot: path.join(base, 'jobs'), job: `INT-social-${name}`,
      briefOf: async () => ({ languages: ['en'], business: 'K',
  offer: 'from 7 am to 3 pm', sector: 'bakery',
        goals: 'orders', tone: 'warm' }), catalogue: 'CAT',
      describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
      genPorts: async () => fakePorts(log.calls) });
    return { log, seams };
  };
  const a = rig('long', script(60), (p) => p);
  const set = await a.seams.makeSet('c1', 'o-long', 1, AT);
  const f = set.pieces?.[0]?.film;
  out.reach = { ok: set.ok, message: set.message, file: f?.file,
    shots: f?.shots?.length, long: f?.long && { class: f.long.class,
      seconds: f.long.seconds, beats: f.long.cut.length,
      waves: f.long.waves.length }, calls: a.log.calls.filter((c) =>
      c.name === 'shot').length };
  const b = rig('too-long', script(61), () => reel(script(45)));
  const set2 = await b.seams.makeSet('c1', 'o-61', 1, AT);
  out.reachBad = { ok: set2.ok, repairs: b.log.repairs.length,
    why: b.log.repairs[0]?.[0], calls: b.log.calls.length,
    mades: set2.pieces?.[0]?.film?.long?.seconds };
}
{ // 6. a spoken beat: its line is on the beat's first shot only
  const sp = { speaker: { look: 'A woman in her thirties in a plain '
    + 'blouse at a bakery counter', voice: {
    language: 'en' } }, seconds: 45, script: [
    { scene: 'She greets the camera at the counter', seconds: 12,
      line: 'Fresh from the oven at seven, come by.' },
    ...BEATS.slice(0, 3)] };
  const e = await expandFilm(sp);
  const two = await expandFilm({ ...sp, script: [...sp.script,
    { scene: 'She waves', line: 'See you soon.' }] });
  const log = [];
  const r = await make(sp, fakePorts(log));
  out.spoken = { faults: e.faults, lines: e.film.shots.filter((s) =>
    s.line).length, first: e.film.shots[0].line !== undefined,
  total: sum(e.film), twoLines: two.faults, error: r.error,
  speech: log.filter((l) => l.name === 'speech').length,
  voice: r.voice?.language, class: r.long?.class,
  estimate: r.long?.estimateUsd };
}
console.log(JSON.stringify(out));
