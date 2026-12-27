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
  const look = () => heldBefore(c(), base, deps, true);
  const after = () => heldBefore(c(), base, deps);
  return { run, look, after, seats, made: () => made,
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
