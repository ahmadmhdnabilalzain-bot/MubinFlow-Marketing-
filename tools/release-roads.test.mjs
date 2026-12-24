// LEDGER 4kv: every road that hands out a file goes through release(), or
// is named with its reason. A new road that does neither fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conceptsGated, routeFiles, unblocked }
  from './lib/release-roads.mjs';
import { mayGoClean, release } from './lib/release.mjs';
import { readMark } from './lib/watermark.mjs';

test('4kv: no road sends a file without release()', () => {
  assert.deepEqual(unblocked(routeFiles()), []);
  assert.ok(conceptsGated());
});

test('4kv: a planted road that sends the original is caught', () => {
  const planted = ['client/raw/[job]/route.ts',
    'return new Response(await read(job));'];
  assert.deepEqual(unblocked([...routeFiles(), planted]), [planted[0]]);
});

const ROOT = fileURLToPath(new URL('../', import.meta.url));

test('4kv: one stand-in order, preview to delivery', async () => {
  const pic = fs.readFileSync(path.join(ROOT,
    'docs/references/owner-heroes/owner-r1.jpg'));
  const file = { bytes: pic, type: 'image/jpeg', id: 'INT-standin' };
  for (const facts of [{}, { paid: true }, { approved: true },
    { approved: 'yes', paid: 1 }]) {
    const out = await release(file, facts);
    assert.notDeepEqual(out.bytes, pic, JSON.stringify(facts));
    assert.equal(await readMark(out.bytes), 'INT-standin'.slice(0, 12));
  }
  const done = await release(file, { approved: true, paid: true });
  assert.deepEqual(done.bytes, pic);
  assert.ok(mayGoClean({ own: true }));
  assert.equal(await release({ ...file, type: 'application/zip' }, {}), null);
});
