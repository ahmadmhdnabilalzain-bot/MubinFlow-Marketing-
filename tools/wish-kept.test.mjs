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

function judge(answer = '{"broken":[]}') {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wk-')),
    'talks', 'wish-passed.json');
  const calls = [];
  const run = (piece = PIECE, wishes = [WISH]) => refuseByWishes({ piece,
    wishes, file, model: 'm', ask: async () => {
      calls.push(1);
      return { text: answer };
    } });
  return { run, calls, file };
}

test('the same piece and wishes are judged once', async () => {
  const j = judge();
  assert.deepEqual([await j.run(), await j.run()], [[], []]);
  assert.equal(j.calls.length, 1);
});

test('a changed piece or a new wish is judged again', async () => {
  const j = judge();
  await j.run();
  await j.run({ caption: 'Come and see us' });
  await j.run(PIECE, [WISH, { say: 'No puns.' }]);
  assert.equal(j.calls.length, 3);
});

test('a refusal or an unread answer is not kept', async () => {
  for (const answer of ['{"broken":[{"n":1,"why":"it mocks"}]}', 'sorry']) {
    const j = judge(answer);
    await j.run();
    assert.ok((await j.run()).length);
    assert.equal(j.calls.length, 2);
  }
});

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
