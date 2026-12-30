// A piece already judged against the client's wishes is not judged again
// on a later run; a changed piece or a new wish is (no judgement twice).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { refuseByWishes } from './lib/wish-checks.mjs';

const WISH = { say: 'Never mock a rival.' };
const PIECE = { caption: 'Come and try it' };

const KEPT = '{"broken":[],"kept":[1]}';
function judge(answer = KEPT) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wk-')),
    'talks', 'wish-passed.json');
  const calls = [];
  const run = (piece = PIECE, wishes = [WISH], now) => refuseByWishes({
    piece, wishes, file, job: 'INT-t', of: 'p1', model: 'm',
    now,
    ask: async () => {
      calls.push(1);
      return { text: typeof answer === 'function' ? answer() : answer };
    } });
  return { run, calls, file };
}

test('the same piece and wishes are judged once', async () => {
  const j = judge();
  assert.deepEqual([await j.run(), await j.run()], [[], []]);
  assert.equal(j.calls.length, 1);
});

test('a changed piece or a new wish is judged again', async () => {
  let n = 0;
  const j = judge(() => ((n += 1) === 3
    ? '{"broken":[],"kept":["wish 1",2]}' : KEPT));
  await j.run();
  await j.run({ caption: 'Come and see us' });
  await j.run(PIECE, [WISH, { say: 'No puns.' }]);
  assert.equal(j.calls.length, 3);
});

test('a refusal is not kept', async () => {
  const j = judge('{"broken":[{"n":1,"why":"it mocks"}]}');
  await j.run();
  assert.equal((await j.run()).length, 1);
  assert.equal(j.calls.length, 2);
});

test('a wish number in words is read where it was put', async () => {
  const j = judge('{"broken":[{"n":"wish 1","why":"it mocks"}]}');
  assert.match((await j.run())[0], /Never mock a rival.*it mocks/);
});

const AT = '2026-12-26T08:00:00.000Z';
// the run's own clock, as the host gives it
const at = (min) => () => new Date(Date.parse(AT) + min * 60_000)
  .toISOString();
const UNREAD = ['{}', '{"error":"I cannot judge"}',
  '{"broken":"yes, wish 1"}', '{"broken":[{"n":"wish 7"}]}',
  '{"broken":[]}', 'sorry'];

for (const reply of UNREAD) {
  test(`${reply} is no pass: asked on the clock, never filed`,
    async () => {
      let text = reply;
      const j = judge(() => text);
      const held = () => assert.rejects(j.run(PIECE, [WISH], at(0)),
        /no readable answer/);
      await held();
      // two askings at once, then the row's clock
      assert.equal(j.calls.length, 2);
      const dir = path.dirname(path.dirname(j.file));
      const kept = (name) => JSON.parse(fs.readFileSync(path.join(dir,
        'people', name), 'utf8'));
      const passed = () => (fs.existsSync(j.file)
        ? JSON.parse(fs.readFileSync(j.file, 'utf8')).passed ?? [] : []);
      assert.deepEqual(passed(), []);
      assert.equal(kept('held.json').length, 1);
      // nothing is bought before the slot
      await assert.rejects(j.run(PIECE, [WISH], at(9)), /no readable/);
      assert.equal(j.calls.length, 2);
      // the third comes at its due time, ten minutes after the hold
      await assert.rejects(j.run(PIECE, [WISH], at(10)), /no readable/);
      assert.equal(j.calls.length, 3);
      await assert.rejects(j.run(PIECE, [WISH], at(11)), /no readable/);
      assert.equal(j.calls.length, 3);
      text = KEPT;
      assert.deepEqual(await j.run(PIECE, [WISH], at(75)), []);
      assert.equal(j.calls.length, 4);
      assert.deepEqual(kept('held.json'), []);
      assert.equal(passed().length, 1);
    });
}
test('pieces judged side by side keep each other\'s passes', async () => {
  const j = judge();
  const three = ['one', 'two', 'three'].map((caption) => ({ caption }));
  const round = () => Promise.all(three.map((p) => j.run(p)));
  await round();
  await round();
  assert.equal(j.calls.length, 3);
  const file = JSON.parse(fs.readFileSync(j.file, 'utf8'));
  assert.equal(file.passed.length, 3);
});

test('a mark filed under the old reading does not count', async () => {
  const j = judge();
  const { markOf } = await import('./lib/really-changed.mjs');
  fs.mkdirSync(path.dirname(j.file), { recursive: true });
  fs.writeFileSync(j.file, JSON.stringify({ passed: [markOf({
    wishes: [WISH.say], shown: { words: ['Come and try it'],
      picture: undefined, slides: undefined } })] }));
  await j.run();
  assert.equal(j.calls.length, 1);
});
