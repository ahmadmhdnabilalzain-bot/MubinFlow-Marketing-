// Cases for a client's clip made again and for the order seam that
// carries the client's files (run under tsx by tools/social-motion-
// files.test.mjs). The model's call is a recorded stand-in (the clip
// sent comes back); everything else is real: the file door, the plans
// and prices through media-gen, the refusals, the seam's routing and
// the record. Prints one JSON line.
import { standInBriefSeats }
  from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import { standInArabic } from './social-arabic.mjs';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { attachFile, filesOfOrder } from './social-motion-files.mjs';
import { testClip, tickLottie } from './social-motion-files-fixtures.mjs';
import { MODEL_OF, planRestyleOp, restyleFaults, restyleFilm }
  from './social-genfilm-restyle.mjs';
import { makeGenFilm } from './social-genfilm.mjs';
import { standInPng } from './social-pictures.mjs';
import { socialSeams } from './social-approved-seams.mjs';

const root = new URL('../../', import.meta.url).pathname;
const mod = (rel) => import(new URL(rel, `file://${root}`).href);
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'film-files-'));
const out = {};
const clip = testClip(5);
await attachFile(base, 'c', 'o', { name: 'Promo Clip.mp4', bytes: clip });
await attachFile(base, 'c', 'o', { name: 'Tick.json',
  bytes: await tickLottie() });
const files = filesOfOrder(base, 'c', 'o');
const ask = (x) => ({ from: 'promo-clip', mode: 'restyle',
  scene: 'warm gold light, film grain', ...x });

out.faults = {
  ok: restyleFaults(ask(), files), ghost: restyleFaults(ask({ from: 'x' }),
    files), wrongKind: restyleFaults(ask({ from: 'tick' }), files),
  mode: restyleFaults(ask({ mode: 'blend' }), files),
  scene: restyleFaults(ask({ scene: ' ' }), files),
  extra: restyleFaults({ ...ask(), shots: [] }, files),
  noFiles: restyleFaults(ask(), {}) };

const probe = async (f) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration:stream=width,height,nb_frames', '-of', 'json', f],
  { encoding: 'utf8' });
  const j = JSON.parse(r.stdout);
  return { lengthMs: Math.round(j.format.duration * 1000),
    frames: Number(j.streams[0].nb_frames), width: j.streams[0].width,
    height: j.streams[0].height };
};
const sent = [];
const ports = (over = {}) => ({ probe, now: () => new Date(0),
  budget: async () => ({ capUsd: 6, spentUsd: 0 }),
  restyle: async (a) => { sent.push({ mode: a.mode, prompt: a.prompt,
    bytes: a.source.length, plate: a.plate?.length });
  return { bytes: a.source, costUsd: 0.5 }; }, ...over });
const dir = path.join(base, 'made');
const made = {};
for (const mode of ['restyle', 'motion']) {
  made[mode] = await restyleFilm({ film: ask({ mode }), files,
    plate: standInPng(64), id: `r-${mode}`, dir, d: ports() });
}
out.made = Object.fromEntries(Object.entries(made).map(([k, v]) => [k, {
  error: v.error, route: v.route, model: v.made?.model, fn: v.made?.fn,
  rights: v.clip?.rights.holder, spend: v.spendUsd, ms: v.lengthMs,
  within: v.checks?.length.within, file: v.file }]));
out.sent = sent.map((s) => ({ ...s, prompt: s.prompt.slice(0, 40) }));
// a figure left on the order stops nothing (4ys): the clip is sent
const low = await restyleFilm({ film: ask(), files, plate: standInPng(64),
  id: 'o', dir, d: ports({ budget: async () => ({ capUsd: 0.3,
    spentUsd: 0.1 }) }) });
out.over = { error: low.error, spend: low.spendUsd };
out.viaGen = (await makeGenFilm({ w: { film: ask() }, files,
  plate: standInPng(64), id: 'g', dir, d: ports() })).route;
out.noFile = (await makeGenFilm({ w: { film: ask() }, files: {},
  plate: standInPng(64), id: 'n', dir, d: ports() })).error;

// the real plans and prices, nothing sent
const m = await mod('packages/media-gen/src/index.ts');
const { motionNoteCheck } = await mod(
  'packages/host-prod/src/note-source.ts');
const check = await motionNoteCheck()('agency');
const plan = (mode) => planRestyleOp(m, check, { mode, prompt:
  'Keep every movement.', source: clip, seconds: 5,
  plate: standInPng(64) });
out.plans = Object.fromEntries(['restyle', 'motion'].map((mode) => {
  const p = plan(mode);
  return [mode, { ok: p.ok !== false, model: p.model, fn: p.fn,
    endpoint: p.endpoint, costMicros: p.cost,
    uploads: p.uploads?.map((u) => u.field), message: p.message }];
}));
out.models = Object.values(MODEL_OF).map((x) => x.model).sort();

// the seam: the writer is told the ids, a clip ask is routed, a ghost
// id goes back to the writer once with the reason
const told = [];
const reel = (film) => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-28', picture: 'Dates on a tray', hashtags: ['#dates'],
  caption: { en: 'Fresh dates.', ar: 'تمر طازج.' }, film });
let repaired = 0;
const agents = { ...standInBriefSeats,
  write: async (_b, _d, _p, cat) => { told.push(cat);
  return [reel(ask({ from: 'ghost' }))]; },
repair: async (_b, w, why, cat) => { repaired++; told.push(why[0]);
  return { ...w, film: ask() }; },
seat: async () => SEAT_YES, revise: async (_b, w) => w };
const seams = socialSeams({ arabicGate: standInArabic,
  agents, base, platform: 'instagram',
  // a recorded picture: the real maker reads every prompt for age (4zi)
  // with a model, which this run has not
  pictures: async () => ({ bytes: standInPng(64), standIn: true }),
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-t', catalogue: 'CAT',
  briefOf: async () => ({ languages: ['en'], business: 'K',
  offer: 'from 7 am to 3 pm', sector: 'dates', goals: 'g',
    tone: 'warm' }), genPorts: async () => ports(),
  filesOf: async (c, o) => filesOfOrder(base, c, o) });
const set = await seams.makeSet('c', 'o', 1, '2026-12-21T08:00:00Z');
out.seam = { ok: set.ok, message: set.message, repaired,
  told: told.map((t) => t.slice(0, 80)).filter(Boolean),
  route: set.pieces?.[0].film?.route, form: set.pieces?.[0].form,
  files: set.pieces?.[0].files, model: set.pieces?.[0].film?.made?.model };
// the seam is the order form's door: a file attached through it is
// kept for that order only, and a file that is none of the four kinds
// is refused in words
const via = await seams.attachFile('c', 'o9', { name: 'Tick Two.json',
  bytes: await tickLottie() });
const no = await seams.attachFile('c', 'o9', { name: 'a.pdf',
  bytes: Buffer.from('%PDF-1.4') });
out.attachDoor = { ok: via.ok, id: via.file?.id, refused: no.ok === false,
  why: no.reasons?.[0], mine: Object.keys(filesOfOrder(base, 'c', 'o9')),
  other: Object.keys(filesOfOrder(base, 'c', 'o')).sort() };
console.log(JSON.stringify(out));
