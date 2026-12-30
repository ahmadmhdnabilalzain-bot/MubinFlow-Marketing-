// The cases of tools/social-genfilm-reach.test.mjs, run under tsx: a
// real social order seam (socialSeams) given a writer that asks for
// `film`, with the film's doors faked. They show the order REACHES the
// generated film: the writer's ask is vetted, the plate is made, the
// film's door is called with the writer's props, the film record is on
// the piece, the seat reads the measures, the zip carries the film.
import { standInBriefSeats }
  from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-approved-seams.mjs';
import { standInPng } from './social-pictures.mjs';
import { fakePorts, SPOKEN } from './genfilm-fakes.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'gfreach-'));
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const AR = 'نخبز لكم كل صباح.';
const reel = (day, film) => ({ kind: 'reel', platform: 'instagram', day,
  picture: 'Loaves on marble in morning light',
  caption: { en: 'Bread, ready by 3 pm.', ar: AR }, film });
const brief = async () => ({ languages: ['en'], business: 'K',
  offer: 'from 7 am to 3 pm', sector: 'bakery',
  goals: 'orders', tone: 'warm' });

function rig(name, writes, fix) {
  const log = { calls: [], repairs: [], seat: [], picture: [] };
  const agents = { ...standInBriefSeats, write: async () => writes,
    repair: async (_b, p, reasons) => { log.repairs.push(reasons);
      return fix ? fix(p) : p; },
    seat: async (_b, _p, _who, film) => { log.seat.push(film);
      return SEAT_YES; },
    revise: async (_b, p) => p };
  const pictures = async (o) => { log.picture.push(o.ratio);
    return { bytes: standInPng(65), standIn: true }; };
  const seams = socialSeams({ arabicGate: standInArabic,
  agents, pictures, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'),
    job: `INT-social-${name}`, briefOf: brief, catalogue: 'CAT',
    describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
    genPorts: async () => fakePorts(log.calls) });
  return { log, seams };
}

const out = {};
const names = (l) => l.map((x) => x.name);
const AT = '2026-12-21T08:00:00Z';
{ // 1. a reel that asks for film reaches the film's doors
  const r = rig('reach', [reel('2026-12-25', SPOKEN)]);
  const set = await r.seams.makeSet('c1', 'o-reach', 1, AT);
  const p = set.pieces?.[0];
  out.reach = { ok: set.ok, message: set.message, calls: names(r.log
    .calls), film: p?.film && { file: p.film.file, route: p.film.route,
    shots: p.film.shots?.length, voice: p.film.voice?.language },
  files: p?.files, ratio: r.log.picture };
  const sen = await r.seams.senior('c1', 'o-reach', p);
  out.reach.seatText = r.log.seat[0]?.description;
  out.reach.seatOk = sen.ok;
  const z = await r.seams.deliver('c1', 'o-reach', [sen.piece]);
  out.reach.delivered = z.ok;
}
{ // 2. a bad ask goes back to the writer before any call or picture
  const bad = { shots: [{ scene: 'a', seconds: 4, line: 'x' }] };
  const r = rig('bad', [reel('2026-12-25', bad)],
    () => reel('2026-12-25', SPOKEN));
  const set = await r.seams.makeSet('c1', 'o-bad', 1, AT);
  out.bad = { ok: set.ok, repairs: r.log.repairs.length,
    why: r.log.repairs[0]?.[0], calls: names(r.log.calls).length,
    film: set.pieces?.[0]?.film?.route };
}
{ // 3. film and motion together is refused (twice, then the order stops)
  const both = { ...reel('2026-12-25', SPOKEN), motion: { family: 'x',
    component: 'y', props: {} } };
  const r = rig('both', [both]);
  const set = await r.seams.makeSet('c1', 'o-both', 1, AT);
  out.both = { ok: set.ok, message: set.message,
    calls: names(r.log.calls).length };
}
{ // 4. a film that could not be made is recorded; the order goes on
  const bad = { genPorts: async () => ({ ...fakePorts([]),
    shot: async () => { throw new Error('fal refused the shot'); } }) };
  const agents = { ...standInBriefSeats,
    write: async () => [reel('2026-12-25', SPOKEN)],
    repair: async (_b, p) => p,
    seat: async () => SEAT_YES,
    revise: async (_b, p) => p };
  const s = socialSeams({ arabicGate: standInArabic,
  agents, pictures: async () => ({
    bytes: standInPng(65), standIn: true }), base, platform: 'instagram',
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-fail',
  briefOf: brief, catalogue: 'CAT', ...bad });
  const set = await s.makeSet('c1', 'o-fail', 1, AT);
  out.fail = { ok: set.ok, error: set.pieces?.[0]?.film?.error,
    files: set.pieces?.[0]?.files };
}
{ // 5. the catalogue row the film flow makes its shots with
  const m = await import(new URL('../../packages/media-gen/src/'
    + 'catalogue-index.ts', import.meta.url).href);
  const row = m.catalogueRow('happy_wan');
  const asked = (n, seconds) => m.whyRowCannot(row, { shot: 's', seconds,
    ratio: '9:16', needs: n });
  out.catalogue = { spoken: asked(['references', 'native-audio',
    'multi-shot'], 4), silent: asked(['image-to-video', 'multi-shot'], 3),
  problems: m.flagProblems(row), flags: ['multi-shot', 'motion-transfer']
    .map((f) => [f, row.can.includes(f), !!row.proofs?.[f]?.source,
      !!row.proofs?.[f]?.proof]), lip: row.can.includes('lip-sync') };
}
{ // 6. a reel that asks for `retry`: a shot that fails its face
  // measure is made again once, by the real ladder (takes-ladder)
  const m = await import(new URL('../../packages/media-gen/src/'
    + 'index.ts', import.meta.url).href);
  const r = rig('retry', [reel('2026-12-25', { ...SPOKEN, retry: true })]);
  let n = 0; let secs = 4;
  const d = fakePorts(r.log.calls);
  const ports = { ...d, ladder: (t) => m.nextStep(t, { total: 1,
    unit: 'usd' }),
  shot: async (a) => { secs = a.seconds; n += 1; return d.shot(a); },
  probe: async () => ({ lengthMs: secs * 1000, frames: 90, width: 1080,
    height: 1920 }),
  face: async () => ({ verdict: n === 1 ? 'fail' : 'pass', shots: [] }) };
  const seams = socialSeams({ arabicGate: standInArabic,
  agents: { ...standInBriefSeats, write: async () => [reel(
    '2026-12-25', { ...SPOKEN, retry: true })], repair: async (_b, p) => p,
  seat: async (_b, _p, _w, film) => { r.log.seat.push(film);
    return SEAT_YES; }, revise: async (_b, p) => p },
  pictures: async () => ({ bytes: standInPng(65), standIn: true }), base,
  platform: 'instagram', jobsRoot: path.join(base, 'jobs'),
  job: 'INT-social-retry', briefOf: brief, catalogue: 'CAT',
  describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
  genPorts: async () => ports });
  const set = await seams.makeSet('c1', 'o-retry', 1, AT);
  const p = set.pieces?.[0];
  const sen = await seams.senior('c1', 'o-retry', p);
  out.retry = { ok: set.ok, shots: names(r.log.calls).filter((x) => x
    === 'shot').length, takes: p?.film?.shots?.[0]?.takes?.map((t) => [
    t.attempt, t.kept]), files: p?.files, seat: r.log.seat[0]
    ?.description };
}
{ // 7. a reel that asks for a score: the finish is run by the order
  const reel7 = reel('2026-12-25', { ...SPOKEN, score: { prompt: 'Calm '
    + 'oud, warm morning' } });
  const r = rig('finish', [reel7]);
  const d = fakePorts(r.log.calls);
  const doors = { ...d, distance: (a, b) => ({ mean: Math.abs(a.m - b.m),
    spread: 0 }), shotLook: async (f) => ({ m: f.includes('-s2') ? 60 : 10 }),
  matchGrade: () => ({}), applyGrade: async (_f, _g, o) => fs
    .writeFileSync(o, 'graded'), loudness: async () => ({
    integratedLufs: -14, truePeakDb: -3 }), music: async () => ({
    bytes: Buffer.from('mp3'), costUsd: 0.0025 }),
  mix: async () => {} };
  const seams = socialSeams({ arabicGate: standInArabic,
  agents: { ...standInBriefSeats, write: async () => [reel7],
    repair: async (_b, p) => p, seat: async (_b, _p, _w, film) => {
      r.log.seat.push(film); return SEAT_YES; },
    revise: async (_b, p) => p }, pictures: async () => ({ bytes:
    standInPng(65), standIn: true }), base, platform: 'instagram',
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-finish', briefOf:
    brief, catalogue: 'CAT', describe: async () => ({ text: 'WRITTEN '
    + 'DESCRIPTION' }), genPorts: async () => doors });
  const set = await seams.makeSet('c1', 'o-finish', 1, AT);
  const p = set.pieces?.[0];
  await seams.senior('c1', 'o-finish', p);
  out.finish = { ok: set.ok, message: set.message, finish:
    p?.film?.finish, seat: r.log.seat[0]?.description };
}
{ // 8. a film order with the record door: a record beside each shot
  // and the film, in the piece's files and so in the zip
  const { madeRecord } = await import(new URL('../../packages/media-gen/'
    + 'src/provenance.ts', import.meta.url).href);
  const r = rig('record', [reel('2026-12-25', SPOKEN)]);
  const doors = { ...fakePorts(r.log.calls), madeRecord, readAt:
    '2026-12-18', secrets: () => ['K Bakery Private'] };
  const seams = socialSeams({ arabicGate: standInArabic,
  agents: { ...standInBriefSeats, write: async () => [reel(
    '2026-12-25', SPOKEN)], repair: async (_b, p) => p,
    seat: async () => SEAT_YES,
    revise: async (_b, p) => p }, pictures: async () => ({
    bytes: standInPng(65), standIn: true }), base, platform: 'instagram',
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-record', briefOf:
    brief, catalogue: 'CAT', describe: async () => ({ text: 'D' }),
  genPorts: async () => doors });
  const set = await seams.makeSet('c1', 'o-record', 1, AT);
  const p = set.pieces?.[0];
  const sen = await seams.senior('c1', 'o-record', p);
  const z = await seams.deliver('c1', 'o-record', [sen.piece]);
  out.record = { ok: set.ok, message: set.message, files: p?.files,
    records: p?.film?.records, delivered: z.ok, inZip: await inZip(z) };
}
// what the client's zip holds of the piece: the film, no made record
async function inZip(z) {
  const { readZip } = await import(new URL(
    '../../packages/worker-service/src/zip-store.ts', import.meta.url).href);
  const bytes = z.ok && Buffer.from(readZip('c1', z.ref));
  return { film: !!bytes && bytes.includes('p1.mp4'),
    records: !!bytes && bytes.includes('record.json') };
}
{ // 9. f-grammar: the order's shots carry a completed camera, the
  // word lists are the media-gen ones, the real lint reads the scene
  const src = (f) => import(new URL(`../../packages/media-gen/src/${f}`,
    import.meta.url).href);
  const { WORDS } = await import('./social-genfilm-look.mjs');
  const { FILLER } = await src('lint-film-vocab.ts');
  const v = await src('prompt-vocab.ts');
  const mg = await src('index.ts');
  const r = rig('look', [reel('2026-12-25', SPOKEN)]);
  r.seams = socialSeams({ arabicGate: standInArabic,
  agents: { ...standInBriefSeats, write: async () => [reel('2026-12-25',
    SPOKEN)], repair: async (_b, p) => p,
    seat: async () => SEAT_YES,
  revise: async (_b, p) => p }, pictures: async () => ({
    bytes: standInPng(65), standIn: true }), base, platform: 'instagram',
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-look',
  briefOf: brief, catalogue: 'CAT', describe: async () => ({
    text: 'WRITTEN DESCRIPTION' }), genPorts: async () => ({
    ...fakePorts(r.log.calls), look: async (scene, o) => {
      const l = mg.lintFilm(scene, { seconds: o.seconds });
      return { faults: l.faults.map((x) => x.code) }; } }) });
  const set = await r.seams.makeSet('c1', 'o-look', 1, AT);
  const shots = r.log.calls.filter((c) => c.name === 'shot');
  out.look = { ok: set.ok, prompts: shots.map((c) => c.arg.prompt),
    added: set.pieces?.[0]?.film?.shots?.map((x) => x.look?.added),
    drift: {
      filler: WORDS.filler.filter((w) => !Object.keys(FILLER).includes(w)),
      booster: WORDS.booster.filter((w) => !v.BOOSTERS.includes(w)),
      screen: WORDS.screen.filter((w) => !v.SCREEN_TEXT.includes(w)),
      label: WORDS.label.filter((w) => !v.LABELS.includes(w)) },
    lint: mg.lintFilm('A cinematic tray; the camera orbits and zooms in',
      { seconds: 4 }).faults.map((x) => x.code) };
}
{ // 10. f-refs: an order's three-shot ask reaches the doors with its
  // tagged pictures and end frame; the real planner takes each shot
  const src = (f) => import(new URL(`../../packages/media-gen/src/${f}`,
    import.meta.url).href);
  const R = await import('./social-genfilm-refs.mjs');
  const { planShotOp } = await import('./social-genfilm-ports.mjs');
  const mg = await src('index.ts');
  const bible = await src('storyboard-bible.ts');
  const lim = await src('prompt-limits.ts');
  const film = { ...SPOKEN, place: 'the counter and its marble top',
    guest: { look: 'A man in his forties in a plain shirt',
      bible: { wardrobe: 'white shirt' } },
    shots: [{ ...SPOKEN.shots[0] }, { scene: 'The guest at the counter, '
      + 'locked-off, window light', seconds: 3, with: ['place', 'guest'] },
    { scene: 'A tray in window light, locked-off', seconds: 3,
      endsOn: 'speaker' }] };
  const r = rig('refs', [reel('2026-12-25', film)]);
  const set = await r.seams.makeSet('c1', 'o-refs', 1, AT);
  const calls = r.log.calls.filter((c) => c.name === 'shot')
    .map((c) => c.arg);
  const CK = { check: { notes: [], sections: [] } };
  const png = (n) => Buffer.concat([standInPng(65), Buffer.from([n])]);
  const plan = (a) => { const o = planShotOp(mg, CK.check, a);
    return o.ok === false ? { refused: o.message } : { endpoint: o.endpoint,
      fields: Object.keys(o.body).sort(), uploads: o.uploads.map((u) =>
        u.field), cost: o.cost }; };
  const base = { prompt: 'p', seconds: 3 };
  out.refs = { ok: set.ok, record: set.pieces?.[0]?.film?.shots?.map((x) =>
    [x.fn, x.start, x.with, x.end]), guest: set.pieces?.[0]?.film?.guest,
  doors: calls.map((c) => [c.fn, !!c.start, c.refs?.length ?? 0, !!c.end]),
  ops: { three: plan({ ...base, fn: 'reference-to-video', refs: [png(1),
    png(2), png(3)], audio: Buffer.from('ID3') }),
    ends: plan({ ...base, fn: 'image-to-video', start: png(1),
      end: png(2) }),
    over: plan({ ...base, fn: 'reference-to-video', refs: Array.from({
      length: 51 }, (_x, i) => png(i)) }) },
  drift: { max: R.MAX_REFS === lim.LIMITS['happy-wan'].refs.image,
    anchors: JSON.stringify(R.ANCHORS) === JSON.stringify(bible.ANCHORS),
    text: bible.anchorText('X', { face: 'f', wardrobe: 'w', hair: 'h' })
      === `X (${R.anchorParts({ face: 'f', wardrobe: 'w', hair: 'h' })})` } };
}
{ // 11. f-extend: an order's film that extends a shot reaches the door
  // with the film before as its source; the real planner takes it
  const src = (f) => import(new URL(`../../packages/media-gen/src/${f}`,
    import.meta.url).href);
  const E = await import('./social-genfilm-extend.mjs');
  const { planShotOp } = await import('./social-genfilm-ports.mjs');
  const mg = await src('index.ts');
  const vocab = await src('prompt-vocab.ts');
  const rules = await src('rules-data.ts');
  const film = { shots: [{ scene: 'A tray slides onto the marble in '
    + 'window light', seconds: 4 }, { scene: 'The tray settles and steam '
    + 'rises', seconds: 3, extends: true }] };
  const calls = [];
  const secs = async (f) => (f.endsWith('-s1.mp4') ? 4 : f.endsWith(
    '-s2.mp4') ? 7 : 3);
  const seams = socialSeams({ arabicGate: standInArabic,
  agents: { ...standInBriefSeats, write: async () => [reel(
    '2026-12-25', film)], repair: async (_b, p) => p,
    seat: async () => SEAT_YES,
    revise: async (_b, p) => p }, pictures: async () => ({
    bytes: standInPng(65), standIn: true }), base, platform: 'instagram',
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-ext', briefOf: brief,
  catalogue: 'CAT', describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
  genPorts: async () => ({ ...fakePorts(calls), seconds: secs }) });
  const set = await seams.makeSet('c1', 'o-ext', 1, AT);
  const f = set.pieces?.[0]?.film;
  const mp4 = Buffer.concat([Buffer.alloc(4), Buffer.from('ftypisom'),
    Buffer.alloc(8)]);
  const op = planShotOp(mg, { notes: [], sections: [] }, { fn:
    'extend-video', prompt: 'p', seconds: 3, source: mp4,
  sourceSeconds: 4 });
  const bad = planShotOp(mg, { notes: [], sections: [] }, { fn:
    'extend-video', prompt: 'p', seconds: 3, source: mp4,
  sourceSeconds: 4, start: standInPng(65) });
  const mode = rules.RULES_TABLE.find((m) => m.id === 'happy_wan').modes
    .video_extend;
  out.ext = { ok: set.ok, shots: f?.shots?.map((x) => [x.fn, x.start,
    x.extends, x.holdsSource]), extension: f?.extension,
  doors: calls.filter((c) => c.name === 'shot').map((c) => [c.arg.fn,
    !!c.arg.source, !!c.arg.start]),
  joined: calls.find((c) => c.name === 'join')?.files.map((x) =>
    path.basename(x)),
  op: { endpoint: op.endpoint, fields: Object.keys(op.body).sort(),
    uploads: op.uploads.map((u) => u.field), cost: op.cost },
  refused: bad.message,
  drift: { anchor: E.ANCHOR === vocab.ENDINGS['extension-anchor'],
    limits: mode.duration.min <= 2 && mode.duration.max >= 8
      && mode.sourceMax >= 14 } };
}
console.log(JSON.stringify(out));
