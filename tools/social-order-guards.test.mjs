// Words the client typed stand as typed; a lost picture is filed with its
// words; refused work does not come back in other clothes; a refused
// order is closed; and the team can let a held piece go on.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const { fileRecords } = await import(
  '../packages/worker-service/src/records.ts');
const { isSocialClosed } = await import(
  '../packages/worker-service/src/social-order-close.ts');

const AT = '2026-12-21T08:00:00Z';
const post = (text, more = {}) => ({ kind: 'post', platform: 'instagram',
  day: '2026-12-24', picture: 'Loaves', caption: { en: text }, ...more });
const idea = 'Bread is baked while the city still sleeps soundly';
const WRITTEN = post('Baked before you wake, every single morning.',
  { campaign: { idea } });

function rig({ write = [WRITTEN], revise, brief = {}, pictures } = {}) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rev2-'));
  const calls = { write: 0, repair: 0, revise: 0, picture: 0 };
  const hold = {};
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'),
    job: (o) => `INT-social-${o}`,
    agents: { write: async () => { calls.write++; await hold.write?.();
      return structuredClone(write); },
    repair: async (_b, p) => { calls.repair++; return p; },
    revise: async (_b, p) => { calls.revise++; return revise?.(p) ?? p; } },
    pictures: async (a) => { calls.picture++;
      return pictures?.(a) ?? { bytes: standInPng(), standIn: true }; },
    standIns: !pictures,
    briefOf: async () => ({ business: 'K', sector: 'bakery',
      goals: 'orders', tone: 'warm', ...brief }) });
  const dir = (o = 'o1') => path.join(base, 'pieces', 'c', o);
  return { base, seams, calls, dir, hold };
}
const first = async (r, o = 'o1') =>
  (await r.seams.makeSet('c', o, 1, AT)).pieces[0];

test('an edit of a post stands word for word or goes back', async () => {
  const ignored = rig({ brief: { wordsFirst: true } });
  const p = await first(ignored);
  const typed = p.script.en.replace('every single morning', 'on Fridays');
  const no = await ignored.seams.checkScript('c', 'o1', p, typed, true);
  assert.equal(no.ok, false);
  assert.match(no.reasons.join(), /word for word/);
  assert.match(fs.readFileSync(path.join(ignored.dir(), 'p1.json'), 'utf8'),
    /every single morning/);
  const heard = rig({ brief: { wordsFirst: true }, revise: (w) => ({ ...w,
    caption: { en: 'Baked before you wake, on Fridays.' },
    hashtags: ['#Bakery'] }) });
  const q = await first(heard);
  const yes = await heard.seams.checkScript('c', 'o1', q,
    q.script.en.replace('every single morning', 'on Fridays'), true);
  assert.equal(yes.ok, true);
  assert.equal(yes.caption.en, 'Baked before you wake, on Fridays.');
  assert.deepEqual(yes.hashtags, ['#Bakery']);
});

test('a lost picture is filed with its words and comes back', async () => {
  const r = rig();
  const p = await first(r);
  fs.rmSync(path.join(r.dir(), 'p1.png'));
  assert.deepEqual(await r.seams.missing('c', 'o1', p), ['p1.png']);
  assert.ok(fs.existsSync(path.join(r.dir(), 'p1.held.json')));
  const back = await r.seams.retake('c', 'o1', p);
  assert.deepEqual(back.files, ['p1.png']);
  assert.equal(await r.seams.retake('c', 'o1', { ...p, id: 'p9' }),
    undefined);
});

test('a video step that gets no picture holds the piece', async () => {
  let none = false;
  const r = rig({ brief: { wordsFirst: true }, pictures: () => (none
    ? { standIn: true, why: 'the maker did not answer' }
    : { bytes: standInPng(), standIn: false }) });
  const p = await first(r);
  none = true;
  const got = await r.seams.makeVideo('c', 'o1', p, p.script);
  assert.equal(got.noFile, true);
  assert.match(got.blocked.join(), /did not answer/);
});

test('the seat’s repair of approved words calls no writer', async () => {
  const r = rig({ brief: { wordsFirst: true } });
  const p = await first(r);
  assert.deepEqual(await r.seams.repair('c', 'o1', p, ['flat']), p);
  assert.equal(r.calls.repair, 0);
});

test('refused work is not taken back with a word changed', async () => {
  const r = rig();
  await first(r);
  await r.seams.refuseSet('c', 'o1');
  const near = [post('Baked before you wake, every single day.'),
    post('Something else altogether for the week ahead.',
      { campaign: { idea:
        'Bread is baked while the whole city still sleeps' } })];
  for (const [i, w] of near.entries()) {
    const again = rig({ write: [w] });
    fs.cpSync(path.join(r.base, 'pieces'), path.join(again.base, 'pieces'),
      { recursive: true });
    const got = await first(again, `o${i + 2}`);
    assert.match(got.blocked?.join() ?? '', /a set you refused/, `${i}`);
  }
});

test('a set refused while it is made ends as refused', async () => {
  const r = rig();
  r.hold.write = () => r.seams.refuseSet('c', 'o1');
  const got = await r.seams.makeSet('c', 'o1', 1, AT);
  assert.equal(got.ok, false);
  assert.match(got.message, /refused/);
  assert.equal(r.calls.picture, 0);
});

const tool = (...a) => spawnSync(process.execPath, ['--import', 'tsx',
  path.join(import.meta.dirname, 'social-refuse-set.mjs'), ...a],
{ encoding: 'utf8' });

test('the refuse tool closes the order, and fails on a wrong one',
  async () => {
    const r = rig();
    await first(r);
    const records = path.join(r.base, 'records');
    await fileRecords(records).put('social-order', 'c/o1',
      { step: 'made', pieces: [] });
    const args = (o) => ['c', o, r.base, path.join(r.base, 'jobs'), records];
    const wrong = tool(...args('o7'));
    assert.notEqual(wrong.status, 0);
    assert.doesNotMatch(wrong.stdout, /refused:/);
    const right = tool(...args('o1'));
    assert.equal(right.status, 0, right.stderr);
    assert.ok(await isSocialClosed(fileRecords(records), 'c', 'o1'));
    assert.ok(!fs.existsSync(r.dir()));
  });

test('the team lets a piece the buyer check held go on', async () => {
  const r = rig();
  await first(r);
  const file = path.join(r.dir(), 'p1.json');
  const w = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(path.join(r.dir(), 'p1.held.json'), JSON.stringify(
    { w: { ...w, buyerHeld: ['the buyer scrolled past'] }, reasons: [] }));
  const p = { id: 'p1', kind: 'post', day: w.day };
  assert.equal(await r.seams.retake('c', 'o1', p), undefined);
  const got = await r.seams.retake('c', 'o1', p, 'reem');
  assert.deepEqual(got.files, ['p1.png']);
  assert.match(fs.readFileSync(file, 'utf8'), /"releasedBy":"reem"/);
});
