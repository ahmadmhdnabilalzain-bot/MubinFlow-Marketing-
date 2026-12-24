// 4xa on a website: the client reads the film's script after the depth
// choice, approves it or asks for a change, and only then is the film
// road called. Fake writer and fake paid ports: nothing is sent.
import './lib/gate-testkit.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { approveHeadlines } from './lib/arabic-headlines.mjs';
import { approveFilmScript, changeFilmScript, filmScriptOf }
  from './lib/website-film-script.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { runBound } from './lib/website-steps.mjs';
import { motionMaker } from './lib/website-motion-maker.mjs';
import { stateOf } from './lib/website-state.mjs';

register();
// an order standing at the motion step (WL-7's own stand-in)
const ORDER = { ownSite: true, motion: { motion: 'film' },
  brand: { kind: 'existing', logo: 'l' }, signed: ['website-concept',
    'website-concept-pictures', 'website-visuals', 'website-design'],
  records: [{ artifact: 'council-record' }, { artifact: 'website-concept',
    files: [] }, { artifact: 'concept-preview', files: [] }],
  picks: [{ pick: 'c1' }] };
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);
const shots = (scene) => ({ size: '720p', shots: [{ scene, seconds: 4 }] });

function world(answers, motion = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'script-'));
  const png = path.join(dir, 'plate.png');
  fs.writeFileSync(png, 'png');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ job: 'INT-f', motion: {
    motion: 'film', ...motion }, signed: ['website-visuals'], records: [{
    artifact: 'website-design', kind: 'make', design: 'c1', richMedia: {
      routes: [{ kind: 'film', why: 'it shows the work' }],
      references: ['https://example.com/'] } },
  { artifact: 'website-visuals', kind: 'make', files: [png] }] }));
  const seen = { asked: [], paid: [] };
  const said = answers
    ?? [shots('a baker lifts a loaf'), shots('a full shelf')];
  const maker = motionMaker({ filmPorts: async () => ({}),
    loop: config(false),
    ask: stepAsk(async (q) => { seen.asked.push(q.task);
      return { text: JSON.stringify(said[seen.asked.length - 1]),
        costUsd: 0.1 }; }),
    filmRoad: async ({ w, dir: at, id }) => { seen.paid.push(w.film);
      ff(['-f', 'lavfi', '-i', 'testsrc=size=640x360:rate=24:duration=1',
        '-pix_fmt', 'yuv420p', path.join(at, `${id}.mp4`)]);
      return { spendUsd: 0.7 }; } });
  const run = () => maker({ order: read(file), file, jobNumber: 'INT-f',
    step: 'website-motion' });
  return { file, run, seen, maker };
}
const waits = (file) => filmScriptOf(read(file));

test('the script is written, shown in plain words, and waits', async () => {
  const { file, run, seen } = world();
  const got = await run();
  assert.equal(got.waits, true);
  assert.match(got.message, /before its script is approved/);
  assert.equal(seen.paid.length, 0);
  const s = waits(file);
  assert.equal(s.approved, false);
  assert.match(s.text, /Length: 4 seconds/);
  assert.match(s.text, /a baker lifts a loaf/);
  assert.doesNotMatch(s.text, /USD|\$|cost|720p|json/i);
  await run();
  assert.equal(seen.asked.length, 1);
});

test('waiting for the client is not a failed run', async () => {
  const { file } = world();
  const concept = { id: 'c1', headline: 'Fresh bread | \u062e\u0628\u0632' };
  const cfile = path.join(path.dirname(file), 'concept.json');
  fs.writeFileSync(cfile, JSON.stringify({ body: {
    landingConcepts: [concept] } }));
  const held = read(file);
  const order = { ...ORDER, records: [...held.records,
    { artifact: 'council-record' }, { artifact: 'website-concept',
      files: [cfile] }, { artifact: 'concept-preview', files: [] }] };
  fs.writeFileSync(file, JSON.stringify(order));
  await approveHeadlines(file, concept, async () => ({ approved: true,
    models: ['claude-stand-in'] }));
  const got = await runBound('website-motion', { file,
    flow: { main: async () => {} }, jobNumber: 'INT-f',
    makers: { 'website-motion': async () => ({ waits: true,
      message: 'website-motion: waits' }) } });
  assert.deepEqual(got, { ok: true, note: 'website-motion: waits' });
});

test('approved: the film road is called with that script', async () => {
  const { file, run, seen } = world();
  await run();
  assert.equal(approveFilmScript(file, waits(file).n).ok, true);
  const got = await run();
  assert.ok(got.records, got.message);
  assert.deepEqual(seen.paid, [shots('a baker lifts a loaf')]);
});

test('a change in the client\'s words asks again', async () => {
  const { file, run, seen } = world();
  await run();
  const first = waits(file).n;
  assert.equal(changeFilmScript(file, 'Show the shelf instead.').ok, true);
  await run();
  assert.match(seen.asked[1], /Show the shelf instead/);
  assert.equal(seen.paid.length, 0);
  assert.equal(waits(file).approved, false);
  assert.match(waits(file).text, /a full shelf/);
  // the old version can no longer be approved
  assert.equal(approveFilmScript(file, first).ok, false);
});

test('a script changed after approval asks again', async () => {
  const { file, run, seen } = world();
  await run();
  approveFilmScript(file, waits(file).n);
  const script = path.join(path.dirname(file), 'motion',
    'INT-f-hero.script.json');
  fs.writeFileSync(script, JSON.stringify({ film: shots('a new scene'),
    costUsd: 0.1 }));
  await run();
  assert.equal(seen.paid.length, 0);
  assert.equal(waits(file).approved, false);
});

test('the order waits on the client, then runs under a new slot', () => {
  const at = (filmScript) => stateOf({ ...ORDER, filmScript });
  assert.equal(at(undefined).step, 'website-motion');
  const open = at({ n: 1, approved: false });
  assert.equal(open.step, 'website-film-script');
  assert.equal(open.ahead[0], 'website-motion');
  const asked = at({ n: 1, approved: false, change: 'x' });
  const ok = at({ n: 1, approved: true });
  assert.equal(asked.step, 'website-motion');
  assert.equal(ok.step, 'website-motion');
  assert.ok(asked.round && ok.round && asked.round !== ok.round);
});

test('a picked card\'s order waits on its film script too', () => {
  const card = { conceptPath: 'cards', ownSite: true, motion: {
    motion: 'film' }, brand: { kind: 'existing', logo: 'l' },
  picks: [{ pick: 'card-s-3' }], ownerPick: { ids: ['card-s-3'],
    card: { id: 'card-s-3' } },
  signed: ['concept-cards', 'card-preview', 'website-concept',
    'website-concept-pictures', 'website-visuals', 'website-design'] };
  assert.equal(stateOf(card).step, 'website-motion');
  assert.equal(stateOf({ ...card, filmScript: { n: 1, approved: false } })
    .step, 'website-film-script');
});

// 5bu: the film of a picked concept is the director's to approve
test('after a pick the director approves; the client sees no script',
  async () => {
    const answers = [shots('a baker lifts a loaf'), { score: 70,
      asks: 'show the shelf' }, shots('a full shelf'), { score: 95 }];
    const { file, run, seen } = world(answers, { from: 'pick' });
    const got = await run();
    assert.equal(got.waits, undefined, got.message);
    assert.equal(seen.paid.length, 1);
    assert.match(seen.paid[0].shots[0].scene, /full shelf/);
    assert.match(seen.asked[2], /show the shelf/);
    assert.equal(filmScriptOf(read(file)), null);
  });

test('a script the director will not pass is never filmed or shown',
  async () => {
    const no = { score: 40, asks: 'not the concept' };
    const { file, run, seen } = world([shots('a'), no, shots('b'), no],
      { from: 'pick' });
    const got = await run();
    assert.match(got.message, /director did not pass.*not the concept/);
    assert.equal(seen.paid.length, 0);
    assert.equal(filmScriptOf(read(file)), null);
  });
