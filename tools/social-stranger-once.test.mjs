// A stranger's look at the same post and picture is not asked for twice.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgingDoors } from './lib/social-order-judge.mjs';
import { resumer } from './lib/social-order-sorted.mjs';

test('the same post and picture get one stranger look', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stranger-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const pic = { path: path.join(root, 'p.png'), mediaType: 'image/png' };
  fs.writeFileSync(pic.path, 'one picture');
  let looks = 0;
  const { seenBy } = judgingDoors({ lay: true,
    resume: resumer(root, () => 'J-1'), briefOf: async () => ({}),
    door: async (_s, _r, _c, _o, fn) => fn(),
    stranger: async () => {
      looks += 1;
      return { about: 'bread', stops: true };
    } });
  const post = { id: 'p1', kind: 'post', caption: 'Fresh at seven' };
  const first = await seenBy('c', 'o', post, [pic]);
  const again = await seenBy('c', 'o', post, [pic]);
  assert.equal(looks, 1, `the same cover was looked at ${looks} times`);
  assert.deepEqual(again.stranger, first.stranger);
  fs.writeFileSync(pic.path, 'another picture');
  await seenBy('c', 'o', post, [pic]);
  assert.equal(looks, 2, 'a changed picture is looked at');
  await seenBy('c', 'o', { ...post, caption: 'Hot at eight' }, [pic]);
  assert.equal(looks, 3, 'changed words are looked at');
});
