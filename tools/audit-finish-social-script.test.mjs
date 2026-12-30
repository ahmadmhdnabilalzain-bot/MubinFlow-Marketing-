// An approved script is rendered as approved, or not at all (LEDGER 4xa):
// a repair of a refused render that changes a word is neither kept nor
// rendered. Stand-ins only; nothing is spent.
import { standInBriefSeats }
  from './lib/social-video-brief-standin.mjs';
import { SEAT_YES } from './lib/seat-yes.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
const { vettingDoors } = await import('./lib/social-order-vet.mjs');
const { standInTalk } = await import('./lib/social-talk-standin.mjs');
const { seniorSeam } = await import('./lib/social-order-senior.mjs');
const { fileApproval } =
  await import('./lib/social-script-approval.mjs');
const { loadApprovals } = await import('./lib/approvals.mjs');
const { scriptSeams, scriptOf } =
  await import('./lib/social-order-script.mjs');
const { fileSignedBrief } = await import('./lib/social-video-brief.mjs');

const piece = (text, colour = '#000000') => ({ kind: 'reel',
  day: '2027-01-04', platform: 'instagram', caption: { en: 'One.' },
  seat: 'copywriter',
  motion: { family: 'type', component: 'headline',
    props: { text, color: colour } } });

/** The vetting doors over a studio that refuses the first `bad` renders
 * and a writer that answers each repair with `answer(w)`. */
function rig(answer, bad = 1) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'af-script-'));
  fs.writeFileSync(path.join(dir, 'p1.png'), 'plate');
  // the client approved these words: nothing is filmed without that
  fileApproval(dir, 'p1', piece('One team.'));
  // and the brief of those words is signed
  fileSignedBrief(dir, 'p1', scriptOf(piece('One team.')).en,
    { by: 'creative-director', date: '2027-01-04', body: {} });
  const seen = { renders: [], kept: [] };
  const render = async ({ motion: m }) => {
    seen.renders.push(m.props.text);
    return seen.renders.length <= bad
      ? { ok: false, message: 'contrast' }
      : { ok: true, film: path.join(dir, 'p1.mp4'),
        sheet: path.join(dir, 'p1.png'), measures: {}, frames: [] };
  };
  const k = { motion: { refusal: async () => [], render }, dir: () => dir,
    door: (_s, _r, _c, _o, fn) => fn(), gated: async (_c, _o, w) => w,
    agents: { ...standInBriefSeats,
      repair: async (_b, w) => answer(w) }, jobOf: () => 'INT-x',
    clientFiles: async () => [], catFor: async () => '',
    briefOf: async () => ({ languages: ['en'] }), langsOf: async () => ['en'],
    mem: { guards: () => ({}) },
    keep: async (_c, _o, _id, w) => { seen.kept.push(w); } };
  return { seen, dir, doors: vettingDoors(k) };
}
const reworded = () => piece('Never approved.');
const recoloured = () => piece('One team.', '#ffffff');

test('a repair that changes a word is not kept or rendered', async () => {
  const r = rig(reworded);
  const got = await r.doors.madeFilm('c', 'o', 'p1', piece('One team.'));
  assert.equal(got.changed, true);
  assert.match(got.film.error, /approved script/);
  assert.equal(got.w.motion.props.text, 'One team.');
  assert.deepEqual(r.seen.renders, ['One team.']);
  assert.deepEqual(r.seen.kept, []);
});

test('a repair of the look alone is rendered again', async () => {
  const r = rig(recoloured);
  const got = await r.doors.madeFilm('c', 'o', 'p1', piece('One team.'));
  assert.equal(got.changed, undefined);
  assert.equal(got.film.error, undefined);
  assert.equal(r.seen.renders.length, 2);
});

test('the video door says so and keeps the approved piece', async () => {
  const r = rig(reworded);
  const w = piece('One team.');
  const seams = scriptSeams({ written: () => w, samePicture: async () => {},
    brief: async () => {},
    forPiece: (_o, _id, fn) => fn(), stillOf: async () => ({}),
    madeFilm: r.doors.madeFilm, asPiece: () => ({}), dir: () => r.dir,
    jobOf: () => 'INT-x' });
  await assert.rejects(seams.makeVideo('c', 'o', { id: 'p1' }, scriptOf(w)),
    /change to the approved script/);
  assert.deepEqual(r.seen.kept, []);
  assert.deepEqual(r.seen.renders, ['One team.']);
});

test('an edited script is checked against the client\'s own files',
  async () => {
    let given;
    const w = piece('One team.');
    const seams = scriptSeams({ written: () => w,
      briefOf: async () => ({ languages: ['en'] }),
      door: (_s, _r, _c, _o, fn) => fn(), agents: { ...standInBriefSeats,
        revise: async () => w },
      motion: { refusal: async (_m, files) => { given = files; return []; } },
      clientFiles: async () => ['clip-1'], keep: async () => {} });
    const got = await seams.checkScript('c', 'o', { id: 'p1' }, 'calmer');
    assert.equal(got.ok, true, got.reasons?.join('; '));
    assert.deepEqual(given, ['clip-1']);
  });

test('a senior rework is checked against the client\'s own files',
  async () => {
    const given = [], w = piece('One team.');
    const root = path.resolve(import.meta.dirname, '..');
    const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'af-senior-'));
    let reads = 0;
    const seat = async () => (reads++ ? SEAT_YES
      : { ok: false, reasons: ['once more'] });
    const { senior } = seniorSeam({ jobsRoot: jobs, jobOf: () => 'INT-x',
      motion: { refusal: async (_m, files) => { given.push(files);
        return []; } }, clientFiles: async () => ['clip-1'],
      agents: { ...standInBriefSeats,
        seat, repair: async () => w }, names: org.agents
        .map((a) => a.id), matrix: loadApprovals(`${root}/`),
      door: (_s, _r, _c, _o, fn) => fn(), dir: () => jobs,
      talkAsk: standInTalk,
      written: () => w,
      briefOf: async () => ({ languages: ['en'] }), langsOf: async () => ['en'],
      gated: async (_c, _o, x) => x, asWritten: async (_c, _o, _w, p) => p,
      seenBy: async (_c, _o, x) => x, designed: async (_c, _o, x) => x,
      keep: async () => {}, redesign: async (_c, _o, _i, _w, _was, p) => p });
    await senior('c', 'o', { id: 'p1', caption: w.caption, files: [] });
    assert.deepEqual(given, [['clip-1']]);
  });
