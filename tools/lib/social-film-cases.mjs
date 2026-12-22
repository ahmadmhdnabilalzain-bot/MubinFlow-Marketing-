// Runs the reel and story cases of tools/social-film.test.mjs under tsx
// and prints what happened as JSON. Deterministic stand-in model steps
// (4sm): the writer, the repair and the seat are scripted; the studio's
// own refusal runs for real, the render and the picture are stand-ins
// that write small files (the real render is the test's last case).
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-order-seams.mjs';
import { standInPng } from './social-pictures.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'));
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const AR = 'نخبز لكم كل صباح.';
const say = (purpose, words, show) => ({ purpose, words, show,
  moves: 'The next moment arrives.' });
const BEATS = [
  say('hook', 'Bread by three.', { kind: 'clock', time: '14:40' }),
  say('tension', 'Which order was it?', { kind: 'pile',
    items: ['old list', 'notes', 'inbox'] }),
  say('turn', 'One order sheet.', { kind: 'record', title: 'Order',
    rows: [{ label: 'Status', value: 'In the oven' }] }),
  say('payoff', 'Collected warm.', { kind: 'chat', who: 'Client',
    messages: [{ side: 'them', text: 'Thank you.' }] }),
  say('close', 'Baked every morning.', { kind: 'end' })];
const GOOD = { story: { beats: BEATS } };
const worded = (i, x) => ({ story: { beats: BEATS.map((b, n) => (n === i
  ? { ...b, ...x } : b)) } });
const SINGLE = { family: 'type-in-motion', component: 'headline',
  props: {} };
const piece = (kind, day, motion) => ({ kind, platform: 'instagram', day,
  picture: 'Loaves on marble in morning light',
  caption: { en: 'Bread, ready by 3 pm.', ar: AR },
  ...(motion ? { motion } : {}) });
const brief = async () => ({ business: 'K', sector: 'bakery',
  goals: 'orders', tone: 'warm' });

function rig(name, { writes, fix, renderFails = false, failFirst = 0 }) {
  const log = { picture: [], render: [], repairs: [], seat: [], wrote: [],
    catalogue: [] };
  const agents = {
    write: async (_b, _d, _p, cat) => { log.catalogue.push(cat);
      return writes; },
    repair: async (_b, p, reasons) => { log.repairs.push(reasons);
      return fix ? fix(p) : p; },
    seat: async (_b, _p, _who, film) => { log.seat.push(film);
      return { ok: true }; },
    revise: async (_b, p) => p };
  const pictures = async (o) => { log.picture.push(o.ratio);
    return { bytes: standInPng(), standIn: true }; };
  const render = async ({ motion, plate, id, dir }) => {
    log.render.push({ id, component: motion.component,
      plateBytes: plate.length });
    if (renderFails) return { ok: false, message: 'the studio failed' };
    if (log.render.length <= failFirst) return { ok: false, message:
      'text refused before render: contrast 2.76 to 1, needs 4.5 to 1' };
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${id}.mp4`), 'film');
    fs.writeFileSync(path.join(dir, `${id}-sheet.png`), standInPng());
    return { ok: true, film: path.join(dir, `${id}.mp4`),
      sheet: path.join(dir, `${id}-sheet.png`),
      measures: { lengthMs: 5000, framesWritten: 150 },
      frames: [0, 1000] };
  };
  const { motionRefusal } = log.real ?? {};
  return { log, agents, pictures, render,
    seams: (extra = {}) => socialSeams({ arabicGate: standInArabic,
  agents, pictures, base,
      platform: 'instagram', jobsRoot: path.join(base, 'jobs'),
      job: `INT-social-${name}`, briefOf: brief,
      catalogue: 'THE CATALOGUE SUMMARY',
      describe: async (file) => ({ text: `WRITTEN DESCRIPTION of `
        + `${path.basename(file)}` }), ...extra }) };
}

const out = {};
const { REAL } = await import('./social-film.mjs');
const motion = (r) => ({ refusal: REAL.refusal, render: r.render });
const AT = '2026-12-21T08:00:00Z';

// 1. routes: post to the picture, reel and story to the render
{
  const r = rig('routes', { writes: [piece('post', '2026-12-23'),
    piece('reel', '2026-12-25', GOOD), piece('story', '2026-12-29',
      GOOD)] });
  const s = r.seams({ motion: motion(r) });
  const set = await s.makeSet('c', 'o-routes', 3, AT);
  const a = await s.senior('c', 'o-routes', set.pieces[1]);
  const d = await s.deliver('c', 'o-routes', set.pieces);
  out.routes = { ok: set.ok, kinds: set.pieces.map((p) => p.kind),
    files: set.pieces.map((p) => p.files), films: set.pieces.map((p) =>
      p.film?.file ?? null), ratios: r.log.picture,
  rendered: r.log.render.map((x) => x.id), catalogue: r.log.catalogue[0],
  seatFilm: r.log.seat.map((f) => f && Object.keys(f).sort()),
  seatPaths: r.log.seat[0] && [fs.existsSync(r.log.seat[0].file),
    path.isAbsolute(r.log.seat[0].file)],
  seatWords: r.log.seat[0]?.description, approved: a.ok,
  deliveredOk: d.ok };
}
// 2. refusals in words, before any picture or render; one repair fixes
for (const [name, bad] of [['template', SINGLE],
  ['purpose', worded(1, { purpose: undefined })],
  ['figure', worded(0, { words: '50% off today.' })],
  ['missing', null]]) {
  const r = rig(`ref-${name}`, { writes: [piece('reel', '2026-12-25',
    bad ?? undefined)], fix: (p) => ({ ...p, motion: GOOD }) });
  const s = r.seams({ motion: motion(r) });
  const set = await s.makeSet('c', `o-ref-${name}`, 1, AT);
  out[`ref-${name}`] = { ok: set.ok, repairs: r.log.repairs.length,
    reasons: r.log.repairs[0]?.join(' | '),
    pictures: r.log.picture.length,
    renderedAfterFix: r.log.render.length };
}
// 3. a writer that never fixes it: the set is refused, nothing is made
{
  const r = rig('stuck', { writes: [piece('reel', '2026-12-25',
    SINGLE)] });
  const set = await r.seams({ motion: motion(r) })
    .makeSet('c', 'o-stuck', 1, AT);
  out.stuck = { ok: set.ok, message: set.message,
    repairs: r.log.repairs.length, pictures: r.log.picture.length,
    renders: r.log.render.length };
}
// 4. a post with motion is refused
{
  const r = rig('postmotion', { writes: [piece('post', '2026-12-23',
    GOOD)], fix: (p) => { const { motion: _m, ...rest } = p;
    return rest; } });
  const set = await r.seams({ motion: motion(r) })
    .makeSet('c', 'o-pm', 1, AT);
  out.postMotion = { ok: set.ok, reasons: r.log.repairs[0]?.join(' | '),
    renders: r.log.render.length, files: set.pieces?.[0]?.files };
}
// 5. a failed render is recorded on the piece; the order goes on
{
  const r = rig('fails', { writes: [piece('reel', '2026-12-25', GOOD),
    piece('post', '2026-12-29')], renderFails: true });
  const s = r.seams({ motion: motion(r) });
  const set = await s.makeSet('c', 'o-fails', 2, AT);
  const a = await s.senior('c', 'o-fails', set.pieces[0]);
  const d = await s.deliver('c', 'o-fails', set.pieces);
  out.fails = { ok: set.ok, count: set.pieces.length,
    film: set.pieces[0].film, files: set.pieces[0].files,
    seatSaw: r.log.seat[0], approved: a.ok, delivered: d.ok };
}
// 6. a render the studio refuses (contrast) goes back to the writer
// with the refusal in words, and the repaired motion is rendered
{
  const r = rig('contrast', { writes: [piece('reel', '2026-12-25', GOOD)],
    fix: (p) => ({ ...p, motion: worded(0, { words: 'Bread at three.' }) }),
    failFirst: 1 });
  const set = await r.seams({ motion: motion(r) })
    .makeSet('c', 'o-contrast', 1, AT);
  out.contrast = { ok: set.ok, repairs: r.log.repairs.length,
    reason: r.log.repairs[0]?.join(' | '), renders: r.log.render.length,
    film: set.pieces[0].film?.file, error: set.pieces[0].film?.error };
}
// 7. the same refusal after the client approved the script: the render
// is tried again, the writer is not asked and the script stands
{
  const r = rig('approved', { writes: [piece('reel', '2026-12-25', GOOD)],
    fix: (p) => ({ ...p, motion: worded(0, { words: 'Bread at three.' }) }),
    failFirst: 99 });
  const s = r.seams({ motion: motion(r) });
  const plan = await s.makePlan('c', 'o-approved', 1, AT);
  const made = await s.makeVideo('c', 'o-approved', plan.pieces[0],
    plan.pieces[0].script);
  out.approved = { repairs: r.log.repairs.length,
    renders: r.log.render.length, error: made.film?.error };
}
console.log(JSON.stringify(out));
