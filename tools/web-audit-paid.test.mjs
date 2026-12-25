// What a maker paid for and has not yet filed is kept beside the order:
// a held review, a restart or a passing fault never pays for the same
// draft or render again. Stand-in seams; no money.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makersFor } from './lib/website-makers.mjs';
import { config as loopOf, stepAsk } from './lib/gen-loop-testkit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-'));
const docFile = path.join(dir, 'concept.json');
fs.writeFileSync(docFile, JSON.stringify({ body: { landingConcepts: [
  { id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' }] } }));
const wm = path.join(dir, 'wm.png');
fs.writeFileSync(wm, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
const order = { client: 'c', brand: { kind: 'existing' }, orderVersion: 1,
  signed: ['website-concept'], picks: [], spend: { cap: 3 },
  records: [{ artifact: 'council-record' }, { artifact: 'concept-preview' },
    { artifact: 'website-concept', files: [docFile] }] };
const put = () => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'o-')), 'order.json');
  fs.writeFileSync(f, JSON.stringify(order));
  return f;
};
const seams = (log, held, image) => ({ live: true, wordmark: wm,
  loop: loopOf(held), clip: async () => [], qa: async () => [],
  ask: stepAsk(async () => { log.push('ask');
    return { text: 'a prompt', costUsd: 0.1,
      model: 'claude-sonnet-5-6' }; }),
  image: image ?? (async () => { log.push('image');
    return { png: Buffer.from('png'), costUsd: 0.2 }; }) });
const call = (deps, step, f) => makersFor(deps)[step]({ file: f, step,
  jobNumber: 'j', order: JSON.parse(fs.readFileSync(f, 'utf8')) });
const count = (log, what) => log.filter((x) => x === what).length;

test('a held picture is paid for once, however often the step runs',
  async () => {
    const log = [];
    const f = put();
    const first = await call(seams(log, true),
      'website-concept-pictures', f);
    const again = await call(seams(log, true),
      'website-concept-pictures', f);
    assert.match(first.message, /held/);
    assert.match(again.message, /held/);
    assert.equal(count(log, 'ask'), 1);
    // turned (24 December): a held sheet buys no picture at all
    assert.equal(count(log, 'image'), 0);
  });

test('a picture model that failed once does not cost the draft twice',
  async () => {
    const log = [];
    const f = put();
    await assert.rejects(call(seams(log, false, async () => {
      throw new Error('the picture model is away');
    }), 'website-concept-pictures', f));
    const r = await call(seams(log, false), 'website-concept-pictures', f);
    assert.ok(r.records, JSON.stringify(r));
    assert.equal(count(log, 'ask'), 1);
  });

// turned (24 December, the lead): what was paid for is taken from file and
// never bought again while the task, model and references are the same
test('a finished picture is taken, not bought again, by a later make',
  async () => {
  const log = [];
  const f = put();
  const made = await call(seams(log, false), 'website-concept-pictures', f);
  const before = count(log, 'image');
  // finished means filed: until the order holds the record it is kept
  fs.writeFileSync(f, JSON.stringify({ ...order,
    records: [...order.records, ...made.records] }));
  await call(seams(log, false), 'website-concept-pictures', f);
  assert.equal(count(log, 'image'), before);
});

test('a held page draft is paid for once', async () => {
  const log = [];
  const f = put();
  const a = await call(seams(log, true), 'website-build', f);
  const b = await call(seams(log, true), 'website-build', f);
  assert.match(a.message, /held/);
  assert.match(b.message, /held/);
  assert.equal(count(log, 'ask'), 1);
});

test('an answer kept for the run is asked once, however often', async () => {
  const { paidOnce } = await import('./lib/website-paid.mjs');
  const f = put();
  let asked = 0;
  const ask = async () => { asked += 1; return { text: 'shader' }; };
  await paidOnce(f, 'website-build', async (paid) => {
    const q = { step: 'draft', model: 'm', system: 's', task: 't' };
    await paid.ask(ask, { same: true })(q);
    await paid.ask(ask, { same: true })(q);
    return { records: [] };
  });
  assert.equal(asked, 1);
});
