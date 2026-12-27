// A built site does not leave with a picture refused since it was built,
// or without the door's mark.
import './lib/order-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { heldInBuild } from './lib/release-pictures.mjs';
import { realClock } from './lib/make-host.mjs';

const bytes = Buffer.from('a picture of the shop front');
const print = crypto.createHash('sha256').update(bytes).digest('hex');

function order(use) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rel-pic-'));
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ uploads: [
    { name: 'pay.png', ...(use ? { use } : {}) }] }));
  return { file: path.join(dir, 'order.json'),
    order: { client: 'marsa-roasters',
      intake: { kind: 'chat', file: intake } } };
}

test('a file named as an upload with no mark is held', async () => {
  const files = [{ path: 'screens/pay.png', bytes },
    { path: 'index.html', bytes: Buffer.from('x') }];
  const o = order();
  assert.deepEqual(await heldInBuild(o.file, o.order, files),
    ['screens/pay.png']);
  const ok = order({ allowed: true, print });
  assert.deepEqual(await heldInBuild(ok.file, ok.order, files), []);
});

test('the bytes of a refused picture are held under any name', async () => {
  const o = order({ allowed: true, print });
  const h = await import('../packages/host-file/src/index.ts');
  const r = await h.openFileHost(`${o.file}.store`,
    { clock: realClock(), allowInsideRepository: true });
  assert.ok(r.ok);
  const made = await r.host.ports.store.create(o.order.client,
    'client-consent', { client: o.order.client, id: 'c-1',
      kind: 'picture', subject: print, words: 'May we use it?',
      askedAt: '2026-12-24T10:00:00Z', chat: 'intake-chat/website',
      after: {}, answer: 'no' });
  assert.ok(made.ok, made.message);
  await r.host.close();
  assert.deepEqual(await heldInBuild(o.file, o.order,
    [{ path: 'img/hero.webp', bytes }]), ['img/hero.webp']);
});
