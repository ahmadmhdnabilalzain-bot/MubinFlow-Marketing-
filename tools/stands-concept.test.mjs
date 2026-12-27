// The concept review talk over a "stands" one seat was silent on: a
// person's answer lets the run reach its maker, who works once more.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { had, lifting } from './lib/had-testkit.mjs';
import { hearConcept, heldBefore } from './lib/concept-talk.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { talksAt } from './lib/talks.mjs';

const at = (version, headline) => ({ record: { envelope: { version },
  body: { landingConcepts: [{ headline }] } } });
const review = { kind: 'review', directorOk: false,
  whole: ['The hero is flat.'] };

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'con-st-'));
  const orderFile = path.join(dir, 'order.json');
  fs.writeFileSync(orderFile, '{"jobNumber":"INT-c"}');
  const abs = path.join(dir, 'r.md');
  fs.writeFileSync(abs, 'The hero is flat.\n');
  const seats = { back: false, asked: [] };
  const ask = async ({ task, system }) => {
    const mark = lifting(task, 'mood');
    if (mark) {
      return { text: task.startsWith('Below is a review you wrote')
        || seats.back ? mark : '' };
    }
    seats.asked.push(task.slice(0, 20));
    if (/"stands"/.test(task)) {
      return { text: '{"stands":true,"words":"It stands."}' };
    }
    if (/"confirmed"/.test(task)) return { text: had('I have it.') };
    return { text: seats.back ? '{"settled":true,"words":"Good."}'
      : '{"settled":false,"words":"Still flat."}' };
  };
  let made = 0;
  let version = 0;
  const c = () => ({ order: { jobNumber: 'INT-c' }, orderFile, dir,
    talks: talksAt(path.join(dir, 'concept-talks.json')),
    reviews: [{ abs }], doc: at(version += 1, `Hero ${made}`) });
  const deps = { jobsRoot: dir, ask };
  const base = { job: 'INT-c' };
  const run = async () => {
    const now = c();
    const early = await heldBefore(now, base, deps, true);
    if (early) return early;
    await hearConcept(now, review, base, { ...deps,
      remake: async () => {
        made += 1;
        now.doc = at(version += 1, `Hero new ${made}`);
      } });
    return heldBefore(now, base, deps);
  };
  /** A whole run whose judge approves; `maker` says how the make goes.
   * The words held on, or undefined where the run passed. */
  const approving = async (maker) => {
    const now = c();
    const early = await heldBefore(now, base, deps, true);
    if (early) return early;
    await hearConcept(now, { approved: true }, base, { ...deps,
      remake: async () => {
        if (maker === 'throws') throw new Error('the maker broke');
        if (maker === 'is silent') {
          throw Object.assign(new Error('no answer'), { noAnswer: true });
        }
        if (maker === 'fails') return;
        made += 1;
        now.doc = at(version += 1, `Hero new ${made}`);
      } });
    return heldBefore(now, base, deps);
  };
  const look = () => heldBefore(c(), base, deps, true);
  const after = () => heldBefore(c(), base, deps);
  return { run, look, after, approving, seats, made: () => made,
    rows: () => openRows(orderFile, 'INT-c') , orderFile };
}

test('a held "stands", a person answers, the maker works once', async () => {
  const w = world();
  let why;
  for (let n = 0; n < 5 && !why; n += 1) why = await w.run();
  assert.match(why, /not lifted/);
  assert.equal(w.rows().length, 1, JSON.stringify(w.rows()));
  w.seats.back = true;
  const made = w.made();
  const [row] = w.rows();
  await releaseRow(w.orderFile, 'INT-c', { matter: row.matter,
    words: 'Lift the hero.', by: 'account-manager' });
  const after = await w.run();
  assert.equal(after, undefined, after);
  assert.equal(w.made(), made + 1);
  assert.equal(w.rows().length, 0, JSON.stringify(w.rows()));
});

test('a second talk still held keeps its look and its row', async () => {
  const w = world();
  let why;
  for (let n = 0; n < 5 && !why; n += 1) why = await w.run();
  const file = path.join(path.dirname(w.orderFile), 'concept-talks.json');
  const talks = JSON.parse(fs.readFileSync(file, 'utf8'));
  const list = talks.talks ?? talks;
  list.push({ ...structuredClone(list[0]), id: 'INT-c/concept-distinct' });
  fs.writeFileSync(file, JSON.stringify(talks));
  const [row] = w.rows();
  await releaseRow(w.orderFile, 'INT-c', { matter: row.matter,
    words: 'Lift the hero.', by: 'account-manager' });
  // only the released one: the other was copied after its row's filing
  const now = JSON.parse(fs.readFileSync(file, 'utf8'));
  const other = (now.talks ?? now).find((t) => t.id.endsWith('distinct'));
  assert.notEqual(other.back, true);
  const said = await w.look();
  assert.match(said ?? '', /concept-distinct/);
  assert.ok(w.rows().some((r) => r.matter === 'INT-c/concept-distinct'),
    JSON.stringify(w.rows()));
});

test('a later talk of the released matter keeps its look', async () => {
  const w = world();
  let why;
  for (let n = 0; n < 5 && !why; n += 1) why = await w.run();
  const file = path.join(path.dirname(w.orderFile), 'concept-talks.json');
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const [first] = read();
  const [row] = w.rows();
  await releaseRow(w.orderFile, 'INT-c', { matter: row.matter,
    words: 'Lift the hero.', by: 'account-manager' });
  const second = { ...structuredClone(first),
    id: 'INT-c/concept-review#2' };
  fs.writeFileSync(file, JSON.stringify([...read(), second]));
  assert.match((await w.look()) ?? '', /concept-review#2/);
  assert.ok(w.rows().some((r) => r.matter === second.id),
    JSON.stringify(w.rows()));
});

test('a released talk whose round did not run holds after it', async () => {
  const w = world();
  let why;
  for (let n = 0; n < 5 && !why; n += 1) why = await w.run();
  const [row] = w.rows();
  await releaseRow(w.orderFile, 'INT-c', { matter: row.matter,
    words: 'Lift the hero.', by: 'account-manager' });
  // the run's judgement does not read this matter: no round, no maker
  assert.match((await w.after()) ?? '', /not acted on/);
  assert.equal(w.rows().length, 1, JSON.stringify(w.rows()));
});

async function releasedWorld() {
  const w = world();
  let why;
  for (let n = 0; n < 5 && !why; n += 1) why = await w.run();
  const [row] = w.rows();
  await releaseRow(w.orderFile, 'INT-c', { matter: row.matter,
    words: 'Lift the hero.', by: 'account-manager' });
  return w;
}

for (const maker of ['fails', 'throws', 'is silent']) {
  test(`a released maker that ${maker} never lets the run pass`,
    async () => {
      const w = await releasedWorld();
      const before = w.made();
      const runs = [await w.approving(maker).catch((e) => e.message),
        await w.approving(maker === 'is silent' ? maker : 'fails')
          .catch((e) => e.message)];
      assert.equal(w.made(), before);
      for (const said of runs) assert.ok(said, 'the run passed');
      assert.ok(w.rows().length > 0);
    });
}

test('cut at every write after the release, no run passes unreworked',
  async () => {
    let cut = true;
    for (let n = 1; cut && n < 60; n += 1) {
      const w = await releasedWorld();
      const before = w.made();
      cut = await cutAt(n, () => w.approving());
      for (let k = 0; k < 2; k += 1) {
        const said = await w.approving('fails').catch((e) => e.message);
        assert.ok(said || w.made() > before, `cut ${n}: passed unreworked`);
      }
    }
    assert.equal(cut, false, 'every write was cut');
  });

/** `fn` run by a process that dies at its write number `n`. */
async function cutAt(n, fn) {
  const real = { writeFileSync: fs.writeFileSync,
    renameSync: fs.renameSync };
  let at = 0;
  for (const [name, call] of Object.entries(real)) {
    fs[name] = (...args) => {
      at += 1;
      if (at >= n) throw new Error('cut');
      return call(...args);
    };
  }
  try { await fn(); } catch { /* the run died */ } finally {
    Object.assign(fs, real);
  }
  return at >= n;
}
