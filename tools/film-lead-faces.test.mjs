// A lead's face has three candidates on purpose, in the same words: each is
// its own purchase, and a rerun of one is not. The real parts port and
// picture road; the seats and fal stand in.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { drawCast, LEAD_TAKES, VIEWS } from './lib/social-genfilm-draw.mjs';
import { partsPorts } from './lib/social-genfilm-parts-ports.mjs';
import { fakeFal, submits } from './lib/paid-kill-fal.mjs';
import { seed } from './lib/paid-kill-roads.mjs';
import { config, emptyReview, withFixed } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { standInReading } from './lib/prompt-write.mjs';
import { jobDir } from './lib/usage.mjs';

const JOB = 'INT-kill';
let calls = 0;
// the line a real seat's call leaves, which a render names (4tz)
const note = (step) => {
  calls += 1;
  fs.appendFileSync(path.join(process.env.MF_JOBS_ROOT, 'internal', JOB,
    'usage.jsonl'), `${JSON.stringify({ outcome: 'ok', delivered: true,
    callId: `c${calls}`, step: `social-picture-${step}`,
    pool: { segments: [{ id: 'x' }] } })}\n`);
  return `c${calls}`;
};
// the writer words one task the same every time it is asked
const seat = async (c) => {
  if (c.step === 'review') {
    const got = JSON.parse((await emptyReview(c)).text);
    const { followed } = JSON.parse(standInReading(
      { draft: '', maker: 'nano_banana_3' }).text);
    return { text: JSON.stringify({ ...got, followed }), costUsd: 0,
      model: c.model, callId: note(c.step) };
  }
  return { text: withFixed(c.task, 'a baker, front view of the face'),
    model: c.model, callId: note(c.step), costUsd: 0 };
};

function world(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lead-faces-'));
  const work = path.join(root, 'work');
  const jobs = path.join(work, 'jobs');
  seed(work);
  const keep = { env: { ...process.env }, fetch: globalThis.fetch };
  Object.assign(process.env, { MF_JOBS_ROOT: jobs, FAL_KEY: 'stand-in',
    MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });
  const log = path.join(root, 'fal.log');
  const http = fakeFal(log);
  const state = { die: 0, lose: 0 };
  globalThis.fetch = async (url, o = {}) => {
    const got = await http({ url: String(url), method: o.method ?? 'GET' });
    if (o.method === 'POST' && submits(log) === state.lose) {
      throw new TypeError('fetch failed');
    }
    return new Response(got.body, { status: got.status,
      headers: got.headers });
  };
  t.after(() => {
    process.env = keep.env;
    globalThis.fetch = keep.fetch;
    fs.rmSync(root, { recursive: true, force: true });
  });
  const dir = jobDir(jobs, JOB);
  const parts = partsPorts({ job: JOB, jobsRoot: jobs, dir, ask: seat,
    doors: { config: config(false), premake: openGate(),
      read: async () => ({ people: false, under21: false, why: '' }) } });
  let judged = 0;
  Object.assign(parts, { price: 0.1, talk: undefined,
    judge: async () => {
      judged += 1;
      if (judged === state.die) throw new Error('killed');
      return { believed: true };
    },
    choose: async () => 0 });
  const made = { cast: [{ role: 'baker', lead: true }], look: {} };
  const k = { dir, id: 'p1', film: {}, made, keep() {}, pay() {},
    d: { parts } };
  const faces = () => Array.from({ length: LEAD_TAKES }, (_x, n) =>
    path.join(dir, `p1-cast-1-try-${n + 1}.png`))
    .filter((f) => fs.existsSync(f))
    .map((f) => fs.readFileSync(f, 'latin1'));
  return { k, state, faces, sends: () => submits(log) };
}
const ALL = LEAD_TAKES + Object.keys(VIEWS).length;

test('three wanted faces are three purchases and three faces', async (t) => {
  const w = world(t);
  await drawCast(w.k);
  assert.equal(w.sends(), ALL);
  assert.equal(new Set(w.faces()).size, LEAD_TAKES);
});

for (let die = 1; die <= LEAD_TAKES; die += 1) {
  test(`killed at the judge of face ${die}: the same ${ALL} sends`,
    async (t) => {
      const w = world(t);
      w.state.die = die;
      await assert.rejects(drawCast(w.k), /killed/);
      w.state.die = 0;
      await drawCast(w.k);
      assert.equal(w.sends(), ALL);
      assert.equal(new Set(w.faces()).size, LEAD_TAKES);
    });
}

test('a lost answer on face 2 holds that one only: one row, nothing bought '
  + 'anew', async (t) => {
  const w = world(t);
  w.state.lose = 2;
  for (let n = 0; n < 2; n += 1) {
    await drawCast(w.k).catch(() => {});
  }
  const rows = ['order.json', 'held.json'].map((n) => path.join(w.k.dir, n))
    .filter((n) => fs.existsSync(n)).flatMap((n) => {
      const v = JSON.parse(fs.readFileSync(n, 'utf8'));
      return Array.isArray(v) ? v : v.approvals ?? [];
    });
  assert.equal(rows.length, 1, JSON.stringify(rows.map((r) => r.why)));
  assert.equal(new Set(w.faces()).size, LEAD_TAKES - 1);
  assert.equal(w.sends(), ALL);
});
