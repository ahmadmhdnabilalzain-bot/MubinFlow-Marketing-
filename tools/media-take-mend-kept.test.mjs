// A take made on a ruling stays made: a run that dies before the one who
// asked reads it reads it next time, and asks for no other take and buys
// no second judgement. A silent reader costs no take (media-take).
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { main } from './media-review.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { releaseFile } from './lib/talk-release.mjs';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');

/** One piece taken to a ruling against it. `state.said()` answers each
 * reading of a take made on that ruling. */
async function road(t) {
  t.mock.timers.enable({ apis: ['Date'], now: T0 });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'take-mend-'));
  const copy = `${dir}-dead`;
  t.after(() => [dir, copy].forEach((d) =>
    fs.rmSync(d, { recursive: true, force: true })));
  process.env.MF_JOBS_ROOT = dir;
  process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
  const at = (name, text) => {
    const file = path.join(dir, name);
    if (text !== undefined) fs.writeFileSync(file, text);
    return file;
  };
  const state = { said: () => 'yes', reviews: 0, read: [], clock: 0 };
  const ask = async (q) => {
    const say = (text) => ({ text, costUsd: 0, model: 'claude-opus-5-6',
      units: { tokensIn: 1, tokensOut: 1 } });
    if (q.task.includes('--- the new take')) {
      const got = state.said();
      state.read.push(got);
      if (got === 'killed') {
        fs.cpSync(dir, copy, { recursive: true });
        throw new Error('the run was killed');
      }
      if (got === 'mute') throw noAnswer('no answer');
      return say(JSON.stringify({ settled: got === 'yes',
        words: got === 'yes' ? 'It moves.' : 'Still drags.' }));
    }
    if (q.task.includes('Judge the pictures.')) {
      state.reviews += 1;
      return say('The cut drags.\nVerdict: returned');
    }
    if (q.task.includes('"stands"')) return say(ruled('Recut it.', false));
    if (q.task.includes('this ruling')) return say(had('I have it.'));
    return say('{"settled":false,"words":"Still drags."}');
  };
  const argv = ['--role', 'creative-director', '--maker', 'film-editor',
    '--task', at('task.md', 'Judge the pictures.'), '--out',
    at('review.md'), '--job', 'J1', '--order',
    at('order.json', '{"jobNumber":"J1"}'), '--step', 'pictures',
    '--piece', 'p1', '--media', at('a.png', 'take 0')];
  const talk = () => JSON.parse(fs.readFileSync(at('J1-pictures.talks.json'),
    'utf8')).at(-1);
  const run = async () => {
    t.mock.timers.setTime(T0 + (state.clock += 5 * 3600_000));
    await main(argv, { ask }).catch((e) => {
      if (!/killed|no answer|held/i.test(e.message)) throw e;
    });
    process.exitCode = 0;
    if (fs.existsSync(copy)) {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.renameSync(copy, dir);
    }
  };
  const take = (n) => at('a.png', `take ${n}`);
  let n = 0;
  await run();
  while (n < 6 && talk().state !== 'confirmed') {
    take(n += 1);
    await run();
  }
  assert.equal(talk().stands, false);
  assert.ok(!talk().acted);
  take('ruled');
  const release = () => releaseFile(at('J1-pictures.talks.json'),
    'One more take.', 'account-manager', talk().id);
  const row = () => JSON.parse(fs.readFileSync(at('order.json'), 'utf8'))
    .approvals.find((r) => r.matter === talk().id);
  return { state, run, take, talk, release, row, dir, copy };
}

test('killed before the read: the take is read, nothing bought again',
  async (t) => {
    const w = await road(t);
    const said = ['killed'];
    w.state.said = () => said.shift() ?? 'yes';
    const had = w.state.reviews;
    await w.run();
    await w.run();
    assert.deepEqual(w.state.read, ['killed', 'yes']);
    assert.equal(w.state.reviews, had + 1, 'one judgement of the take');
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
  });

/** Kills the run after its first change on disk once the checker has
 * answered: what is there then is all the next run finds. */
function killNext(t, w) {
  const { writeFileSync, renameSync } = fs;
  const die = (hit) => {
    if (!w.armed || !hit) return;
    w.armed = false;
    w.killed = true;
    fs.cpSync(w.dir, w.copy, { recursive: true });
    // a dead run's locks are stale; this process is still alive
    fs.readdirSync(w.copy, { recursive: true }).map(String)
      .filter((f) => f.endsWith('.lock'))
      .forEach((f) => fs.rmSync(path.join(w.copy, f), { recursive: true }));
    throw new Error('the run was killed');
  };
  t.mock.method(fs, 'writeFileSync', (file, ...rest) => {
    writeFileSync(file, ...rest);
    die(/\.ruled-take|\.met-/.test(String(file)));
  });
  t.mock.method(fs, 'renameSync', (from, to) => {
    renameSync(from, to);
    die(String(to).endsWith('talks.json'));
  });
}

test('killed at the first change after the no: the no is not lost',
  async (t) => {
    const w = await road(t);
    w.state.said = () => {
      w.armed = !w.killed;
      return 'no';
    };
    const had = w.state.reviews;
    killNext(t, w);
    for (let i = 0; i < 4; i += 1) await w.run();
    assert.ok(w.killed);
    assert.equal(w.state.reviews, had + 1, 'one judgement of the take');
    assert.ok(w.talk().turns.some((x) => x.text
      === 'No further take is bought: two are made.'),
    JSON.stringify(w.talk().turns.slice(-5).map((x) => x.text)));
    const reads = w.state.read.length;
    w.state.said = () => 'yes';
    w.release();
    await w.run();
    assert.equal(w.state.read.length, reads, 'the old take is not re-read');
    w.take('after the release');
    await w.run();
    await w.run();
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns.slice(-5)));
  });

test('killed at the first change after the yes: the talk still closes',
  async (t) => {
    const w = await road(t);
    w.state.said = () => {
      w.armed = !w.killed;
      return 'yes';
    };
    const had = w.state.reviews;
    killNext(t, w);
    for (let i = 0; i < 3; i += 1) await w.run();
    assert.ok(w.killed);
    assert.equal(w.state.reviews, had + 1, 'one judgement of the take');
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns.slice(-5)));
  });

test('silent, then yes: the same take closes the talk', async (t) => {
  const w = await road(t);
  const said = ['mute'];
  w.state.said = () => said.shift() ?? 'yes';
  const had = w.state.reviews;
  await w.run();
  assert.ok(!w.talk().acted);
  await w.run();
  assert.deepEqual(w.state.read, ['mute', 'yes']);
  assert.equal(w.state.reviews, had + 1);
  assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
});

test('silent, then no: held with a row; released, a new take closes it',
  async (t) => {
    const w = await road(t);
    const said = ['mute', 'no'];
    w.state.said = () => said.shift() ?? 'yes';
    await w.run();
    await w.run();
    assert.deepEqual(w.state.read, ['mute', 'no']);
    assert.ok(!w.talk().acted);
    await w.run();
    assert.deepEqual(w.state.read, ['mute', 'no'], 'a read take is done');
    w.release();
    w.take('after the release');
    await w.run();
    await w.run();
    assert.equal(w.state.read.at(-1), 'yes');
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
  });

test('after the no, the row alone gets the new file read', async (t) => {
  const w = await road(t);
  const said = ['no'];
  w.state.said = () => said.shift() ?? 'yes';
  await w.run();
  const { why } = w.row();
  const cmd = (name) => new RegExp(`${name} with: (cd .*?) #`).exec(why)?.[1];
  const [release, handIn] = [cmd('Release it'), cmd('hand it in')];
  assert.ok(release && handIn, why);
  assert.ok(why.indexOf(release) < why.indexOf(handIn), why);
  // step one, exactly as printed; step two is this review, run again
  execSync(release, { stdio: 'pipe' });
  w.take('after the release');
  await w.run();
  assert.equal(w.state.read.at(-1), 'yes', why);
  assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
});

test('a checker silent four times: the manager reads in its place',
  async (t) => {
    const w = await road(t);
    w.state.said = () => 'mute';
    for (let i = 0; i < 8 && !w.talk().acted; i += 1) await w.run();
    assert.deepEqual(w.state.read, ['mute', 'mute', 'mute', 'mute']);
    assert.ok(w.talk().turns.some((x) => x.takes),
      JSON.stringify(w.talk().turns.slice(-6)));
  });
