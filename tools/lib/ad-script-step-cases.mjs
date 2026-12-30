// Runs the script-step cases of tools/ad-script-step.test.mjs under tsx
// and prints what happened as JSON (W-AD-SCRIPTS, free proof). The real
// social script step (socialSeams, its vetting loop and the studio's own
// refusal) runs; the writer, repair, seat, picture and render are fakes
// that write small files. No paid call.
import { standInBriefSeats }
  from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-approved-seams.mjs';
import { standInPng } from './social-pictures.mjs';
import { REAL } from './social-film.mjs';
import { BAD, BAD_SHAPES, GOOD } from './ad-script-fixtures.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'script-'));
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const AT = '2026-12-21T08:00:00Z';
// what the made-up businesses of the scripts have on file: a figure a
// script says stands in one of these, as a real client's would
const FACTS = { records: [
  { say: 'The travel mug is AED 89', source: 'price list' },
  { say: 'One hundred and twelve units serviced last quarter',
    source: 'service log' },
  { say: 'On sale at the Al Quoz cafe from 2 January', source: 'brief' }] };
const MOTION = { family: 'type-in-motion', component: 'headline', props: {
  text: { text: 'Coffee by nine.', lang: 'en' }, size: 150,
  build: 'word', y: 0.4 } };
const reel = (day, adScript, shape = adScript?.shape) => ({ kind: 'reel',
  platform: 'instagram', day, picture: 'A counter in soft morning light',
  caption: { en: 'Coffee, ready by nine.', ar: 'قهوتك جاهزة.' },
  motion: MOTION, adScript, ...(shape ? { shape } : {}) });
const render = async ({ id, dir }) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.mp4`), 'film');
  fs.writeFileSync(path.join(dir, `${id}-sheet.png`), standInPng());
  return { ok: true, film: path.join(dir, `${id}.mp4`),
    sheet: path.join(dir, `${id}-sheet.png`),
    measures: { lengthMs: 5000, framesWritten: 150 }, frames: [0, 1000] };
};

function rig(name, writes, fix) {
  const log = { repairs: [] };
  const agents = { ...standInBriefSeats, write: async () => writes,
    repair: async (_b, p, reasons) => { log.repairs.push(reasons);
      return fix ? fix(p) : p; },
    seat: async () => SEAT_YES, revise: async (_b, p) => p };
  const seams = socialSeams({ arabicGate: standInArabic,
  agents, base, platform: 'instagram',
    pictures: async () => ({ bytes: standInPng(), standIn: true }),
    motion: { refusal: REAL.refusal, render }, catalogue: 'CATALOGUE',
    describe: async (f) => ({ text: `WRITTEN ${path.basename(f)}` }),
    jobsRoot: path.join(base, 'jobs'), job: `INT-script-${name}`,
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'cafe',
      goals: 'reach', tone: 'warm', facts: FACTS }) });
  return { seams, log };
}

const out = {};
{ // 1. the three good scripts pass the step with no repair
  const days = ['2026-12-23', '2026-12-25', '2026-12-29', '2026-12-30',
    '2026-12-31'];
  const r = rig('good', Object.values(GOOD).map((s, i) =>
    reel(days[i], s)));
  const set = await r.seams.makeSet('c', 'o-good', 5, AT);
  out.good = { ok: set.ok, pieces: set.pieces?.length,
    repairs: r.log.repairs.length };
}
{ // 2. a planted bad script goes back to the writer with the reasons
  out.planted = [];
  for (const [rule, bad] of [...BAD, ...BAD_SHAPES]) {
    const r = rig(`bad-${rule}-${out.planted.length}`,
      [reel('2026-12-23', bad)],
      (p) => ({ ...p, adScript: GOOD[bad.shape?.toUpperCase()] ?? GOOD.CAFE }));
    const set = await r.seams.makeSet('c', `o-${rule}-${out.planted.length}`,
      1, AT);
    out.planted.push({ rule, ok: set.ok, repairs: r.log.repairs.length,
      named: r.log.repairs[0]?.some((x) => x.startsWith('script: '
        + rule)) });
  }
}
{ // 3. a writer that never fixes the script ends the piece, not the order
  const r = rig('stuck', [reel('2026-12-23', BAD[0][1])]);
  const set = await r.seams.makeSet('c', 'o-stuck', 1, AT);
  out.stuck = { ok: set.ok, repairs: r.log.repairs.length,
    message: set.message ?? null };
}
{ // 4. a piece that names a shape MUST carry its script
  const r = rig('need', [reel('2026-12-23', undefined, 'explainer')],
    (p) => ({ ...p, adScript: GOOD.EXPLAINER }));
  const set = await r.seams.makeSet('c', 'o-need', 1, AT);
  const m = rig('mismatch', [reel('2026-12-23', GOOD.CAFE, 'launch')],
    (p) => ({ ...p, adScript: GOOD.LAUNCH }));
  const set2 = await m.seams.makeSet('c', 'o-mismatch', 1, AT);
  const none = rig('free', [reel('2026-12-23', undefined, undefined)]);
  const set3 = await none.seams.makeSet('c', 'o-free', 1, AT);
  out.required = { missing: { ok: set.ok, repairs: r.log.repairs.length,
    named: /needs|carries its script/.test(r.log.repairs[0]?.[0] ?? '') },
  mismatch: { ok: set2.ok, repairs: m.log.repairs.length },
  noShape: { ok: set3.ok, repairs: none.log.repairs.length } };
}
console.log(JSON.stringify(out));
