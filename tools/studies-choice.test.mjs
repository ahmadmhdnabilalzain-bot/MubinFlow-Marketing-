// The four moments are written from the cases the seat opened (LEDGER
// 5cn): a case not opened or a figure the case does not hold goes back,
// and the owner's own words stay what moves.
import './lib/gate-testkit.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { momentsFor, TAKEN_DOC } from './lib/studies-choice.mjs';
import { caseSites, caseText, useCleanSeams } from './lib/clean-door.mjs';
import { choiceFaults } from './lib/clean-cases.mjs';

useCleanSeams({});
const figureOf = (site) => /\d+(\.\d+)? s\b/.exec(caseText(site))?.[0];
const [a, b] = caseSites().filter((s) => figureOf(s));
const order = { sector: 'property', records: [] };
const WORDS = 'the car is turned by the hand of the visitor';
const amended = { amendments: [{ changes: [{ kind: 'opening',
  name: 'press', to: WORDS }] }] };
const answers = (site = a, figure = figureOf(site)) => Object.fromEntries(
  ['arrival', 'pointer', 'hover-focus', 'press'].map((m) => [m, {
    does: 'the lid of the case opens', phone: 'opens on a tap',
    reduced: 'the lid stands open', study: site, figure }]));

test('every case can be opened by every seat', () => {
  const sites = caseSites();
  assert.ok(sites.length >= 50, `${sites.length}`);
  for (const site of sites) {
    assert.ok(caseText(site).length > 500, site);
    const rest = sites.filter((s) => s !== site).slice(0, 2);
    assert.deepEqual(choiceFaults({ otherTrade: site, cases: [site, ...rest]
      .map((s) => ({ site: s, why: 'fits this work' })) }, sites), [], site);
  }
});

const run = (t, replies, opened = [a]) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'moments-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const tasks = [];
  const studiesAsk = async (q) => { tasks.push(q.task);
    return { costUsd: 0.1, opened,
      text: JSON.stringify({ moments: replies.shift() }) }; };
  return { dir, tasks, ctx: { order, file, jobNumber: 'J-1' },
    deps: { live: true, studiesAsk, jobsRoot: dir } };
};

test('what was written is kept with the order and reaches the seat',
  async (t) => {
    const { dir, ctx, deps } = run(t, [answers()]);
    const got = await momentsFor(ctx, deps, 'design');
    assert.ok(got.note.includes(a), JSON.stringify(got));
    const kept = JSON.parse(fs.readFileSync(path.join(dir, TAKEN_DOC)));
    assert.equal(kept.moments.press.study, a);
  });

test('planted: a false figure or a case not opened goes back',
  async (t) => {
    const bad = run(t, [answers(a, '987.6 s'), answers(a, '987.6 s')]);
    const one = await momentsFor(bad.ctx, bad.deps, 'design');
    assert.match(one.refusal.message, /987\.6/);
    const other = run(t, [answers(b), answers(b)]);
    const two = await momentsFor(other.ctx, other.deps, 'design');
    assert.ok(two.refusal, JSON.stringify(two));
  });

test('the owner\'s words for a moment are what moves there, and the rest '
  + 'is marked ours', async (t) => {
  const still = { ...answers(), press: { nothing: true,
    reason: 'nothing is pressed on this page' } };
  const { ctx, deps, tasks } = run(t, [still, answers()]);
  const got = await momentsFor({ ...ctx, order: { ...order, ...amended } },
    deps, 'build');
  assert.equal(got.moments.press.does, WORDS);
  assert.match(got.moments.press.by, /ours/);
  assert.equal(got.moments.arrival.by, undefined);
  assert.ok(tasks[0].includes(WORDS));
  assert.match(tasks[1], /the owner says the "on press" moment moves/);
});
