// A release buys one take, whatever dies on the way. A make that never got
// its file is taken up again in the same slot (the provider layer sends it
// only if it was never taken); one whose answer never came uses that
// release, and only a new one buys again. Real people door.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { claim, jobKey } from './lib/paid-jobs.mjs';
import { falDoor } from './lib/people-door.mjs';
import { openGate } from './lib/pre-make.mjs';
import { characterOf } from './lib/social-people.mjs';

const who = { ...characterOf({ business: 'Kestrel Bakery', order: 'o1' })
  .character, sex: 'woman', age: 38, dress: 'headscarf' };
const NO_ANSWER = 'the submit went out and no answer came';

function world() {
  process.env.MARKETING_PAID_JOBS = fs.mkdtempSync(
    path.join(os.tmpdir(), 'jobs-'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-'));
  const writer = fakeModel({});
  const state = { believed: true, fault: null, made: 0, sent: 0 };
  const ask = async (c) => {
    if (c.task.startsWith(TALK_FORM.rule)) {
      return { text: ruled('Mend it.', false) };
    }
    if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (c.task.startsWith('This picture was asked with nobody')) {
      return { text: JSON.stringify({ settled: false, taste: true,
        words: 'Flat light.' }) };
    }
    if (c.step === 'talk') return { text: had('Flat light.') };
    return writer({ ...c, segments: [...String(c.carried).matchAll(
      /## segment (\S+)/g)].map((m) => ({ id: m[1] })) });
  };
  const door = falDoor({ job: 'INT-resume', dir, check: {},
    model: 'nano_banana_3', config: config(false), premake: openGate(),
    small: async () => ({ text: '{"people":true,"under21":false}' }),
    media: { makeUpload: (_k, label) => ({ label }),
      planFalEndpoint: (_e, body) => ({ prompt: body.prompt }) },
    judge: async () => ({ believed: state.believed, tells: [],
      change: 'flat' }),
    look: async () => ({ ok: true, youngest: 'nobody' }), ask,
    run: async (ctx, op) => {
      const job = claim(ctx.jobs, jobKey(ctx.work ?? '', op.prompt));
      try {
        if (job.rec?.unknown) return { ok: false, message: NO_ANSWER };
        if (!job.rec?.job) {
          state.sent += 1;
          if (state.fault === 'dies') throw new Error('the call died');
          if (state.fault === 'marked') {
            job.put({ unknown: true });
            throw new Error('the run died');
          }
          if (state.fault === 'silent') {
            job.put({ unknown: true });
            return { ok: false, message: NO_ANSWER };
          }
          job.put({ job: { id: state.made += 1 } });
        }
        const id = job.rec?.job.id ?? state.made;
        return { ok: true, cost: 1, files: [Buffer.from(`picture ${id}`)],
          stored: () => {
            job.drop();
            state.dead = state.fault === 'after';
          } };
      } finally { job.done(); }
    } });
  const release = (n) => {
    const talk = JSON.parse(fs.readFileSync(
      path.join(dir, 'people', 'talks.json')))[0].id;
    fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
      JSON.stringify(Array.from({ length: n }, () => ({ talk,
        by: 'A. Person', on: '2026-12-25' }))));
  };
  return { dir, door, state, release };
}

async function held(w, more) {
  const person = await w.door.person(who, 'a woman at a desk');
  w.state.believed = false;
  const make = () => w.door.make({ prompt: 'a desk', ratio: '4:5',
    character: person.id, piece: 'p1 cover', ...more }).catch((e) => e);
  await make();
  return make;
}

const KINDS = [['shot', {}], ['place', { people: false }]];
for (const [kind, more] of KINDS) {
  test(`a ${kind}: a release whose render dies is taken up, not lost`,
    async () => {
      const w = world();
      const make = await held(w, more);
      const { made } = w.state;
      w.release(1);
      w.state.fault = 'dies';
      await make();
      w.state.fault = null;
      for (let n = 0; n < 3; n += 1) await make();
      assert.equal(w.state.made, made + 1, 'one release, one picture');
    });

  test(`a ${kind}: a release with no answer is used, and a new one buys`,
    async () => {
      const w = world();
      const make = await held(w, more);
      const { sent } = w.state;
      w.release(1);
      w.state.fault = 'silent';
      await make();
      w.state.fault = null;
      for (let n = 0; n < 2; n += 1) await make();
      assert.equal(w.state.sent, sent + 1, 'no second submit for it');
      w.release(2);
      for (let n = 0; n < 2; n += 1) await make();
      assert.equal(w.state.sent, sent + 2, 'the new release, one submit');
    });
}

test('a casting view: a release whose render dies is taken up', async () => {
  const w = world();
  w.state.believed = false;
  const cast = () => w.door.person(who, 'a woman at a desk').catch((e) => e);
  await cast();
  const { made } = w.state;
  w.release(1);
  w.state.fault = 'dies';
  await cast();
  w.state.fault = null;
  for (let n = 0; n < 3; n += 1) await cast();
  assert.equal(w.state.made, made + 1);
});

for (const [kind, more] of KINDS) {
  test(`a ${kind}: killed at the first write after the job is let go, it is `
    + 'not sent again', async (t) => {
    const w = world();
    const make = await held(w, more);
    const { sent, made } = w.state;
    w.release(1);
    w.state.fault = 'after';
    const mocks = ['writeFileSync', 'renameSync'].map((name) => {
      const real = fs[name];
      return t.mock.method(fs, name, (...a) => {
        if (w.state.dead) throw new Error('killed');
        return real(...a);
      });
    });
    await make();
    for (const m of mocks) m.mock.restore();
    Object.assign(w.state, { fault: null, dead: false });
    for (let n = 0; n < 3; n += 1) await make();
    assert.equal(w.state.sent, sent + 1, 'one submit for one release');
    assert.equal(w.state.made, made + 1);
  });
}

for (const [kind, more] of KINDS) {
  test(`a ${kind}: a death between the mark and the job number leaves one `
    + 'row that says what is true now', async () => {
    const w = world();
    const make = await held(w, more);
    const rows = () => openRows(path.join(w.dir, 'order.json'));
    const [before] = rows();
    w.release(1);
    w.state.fault = 'marked';
    await make();
    w.state.fault = null;
    for (let n = 0; n < 2; n += 1) await make();
    const now = rows();
    assert.equal(now.length, 1, 'the row stays one');
    assert.match(now[0].why, /released, tried, nothing came back/);
    // the row names only a way that works: a new release buys (above)
    assert.match(now[0].why, /release once more/);
    assert.doesNotMatch(now[0].why, /let it go/);
    assert.notEqual(now[0].at, before.at, 'changed words are news');
  });
}
