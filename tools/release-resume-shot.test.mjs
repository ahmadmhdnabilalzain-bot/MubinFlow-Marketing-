// The same two rules for a film's shots, which are bought through the paid
// store: a release with no answer is used and a new one is a new request; a
// run killed after the job is let go never sends it again. Real film road.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { claim, jobKey } from './lib/paid-jobs.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';

const NO_ANSWER = 'the submit went out and no answer came';
const SHOT = { ...SPOKEN, shots: [{ scene: 'a baker lifts a tray',
  seconds: 3 }], title: undefined, prepared: { beatSheet: { kind: 'social',
  acts: [{ act: 1, shots: ['s1'] }] } } };

function world() {
  process.env.MARKETING_PAID_JOBS = fs.mkdtempSync(
    path.join(os.tmpdir(), 'shot-jobs-'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-resume-'));
  const state = { fault: null, dead: false, sent: 0 };
  const talk = peopleTalks({ job: 'J-9', dir, ask: async (c) => ({
    text: c.task.startsWith(TALK_FORM.rule) ? ruled('Mend it.', false)
      : c.task.startsWith(TALK_FORM.have) ? had('I have it.')
        : had('Waxy.') }) });
  let words = 0;
  const asked = [];
  const shot = async (a) => {
    asked.push(a);
    const job = claim(process.env.MARKETING_PAID_JOBS,
      jobKey(a.release ?? '', a.prompt));
    try {
      if (job.rec?.unknown) throw new Error(NO_ANSWER);
      if (!job.rec?.job) {
        state.sent += 1;
        if (state.fault === 'silent') {
          job.put({ unknown: true });
          throw new Error(NO_ANSWER);
        }
        job.put({ job: { id: state.sent } });
      }
      const id = job.rec?.job.id ?? state.sent;
      // as the real port: the record is let go once the take is kept
      state.record = path.join(process.env.MARKETING_PAID_JOBS,
        jobKey(a.release ?? '', a.prompt));
      return { costUsd: 0.2, bytes: Buffer.from(`shot ${id}`),
        paidRecords: [state.record] };
    } finally { job.done(); }
  };
  const run = () => makeGenFilm({ w: { film: SHOT }, id: 'p1', dir,
    plate: Buffer.from('p'), d: { ...fakePorts([]), talk, shot,
      direct: async () => ({ scene: `a baker at the oven ${words += 1}` }),
      looksReal: async () => ({ believed: false, change: 'waxy',
        words: 'Waxy.' }) } }).catch((e) => ({ error: e.message }));
  const release = (n) => {
    const [first] = JSON.parse(fs.readFileSync(
      path.join(dir, 'people', 'talks.json')));
    fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
      JSON.stringify(Array.from({ length: n }, () => ({ talk: first.id,
        by: 'A. Person', on: '2026-12-25' }))));
  };
  const held = async () => {
    for (let n = 0; n < 3; n += 1) await run();
    return state.sent;
  };
  return { state, run, release, held, asked };
}

test('a film shot: a release with no answer is used, and a new one buys',
  async () => {
    const w = world();
    const sent = await w.held();
    w.release(1);
    w.state.fault = 'silent';
    await w.run();
    w.state.fault = null;
    for (let n = 0; n < 2; n += 1) await w.run();
    assert.equal(w.state.sent, sent + 1, 'no second submit for it');
    w.release(2);
    for (let n = 0; n < 3; n += 1) await w.run();
    assert.equal(w.state.sent, sent + 2, 'the new release, one submit');
  });

test('a film shot: killed at the first write after the job is let go, it is '
  + 'not sent again', async (t) => {
  const w = world();
  const sent = await w.held();
  w.release(1);
  w.state.fault = 'after';
  const mocks = ['writeFileSync', 'renameSync'].map((name) => {
    const real = fs[name];
    return t.mock.method(fs, name, (...a) => {
      if (w.state.dead) throw new Error('killed');
      return real(...a);
    });
  });
  const rm = fs.rmSync;
  mocks.push(t.mock.method(fs, 'rmSync', (file, ...more) => {
    const out = rm(file, ...more);
    // the record's removal is the job let go: dead from the next write
    w.state.dead ||= w.state.fault === 'after'
      && file === `${w.state.record}.json`;
    return out;
  }));
  await w.run();
  for (const m of mocks) m.mock.restore();
  assert.ok(w.state.dead, 'the job is let go once the take is kept');
  Object.assign(w.state, { fault: null, dead: false });
  for (let n = 0; n < 3; n += 1) await w.run();
  assert.equal(w.state.sent, sent + 1, 'one submit for one release');
});

// a shot's maker is the director: the picture model of a shot is never
// handed a refused take, or a frame of one, as something to go by
test('a released film shot sends the new scene and no refused picture',
  async () => {
    const w = world();
    await w.held();
    const refused = w.asked.map((_, i) => `shot ${i + 1}`);
    w.release(1);
    for (let n = 0; n < 2; n += 1) await w.run();
    const body = w.asked.at(-1);
    assert.ok(body.release, 'the released ask');
    assert.match(body.prompt, /a baker at the oven/);
    const sent = Object.values(body).flat().filter(Buffer.isBuffer)
      .map(String);
    assert.deepEqual(sent, ['p'], 'the plate it opens on, nothing else');
    for (const x of refused) assert.ok(!sent.includes(x));
    assert.deepEqual(Object.keys(body).filter((k) => /refus/i.test(k)), []);
  });
