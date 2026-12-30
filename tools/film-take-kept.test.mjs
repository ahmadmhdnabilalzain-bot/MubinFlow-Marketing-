// A take counted and never filed is looked up at the paid door before it is
// called lost: the picture that lies saved there is filed and judged, and
// nothing is sent again. The real picture road; the seats and fal stand in.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { drawPlaces } from './lib/social-genfilm-draw.mjs';
import { fakeFal, submits } from './lib/paid-kill-fal.mjs';
import { seed } from './lib/paid-kill-roads.mjs';
import { takeOf } from './lib/people-take.mjs';
import { pictureModel } from './lib/people-render.mjs';
import { config, emptyReview, withFixed } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { standInReading } from './lib/prompt-write.mjs';
import { jobDir } from './lib/usage.mjs';

const JOB = 'INT-kill';
let asked = 0;
// the line a real seat's call leaves, which a render names (4tz)
const note = (id, step) => fs.appendFileSync(path.join(
  process.env.MF_JOBS_ROOT, 'internal', JOB, 'usage.jsonl'),
`${JSON.stringify({ outcome: 'ok', delivered: true, callId: id,
  step: `social-picture-${step}`, pool: { segments: [{ id: 'x' }] } })}\n`);
const seat = async (c) => {
  if (c.step === 'review') {
    const got = JSON.parse((await emptyReview(c)).text);
    const { followed } = JSON.parse(standInReading(
      { draft: '', maker: 'nano_banana_3' }).text);
    return { text: JSON.stringify({ ...got, followed }), costUsd: 0,
      model: c.model, callId: (note(`r${asked}`, c.step), `r${asked}`) };
  }
  asked += 1;
  note(`c${asked}`, c.step);
  return { text: withFixed(c.task, `an empty bakery, wording ${asked}`),
    model: c.model, callId: `c${asked}`, costUsd: 0 };
};

function world(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'take-kept-'));
  const work = path.join(root, 'work');
  const jobs = path.join(work, 'jobs');
  seed(work);
  const keep = { env: { ...process.env }, fetch: globalThis.fetch };
  Object.assign(process.env, { MF_JOBS_ROOT: jobs, FAL_KEY: 'stand-in',
    MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });
  const log = path.join(root, 'fal.log');
  const http = fakeFal(log);
  globalThis.fetch = async (url, o = {}) => {
    const got = await http({ url: String(url), method: o.method ?? 'GET' });
    return new Response(got.body, { status: got.status,
      headers: got.headers });
  };
  t.after(() => {
    process.env = keep.env;
    globalThis.fetch = keep.fetch;
    fs.rmSync(root, { recursive: true, force: true });
  });
  const dir = jobDir(jobs, JOB);
  const state = { die: 0, takes: 0, refuse: 0, judged: 0 };
  const o = { job: JOB, dir, ratio: '4:5',
    model: pictureModel('cast', { width: 1024, height: 1280 }),
    d: { ask: seat, config: config(false), premake: openGate(),
      read: async () => ({ people: false, under21: false, why: '' }) } };
  const made = { places: [{ name: 'bakery', look: 'warm' }], shotList: [],
    look: { light: 'soft', colour: 'warm' } };
  const parts = { price: 0.1,
    picture: async ({ prompt, work: w }) => {
      const got = await takeOf({ ...o, work: w }, { task: prompt,
        people: false, uploads: [] });
      state.takes += 1;
      if (state.takes === state.die) throw new Error('killed');
      return { bytes: got.bytes, costUsd: got.costUsd, prompt: got.prompt };
    },
    judge: async () => {
      state.judged += 1;
      return state.judged <= state.refuse
        ? { believed: false, change: 'the light is flat' }
        : { believed: true };
    } };
  const k = { dir, id: 'p1', film: {}, made, keep() {}, pay() {},
    d: { parts } };
  return { k, state, sends: () => submits(log) };
}

for (const [name, die, refuse] of [['take 1', 1, 0],
  ['take 2, after a refused one', 2, 1]]) {
  test(`killed before ${name} is filed: the door has it, nothing is sent`,
    async (t) => {
      const w = world(t);
      Object.assign(w.state, { die, refuse });
      await assert.rejects(drawPlaces(w.k), /killed/);
      assert.equal(w.sends(), die);
      w.state.die = 0;
      await drawPlaces(w.k);
      assert.equal(w.sends(), die, 'one send a take');
      assert.ok(w.k.made.places[0].picture);
      const rows = ['order.json', 'held.json'].map((n) => path.join(w.k.dir,
        n)).filter((n) => fs.existsSync(n)).flatMap((n) => {
        const v = JSON.parse(fs.readFileSync(n, 'utf8'));
        return Array.isArray(v) ? v : v.approvals ?? [];
      });
      assert.deepEqual(rows, []);
    });
}

test('a counted take the door has nothing of is lost, and nothing is sent '
  + 'for it', async (t) => {
  const w = world(t);
  w.k.made.takes = {};
  Object.assign(w.state, { die: 1 });
  await assert.rejects(drawPlaces(w.k), /killed/);
  fs.rmSync(process.env.MARKETING_PAID_JOBS, { recursive: true,
    force: true });
  fs.rmSync(path.join(w.k.dir, '.paid-jobs'), { recursive: true,
    force: true });
  // nor does the loop's shelf hold it
  fs.rmSync(path.join(w.k.dir, 'talks'), { recursive: true, force: true });
  w.state.die = 0;
  await drawPlaces(w.k);
  assert.equal(w.sends(), 2, 'take 1 is lost, take 2 is bought');
});

test('the film row says only what is known of such a take', async (t) => {
  const w = world(t);
  Object.assign(w.state, { die: 1, refuse: 9 });
  await assert.rejects(drawPlaces(w.k), /killed/);
  for (const d of [process.env.MARKETING_PAID_JOBS,
    path.join(w.k.dir, '.paid-jobs'), path.join(w.k.dir, 'talks')]) {
    fs.rmSync(d, { recursive: true, force: true });
  }
  w.state.die = 0;
  await assert.rejects(drawPlaces(w.k), (e) => {
    assert.match(e.message,
      /we can't tell whether 1 picture\(s\) were bought \(p1, take 1\)/);
    assert.doesNotMatch(e.message, /lost before/);
    return true;
  });
});

test('a send whose end is not known holds with one row, and no new take',
  async (t) => {
    const w = world(t);
    const through = globalThis.fetch;
    globalThis.fetch = async (url, o = {}) => {
      const got = await through(url, o);
      if (o.method === 'POST') throw new TypeError('fetch failed');
      return got;
    };
    for (let n = 0; n < 2; n += 1) {
      await assert.rejects(drawPlaces(w.k), /answer lost/);
    }
    assert.equal(w.sends(), 1);
    const rows = ['order.json', 'held.json'].map((n) => path.join(w.k.dir,
      n)).filter((n) => fs.existsSync(n)).flatMap((n) => {
      const v = JSON.parse(fs.readFileSync(n, 'utf8'));
      return Array.isArray(v) ? v : v.approvals ?? [];
    });
    assert.equal(rows.length, 1, JSON.stringify(rows.map((r) => r.matter)));
  });
