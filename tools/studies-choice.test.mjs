// The owner's studied sites are used by every seat that shapes the look:
// all of them indexed and openable, and what is taken is true to them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { barData } from './lib/sector-bar.mjs';
import { momentsFor, openFaults, ownStudies, SEATS, studiesFor, studyList,
  TAKEN_DOC,
  takenFaults } from './lib/studies-choice.mjs';
import { noAnswer } from './lib/seat-silence.mjs';

const list = studyList();
const ids = list.map((e) => e.id.slice(6));
const order = { sector: 'property', records: [] };
const named = [...new Set(barData().sectors.flatMap((s) => s.references)
  .flatMap((r) => (r.study ? [path.basename(r.study, '.md')] : [])))];
const figureOf = (id) => /\d+(\.\d+)? s\b/.exec(list
  .find((e) => e.id === `study:${id}`).body)?.[0];
const [a, b] = ids.filter((i) => figureOf(i) && !ownStudies(order).has(i));
const taken = (id, figure = figureOf(id)) => ({ study: id,
  move: 'one slow reveal that the visitor sets going',
  figures: [figure], where: 'the opening' });
const ctxOf = { list, opened: [a, b], own: ownStudies(order) };

test('every one of the 53 is indexed and can be opened by every seat', () => {
  assert.ok(named.length >= 53, `${named.length}`);
  for (const id of named) {
    assert.ok(ids.includes(id), id);
    const body = list.find((e) => e.id === `study:${id}`).body;
    assert.ok(body.length > 500, id);
    const other = named.find((x) => x !== id);
    assert.deepEqual(openFaults({ open: [{ id }, { id: other }] }, list,
      new Set([id])), [], id);
  }
  assert.equal(Object.keys(SEATS).length, 6);
});

test('two true moves stand', () => {
  assert.deepEqual(takenFaults({ taken: [taken(a), taken(b)] }, ctxOf), []);
});

test('planted: a false figure is refused', () => {
  const bad = takenFaults({ taken: [taken(a, '987.6 s'), taken(b)] }, ctxOf);
  assert.match(bad.join(), /987\.6 s" is not in that study/);
});

test('planted: unfiled, one study only, or only its own sector', () => {
  assert.match(takenFaults({ taken: [taken(a), { ...taken(b),
    study: 'nowhere' }] }, ctxOf).join(), /not a filed study/);
  assert.match(takenFaults({ taken: [taken(a)] }, ctxOf).join(),
    /two studies/);
  assert.match(takenFaults({ taken: [taken(a), taken(b)] },
    { ...ctxOf, own: new Set([a, b]) }).join(), /outside the order/);
});

const run = (t, takes) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studies-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const studiesAsk = async (q) => ({ costUsd: 0.1, text: JSON.stringify(
    q.task.includes('From the index')
      ? { open: [{ id: a, why: 'x' }, { id: b, why: 'y' }] }
      : { taken: takes }) });
  return { dir, ctx: { order, file, jobNumber: 'J-1' },
    deps: { live: true, studiesAsk, jobsRoot: dir } };
};

test('what was taken is kept with the order and reaches the seat',
  async (t) => {
    const { dir, ctx, deps } = run(t, [taken(a), taken(b)]);
    const got = await studiesFor(ctx, deps, 'design');
    assert.ok(got.note.includes(a), JSON.stringify(got));
    const kept = JSON.parse(fs.readFileSync(path.join(dir, TAKEN_DOC)));
    assert.equal(kept.design.taken.length, 2);
  });

test('planted: a seat with no true entry goes back', async (t) => {
  const { ctx, deps } = run(t, [taken(a, '987.6 s')]);
  const got = await studiesFor(ctx, deps, 'build');
  assert.match(got.refusal.message, /not in that study/);
});

const WORDS = 'The lid unfolds toward you.';
const amended = { amendments: [{ changes: [{ kind: 'opening',
  name: 'press', to: WORDS }] }] };
const answers = (nothing) => Object.fromEntries(['arrival', 'pointer',
  'hover-focus', 'press'].map((m) => [m, nothing === m
  ? { nothing: true, reason: 'the page stands still here' }
  : { does: 'our own movement of the lid', phone: 'on a tap of the lid',
    reduced: 'the lid stands open', study: a, figure: figureOf(a) }]));

test('the owner\'s words for a moment are what moves there, and the rest '
  + 'is marked ours', async (t) => {
  const { ctx, deps } = run(t, [taken(a), taken(b)]);
  await studiesFor(ctx, deps, 'build');
  const tasks = [];
  const replies = [answers('press'), answers()];
  const got = await momentsFor({ ...ctx, order: { ...ctx.order,
    ...amended } }, { ...deps, studiesAsk: async (q) => {
    tasks.push(q.task);
    return { costUsd: 0, text: JSON.stringify({ moments: replies.shift() }) };
  } }, 'build');
  assert.equal(got.moments.press.does, WORDS);
  assert.match(got.moments.press.by, /ours/);
  assert.equal(got.moments.arrival.by, undefined);
  assert.ok(tasks[0].includes(WORDS));
  assert.match(tasks[1], /the owner says the "on press" moment moves/);
});

test('a silent seat is thrown on by both studies steps', async (t) => {
  const { ctx, deps } = run(t, [taken(a), taken(b)]);
  const err = noAnswer('the seat gave no answer');
  const silent = { ...deps, studiesAsk: async () => { throw err; } };
  await assert.rejects(studiesFor(ctx, silent, 'design'), (e) => e === err);
  await studiesFor(ctx, deps, 'build');
  await assert.rejects(momentsFor(ctx, silent, 'build'), (e) => e === err);
});
