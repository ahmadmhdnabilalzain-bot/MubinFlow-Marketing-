// Owner rule 5dt: no road of the agency reads the old pool. Every probed
// channel is run for real with scripted seats while a trap records any
// read under the old pool; one read anywhere fails. A program a road
// starts of its own is outside the trap.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const POOL = ['skills', 'knowledge-index', 'org/knowledge-pool.json']
  .map((p) => path.join(ROOT, p));
const inPool = (p) => {
  const at = path.resolve(String(p?.pathname ?? p));
  return POOL.some((x) => at === x || at.startsWith(`${x}${path.sep}`));
};

const read = new Set();
const trap = (holder, name) => {
  const real = holder[name];
  holder[name] = function trapped(p, ...rest) {
    if (inPool(p)) read.add(path.relative(ROOT, String(p?.pathname ?? p)));
    return real.call(this, p, ...rest);
  };
};
for (const n of ['readFileSync', 'readFile', 'readdirSync',
  'createReadStream']) trap(fs, n);
for (const n of ['readFile', 'readdir']) trap(fs.promises, n);
syncBuiltinESMExports();

// not proven: their order set-up fails before the channel is reached, on
// the intake head as well
const NOT_RUN = ['concept-judge', 'make-return'];

test('planted: a read of the old pool is seen by the trap', () => {
  fs.readdirSync(path.join(ROOT, 'skills'));
  assert.deepEqual([...read], ['skills']);
  read.clear();
});

test('every probed road runs without reading the old pool', async () => {
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'org',
    'talk-channels.json'), 'utf8'));
  const probe = (id) => path.join(ROOT, 'tools', 'talk-probes',
    `${id}.mjs`);
  const rows = list.channels.filter((r) => r.built && fs.existsSync(
    probe(r.id)));
  assert.ok(rows.length > 30, `roads run: ${rows.length}`);
  const failed = [], bad = [];
  for (const { id } of rows) {
    try { await (await import(probe(id))).default(); } catch {
      failed.push(id);
    }
    if (read.size) bad.push(`${id}: ${[...read].slice(0, 3).join(' ')}`);
    read.clear();
  }
  assert.deepEqual(bad, []);
  assert.deepEqual(failed, NOT_RUN);
});
