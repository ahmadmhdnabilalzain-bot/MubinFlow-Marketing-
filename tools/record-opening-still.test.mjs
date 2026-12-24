import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { recordOpeningStill } from './record-opening-still.mjs';

async function scene(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'still-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, 'job'));
  const order = path.join(root, 'job', 'order.json');
  await writeFile(order, JSON.stringify({ id: 'o1' }));
  await writeFile(path.join(root, 'job', 'still.png'), 'png');
  return { root, order };
}

test('records the still on the order, from the root', async (t) => {
  const { root, order } = await scene(t);
  const still = path.join(root, 'job', 'still.png');
  await recordOpeningStill(order, still, root);
  const saved = JSON.parse(await readFile(order, 'utf8'));
  assert.deepEqual(saved, { id: 'o1',
    openingStill: { file: 'job/still.png' } });
});

test('refuses a still that is missing or outside', async (t) => {
  const { root, order } = await scene(t);
  await assert.rejects(recordOpeningStill(order,
    path.join(root, 'job', 'none.png'), root), /no still/);
  await assert.rejects(recordOpeningStill(order,
    path.join(root, 'job', 'still.png'), path.join(root, 'job', 'x')),
  /outside/);
});
