// The playable trial: real browser frames of the first movement, judged by
// a stubbed director. Fails when the frames are not taken or a low score
// passes, or a third look is given.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { AFTER, film, trialOf } from './lib/interaction-trial.mjs';
import { had, ruled, lifting } from './lib/had-testkit.mjs';

const PLAN = { picked: 'i1', ideas: [{ id: 'i1' }], plan: {},
  behaviours: [{ id: 'o', trigger: 'press', target: '#s' }] };
const config = () => {
  const c = loopConfig();
  return { ...c, reviewHold: { ...c.reviewHold, held: false, lifts: [] } };
};
function built(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trial-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'build'));
  const file = path.join(dir, 'build', 'index.html');
  fs.writeFileSync(file, '<!doctype html><html lang="en" dir="ltr"><head>'
    + '<title>x</title></head><body><button id="s" style="width:300px;'
    + 'height:200px;background:#123" onclick="this.style.background='
    + "'#f7c948'\">lamp</button></body></html>");
  return { dir, file };
}

test('frames are taken at rest, on the pointer and after the press',
  async (t) => {
    const { dir, file } = built(t);
    const frames = await film(file, PLAN, path.join(dir, 'f'));
    assert.equal(frames.length, 2 + AFTER.length);
    assert.ok(frames.every((f) => fs.statSync(f).size > 0));
  });

const low = { score: 70, adjustments: [{ what: 'ordinary',
  where: 'press', rule: 'the idea' }] };
const seats = (proceed, looks) => ({ loop: config(), ask: async (c) => {
  if (c.files) {
    assert.ok(c.files.length >= 3);
    looks.push(c.task);
    return { costUsd: 0, text: JSON.stringify(low) };
  }
  // the two seats' answer to a ruling that would let the page through
  const lift = lifting(c.task);
  if (lift) return { costUsd: 0, text: lift };
  return { costUsd: 0, text: c.task.startsWith('Rule on')
    ? ruled('the ruling', proceed) : had('I have it.') };
} });
const talksOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir,
  'interaction-trial', 'talks.json'), 'utf8'));

test('planted: an ordinary opening is looked at again, then ruled',
  async (t) => {
    const { dir, file } = built(t);
    const looks = [];
    const check = () => trialOf({ jobNumber: 'INT-t', order: {} },
      seats(false, looks), PLAN)(file);
    assert.match((await check()).join(), /scored 70: ordinary.*not confirmed/);
    assert.equal(talksOf(dir)[0].state, 'open');
    assert.match((await check()).join(), /scored 70/);
    assert.match((await check()).join(), /ruling stops the trial/);
    assert.match((await check()).join(), /ruling stops the trial/);
    assert.equal(looks.length, 3);
    const [talk] = talksOf(dir);
    assert.equal(talk.state, 'confirmed');
    assert.equal(talk.ruler, 'managing-director');
    assert.deepEqual(talk.turns.filter((x) => x.kind === 'confirm')
      .map((x) => x.by).sort(), ['creative-director', 'web-developer']);
  });

test('planted: a ruling waits for a new page, told in its own words',
  async (t) => {
    const { dir, file } = built(t);
    let score = 70;
    const deps = seats(false, []);
    const { ask } = deps;
    deps.ask = async (c) => (c.files ? { costUsd: 0, text: JSON.stringify(
      { ...low, score }) } : ask(c));
    const check = () => trialOf({ jobNumber: 'INT-t', order: {} }, deps,
      PLAN)(file);
    await check();
    await check();
    // these words go into the next page's ask (the builder's refusal)
    assert.match((await check()).join(), /until a new page.*the ruling/);
    assert.match((await check()).join(), /the ruling/);
    assert.ok(!talksOf(dir)[0].acted, 'the same page is not acted');
    fs.appendFileSync(file, '<p>made again</p>');
    score = 95;
    assert.deepEqual(await check(), []);
    assert.ok(talksOf(dir)[0].acted);
  });

test('planted: a new page the director still faults is not acted',
  async (t) => {
    const { dir, file } = built(t);
    const deps = seats(false, []);
    const { ask } = deps;
    let looks = 0;
    deps.ask = async (c) => {
      if (!c.files) return ask(c);
      looks += 1;
      return { costUsd: 0, text: JSON.stringify(low) };
    };
    const trial = trialOf({ jobNumber: 'INT-t', order: {} }, deps, PLAN);
    for (let n = 0; n < 3; n += 1) await trial(file);
    fs.appendFileSync(file, '<p>made again</p>');
    assert.match((await trial(file)).join(), /ruling stops/);
    assert.ok(!talksOf(dir)[0].acted, 'the director did not accept it');
    assert.equal(looks, 4, 'one look for the one new page');
    await trial(file);
    assert.equal(looks, 4, 'the refused page is not read again');
    fs.appendFileSync(file, '<p>and again</p>');
    await trial(file);
    fs.appendFileSync(file, '<p>a third time</p>');
    assert.match((await trial(file)).join(), /ruling stops/);
    assert.equal(looks, 5, 'two new pages in all, then held');
    assert.ok(!talksOf(dir)[0].acted);
  });

test('planted: a page that differs only in comments is no new page',
  async (t) => {
    const { dir, file } = built(t);
    const deps = seats(false, []);
    const { ask } = deps;
    let looks = 0;
    deps.ask = async (c) => {
      if (!c.files) return ask(c);
      looks += 1;
      return { costUsd: 0, text: JSON.stringify(low) };
    };
    const trial = trialOf({ jobNumber: 'INT-t', order: {} }, deps, PLAN);
    for (let n = 0; n < 3; n += 1) await trial(file);
    const bought = looks;
    fs.appendFileSync(file, '<!-- made again -->\n/* and\n again */\n'
      + '  // once more\n\n');
    assert.match((await trial(file)).join(), /until a new page/);
    assert.equal(looks, bought, 'no look is bought for a comment');
    assert.ok(!talksOf(dir)[0].acted);
  });

test('planted: the director says no on a later page: one held row',
  async (t) => {
    const { dir, file } = built(t);
    const order = {};
    const deps = seats(false, []);
    const { ask } = deps;
    deps.ask = async (c) => (c.files
      ? { costUsd: 0, text: JSON.stringify(low) } : ask(c));
    const trial = trialOf({ jobNumber: 'INT-t', order }, deps, PLAN);
    for (let n = 0; n < 3; n += 1) await trial(file);
    fs.appendFileSync(file, '<p>made again</p>');
    await trial(file);
    await trial(file);
    assert.equal(order.approvals, undefined, 'one more page is left');
    fs.appendFileSync(file, '<p>and again</p>');
    await trial(file);
    await trial(file);
    assert.ok(!talksOf(dir)[0].acted);
    assert.deepEqual(order.approvals.map((a) => [a.kind, a.to]),
      [['held', 'account-manager']]);
  });

test('planted: no further page due: the held row is filed, not acted',
  async (t) => {
    const { dir, file } = built(t);
    const order = {};
    const trial = trialOf({ jobNumber: 'INT-t', order }, seats(false, []),
      PLAN);
    for (let n = 0; n < 3; n += 1) await trial(file);
    assert.equal(await trial.close('3 pages were generated'), false);
    assert.ok(!talksOf(dir)[0].acted);
    assert.equal(order.approvals.length, 1);
    assert.deepEqual([order.approvals[0].kind, order.approvals[0].to,
      order.approvals[0].order], ['held', 'account-manager', 'INT-t']);
  });

test('a director who passes it leaves no fault', async (t) => {
  const { file } = built(t);
  const deps = { loop: config(), ask: async () => ({ costUsd: 0,
    text: JSON.stringify({ score: 95, adjustments: [{ what: 'x',
      where: 'y', rule: 'z' }], words: 'It reads and answers.' }) }) };
  assert.deepEqual(await trialOf({ jobNumber: 'j', order: {} }, deps,
    PLAN)(file), []);
  const [talk] = talksOf(path.dirname(path.dirname(file)));
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.turns.at(-1).by, 'creative-director');
});

test('ruled "stands" and unconfirmed: the trial does not go on, one row',
  async (t) => {
    const { dir, file } = built(t);
    const order = {};
    const deps = seats(true, []);
    const { ask } = deps;
    deps.ask = async (c) => (c.files || c.task.startsWith('Rule on')
      ? ask(c) : { costUsd: 0, text:
        '{"confirmed":false,"words":"I do not have it."}' });
    const trial = trialOf({ jobNumber: 'INT-t', order }, deps, PLAN);
    for (let n = 0; n < 3; n += 1) await trial(file);
    assert.equal(await trial.close('3 pages were generated'), false);
    assert.notEqual(talksOf(dir)[0].state, 'confirmed');
    assert.deepEqual(order.approvals.map((a) => [a.kind, a.matter]),
      [['held', talksOf(dir)[0].id]]);
  });

test('a page let through by a ruling is not looked at again', async (t) => {
  const { file } = built(t);
  const looks = [];
  const deps = seats(true, looks);
  const run = () => trialOf({ jobNumber: 'INT-t', order: {} }, deps,
    PLAN)(file);
  await run();
  await run();
  assert.deepEqual(await run(), [], 'the ruling lets it through');
  const bought = looks.length;
  assert.deepEqual(await run(), []);
  assert.equal(looks.length, bought, 'the same page was looked at again');
});

test('a run killed after the answer reads it back, and pays nothing',
  async (t) => {
    const { dir, file } = built(t);
    let asked = 0;
    const deps = seats(false, []);
    const { ask } = deps;
    deps.ask = async (c) => { if (c.files) asked += 1; return ask(c); };
    const check = () => trialOf({ jobNumber: 'INT-t', order: {} }, deps,
      PLAN)(file);
    await check();
    const talks = path.join(dir, 'interaction-trial', 'talks.json');
    fs.rmSync(talks, { force: true });
    await check();
    assert.equal(asked, 1);
  });
