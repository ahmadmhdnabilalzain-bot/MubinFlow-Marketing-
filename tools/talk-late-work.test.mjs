// The same command run again on a ruled talk that a side never confirmed:
// only that confirmation is asked again, and nothing is made or bought.
import 'tsx';
import { mock, test } from 'node:test';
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
import { had, ruled, lifting, jobTalks } from './lib/had-testkit.mjs';
import { run as barRun } from './lib/talk-bar-testkit.mjs';

const dir = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));
const rowsIn = (file) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);
/** A reply that says a ruling is had. */
const confirms = (text) => /^\{"confirmed":/.test(String(text));
const silent = JSON.stringify({ confirmed: false, words: 'Say it again.' });
const no = () => JSON.stringify({ settled: false, words: 'Not mended.' });

/** `model` with the confirmation of a ruling withheld; the steps asked. */
function withheld(model, steps) {
  return async (call) => {
    steps.push(call.step);
    const got = await model(call);
    // only the ruling's confirmation: a round's answer is the maker's words
    return confirms(got.text) && String(call.task).includes('--- the ruling')
      ? { ...got, text: silent } : got;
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

/** The wire on one talk file, the director never taking the edit;
 * `yes`: every ruling is confirmed. */
function wire(held, root, yes = false, stands = false) {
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
        // after the yes, the director reads the ruled work as done
        text = JSON.stringify({ settled: yes,
          words: yes ? 'taken' : 'give my lead back' });
      } else if (task.startsWith('Rule on this talk')) {
        text = ruled('as ruled.', stands);
      } else if (task.includes('THE COUNCIL')) {
        made.push('create');
        text = JSON.stringify({ concepts: five('Baked before the city') });
      }
      text = lifting(task) ?? text;
      if (!yes && confirms(text)) text = silent;
      return { text, model, costUsd: 0,
        units: { tokensIn: 0, tokensOut: 0 } };
    };
    const ctx = { job: 'INT-second', ownerJudged: true, vision: 'bread',
      leaders: '', study: '', brief: 'a bakery', council: '[]', rules: [],
      facts: {} };
    const got = await runWire({ ask, jobsRoot: root }, ctx,
      { directorLed: false, barRetries: 0 }, held);
    if (!yes) assert.fail('the wire went on');
    return got;
  };
}

test('the concept edit: the second run asks for no five', async () => {
  const held = { talks: jobTalks() };
  const { first, second } = await twice(wire(held, dir('second-wire-')));
  assert.ok(first.includes('create'));
  assert.deepEqual(second, []);
  assert.equal(held.talks.length, 1);
});

test('the concept bar: the second run asks for no five', async () => {
  const held = { talks: jobTalks() };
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

/** The same command again, the yes given this time. */
async function late(run, rows) {
  await assert.rejects(run([], false), /is held/);
  // the first held run files the talk's one row
  assert.equal(rows().length, 1, 'held rows after the first run');
  // before the come-back time nothing is asked: it is still held
  const soon = [];
  await assert.rejects(run(soon, true), /is held/);
  assert.deepEqual(soon, [], 'asked before its time');
  mock.timers.enable({ apis: ['Date'], now: Date.now() + 11 * 60_000 });
  const second = [];
  try {
    const got = await run(second, true);
    assert.equal(rows().length, 0, 'held rows after the yes');
    return { second, got };
  } finally {
    mock.timers.reset();
  }
}

test('a late yes on the make talk: the same thing goes on', async () => {
  const at = dir('late-made-');
  const bought = [];
  const judged = (c) => c.task.includes('--- the made thing ---');
  const review = (c) => JSON.stringify({ adjustments: judged(c)
    ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
  checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });
  const adjust = () => JSON.stringify({ text: 'draft v2', outcomes: [
    { index: 0, status: 'applied', reason: 'straightened' }] });
  const { second, got } = await late((steps, yes) => {
    const model = fakeModel({ review, confirm: no, adjust,
      rule: () => ruled('as ruled', true) });
    return generate(pictureJob(), { config: config(false),
      folder: { dir: at },
      model: yes ? async (c) => { steps.push(c.step); return model(c); }
        : withheld(model, steps),
      render: async () => {
        bought.push(yes);
        return { content: `made ${bought.length}`, model: 'm',
          files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
      } });
  }, () => rowsIn(path.join(at, 'held.json')));
  assert.equal(bought.filter(Boolean).length, 0);
  assert.deepEqual(second.filter((s) => MAKES.includes(s)), []);
  assert.equal(got.content, `made ${bought.length}`);
  assert.deepEqual(fs.readdirSync(`${at}/talks`)
    .filter((n) => n.includes('waiting')), []);
});

test('a late yes on the concept edit: the same five go on', async () => {
  const held = { talks: jobTalks() };
  const root = dir('late-wire-');
  const { second, got } = await late((made, yes) => wire(held, root,
    yes, true)(made), () => held.approvals ?? []);
  assert.deepEqual(second, []);
  assert.equal(got.ok, true);
  // the five as filed: the created idea with the editor's marks
  assert.equal(got.directions[0].lead, 'Baked before the city 1');
  assert.equal(got.directions[0].narrow, true);
});

test('a late yes on an edit ruled against: reworked once', async () => {
  const held = { talks: jobTalks() };
  const root = dir('late-against-');
  const { second, got } = await late((made, yes) => wire(held, root,
    yes, false)(made), () => held.approvals ?? []);
  assert.deepEqual(second, ['edit']);
  assert.equal(got.ok, true);
});

test('a late yes on the concept bar: nothing is made again', async () => {
  const held = { talks: jobTalks() };
  const root = dir('late-bar-');
  const { second, got } = await late((made, yes) => barRun({ lifts: false,
    held, root, over: ({ system, task }) => {
      if (system === EDIT_SYSTEM) made.push('edit');
      else if (task.includes('THE COUNCIL')) made.push('create');
      return !yes && task.includes('--- the ruling ---') ? silent : null;
    } }), () => held.approvals ?? []);
  assert.deepEqual(second, []);
  assert.equal(got.ok, true);
});
