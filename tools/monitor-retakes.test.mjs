// Three takes are wanted for a monitor shot, even when each fails for the
// same reason and so asks in the same words: each is its own purchase, and
// a rerun buys none. The real picture road; the seats and fal stand in.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakeFal, submits } from './lib/paid-kill-fal.mjs';
import { seed } from './lib/paid-kill-roads.mjs';
import { pictureOrStandIn } from './lib/social-pictures.mjs';
import { pictureSteps } from './lib/social-order-picture.mjs';
import { TAKES } from './lib/social-monitors.mjs';
import { config, emptyReview, withFixed } from './lib/gen-loop-testkit.mjs';
import { standInReading } from './lib/prompt-write.mjs';
import { jobDir } from './lib/usage.mjs';

const JOB = 'INT-kill';
let calls = 0;
const seat = async (c) => {
  calls += 1;
  fs.appendFileSync(path.join(process.env.MF_JOBS_ROOT, 'internal', JOB,
    'usage.jsonl'), `${JSON.stringify({ outcome: 'ok', delivered: true,
    callId: `c${calls}`, step: `social-picture-${c.step}`,
    pool: { segments: [{ id: 'x' }] } })}\n`);
  if (c.step === 'review') {
    const got = JSON.parse((await emptyReview(c)).text);
    const { followed } = JSON.parse(standInReading(
      { draft: '', maker: 'nano_banana_3' }).text);
    return { text: JSON.stringify({ ...got, followed }), costUsd: 0,
      model: c.model, callId: `c${calls}` };
  }
  return { text: withFixed(c.task, 'a phone in a hand'), model: c.model,
    callId: `c${calls}`, costUsd: 0 };
};

test(`${TAKES} takes in the same words are ${TAKES} purchases, once`,
  async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'retakes-'));
    const work = path.join(root, 'work');
    seed(work);
    const keep = { env: { ...process.env }, fetch: globalThis.fetch };
    Object.assign(process.env, { MF_JOBS_ROOT: path.join(work, 'jobs'),
      FAL_KEY: 'stand-in',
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
    const dir = jobDir(process.env.MF_JOBS_ROOT, JOB);
    const steps = pictureSteps({ dir: () => dir, standIns: false,
      monitors: async () => ({ desktop: [], see: async () => ({
        problem: 'a hand covers the screen', boxes: [] }) }),
      make: (_c, _o, w, words, _id, take) => pictureOrStandIn({ take,
        prompt: `${w.picture}${words}`, job: JOB, piece: 'p1 cover', dir,
        ratio: '4:5', ask: seat, config: config(false),
        read: async () => ({ people: false, under21: false, why: '' }),
        look: async () => ({ ok: true }) }),
      finish: async () => ({ files: [] }) });
    const w = { kind: 'post', picture: 'a phone on a counter',
      design: { monitors: [{ form: { style: 'ledger', title: 'Orders' } }] } };
    for (let run = 0; run < 2; run += 1) {
      const got = await steps.picture({}, {}, 'p1', w);
      assert.equal(got.standIn, true, got.why);
      assert.equal(submits(log), TAKES, `after run ${run + 1}`);
    }
  });
