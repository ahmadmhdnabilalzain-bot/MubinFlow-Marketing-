// The same command run again on a ruled talk that a side never confirmed:
// only that confirmation is asked again, and nothing is made or bought.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job }
  from './lib/gen-loop-testkit.mjs';
import { pictureJob } from './lib/judge-probe-job.mjs';
import { runWire } from './lib/concept-wire.mjs';
import { EDIT_SYSTEM } from './lib/edit-pass.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { run as barRun } from './talk-probes/concept-bar.mjs';

const dir = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));
/** A reply that says a ruling is had. */
const confirms = (text) => /^\{"confirmed":/.test(String(text));
const silent = JSON.stringify({ confirmed: false, words: 'Say it again.' });
const no = () => JSON.stringify({ settled: false, words: 'Not mended.' });

/** `model` with the confirmation of a ruling withheld; the steps asked. */
function withheld(model, steps) {
  return async (call) => {
    steps.push(call.step);
    const got = await model(call);
    return confirms(got.text) ? { ...got, text: silent } : got;
  };
}

const MAKES = ['draft', 'adjust', 'review'];

async function twice(run) {
  const first = [];
  const second = [];
  await assert.rejects(run(first));
  await assert.rejects(run(second));
  return { first, second };
}

test('the review loop: the second run makes nothing', async () => {
  const at = dir('second-loop-');
  const { second } = await twice((steps) => generate(job(), {
    config: config(false), folder: { dir: at },
    model: withheld(fakeModel({ confirm: no,
      rule: () => ruled('as ruled', true) }), steps),
    render: fakeRender() }));
  assert.deepEqual(second.filter((s) => MAKES.includes(s)), []);
});

test('the make talk: the second run makes and buys nothing', async () => {
  const at = dir('second-made-');
  const judged = (c) => c.task.includes('--- the made thing ---');
  const review = (c) => JSON.stringify({ adjustments: judged(c)
    ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
  const adjust = () => JSON.stringify({ text: 'draft v2', outcomes: [
    { index: 0, status: 'applied', reason: 'straightened' }] });
  const bought = [];
  const { first, second } = await twice((steps) => generate(pictureJob(), {
    config: config(false), folder: { dir: at },
    model: withheld(fakeModel({ review, confirm: no, adjust,
      rule: () => ruled('as ruled', true) }), steps),
    render: async () => {
      bought.push(steps);
      return { content: 'made', model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
    } }));
  assert.ok(first.includes('draft'));
  assert.deepEqual(second.filter((s) => MAKES.includes(s)), []);
  assert.equal(bought.filter((by) => by === second).length, 0);
});

const five = (lead, mark = {}) => [1, 2, 3, 4, 5].map((n) => ({
  headline: `H${n}`, lead: `${lead} ${n}`, ...mark }));

/** The wire on one talk file, the director never taking the edit. */
function wire(held, root) {
  let edits = 0;
  return async (made) => {
    const ask = async ({ system, task, model }) => {
      let text = had('I have it.');
      if (system === EDIT_SYSTEM) {
        made.push('edit');
        edits += 1;
        text = JSON.stringify({ concepts: five(`Fresh each day, ${edits}`,
          { narrow: true, narrowWhy: 'a list' }) });
      } else if (task.startsWith('Confirm or not.')) {
        text = JSON.stringify({ settled: false, words: 'give my lead back' });
      } else if (task.startsWith('Rule on this talk')) {
        text = ruled('the director\'s five stand.', false);
      } else if (task.includes('THE COUNCIL')) {
        made.push('create');
        text = JSON.stringify({ concepts: five('Baked before the city') });
      }
      if (confirms(text)) text = silent;
      return { text, model, costUsd: 0,
        units: { tokensIn: 0, tokensOut: 0 } };
    };
    const ctx = { job: 'INT-second', ownerJudged: true, vision: 'bread',
      leaders: '', study: '', brief: 'a bakery', council: '[]', rules: [],
      facts: {} };
    const got = await runWire({ ask, jobsRoot: root }, ctx,
      { directorLed: false, barRetries: 0 }, held);
    assert.fail(`the wire went on: ${JSON.stringify(got).slice(0, 80)}`);
  };
}

test('the concept edit: the second run asks for no five', async () => {
  const held = { talks: [] };
  const { first, second } = await twice(wire(held, dir('second-wire-')));
  assert.ok(first.includes('create'));
  assert.deepEqual(second, []);
  assert.equal(held.talks.length, 1);
});

test('the concept bar: the second run asks for no five', async () => {
  const held = { talks: [] };
  const root = dir('second-bar-');
  const { first, second } = await twice((made) => barRun({ lifts: false,
    held, root, over: ({ system, task }) => {
      if (system === EDIT_SYSTEM) made.push('edit');
      else if (task.includes('THE COUNCIL')) made.push('create');
      else if (task.startsWith('The manager ruled that')) made.push('narrow');
      return task.includes('--- the ruling ---')
        ? silent : null;
    } }).then((got) => assert.fail(`went on: ${got.ok}`)));
  assert.ok(first.includes('create'));
  assert.deepEqual(second, []);
});
