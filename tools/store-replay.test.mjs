process.env.MF_USAGE_SERVICE ??= 'website';
// A rule tightened today must never break a record signed earlier.
// Every order store committed in this repository (jobs/*/order.json.store
// and every fixture or lab store) is opened and replayed under the
// current contract: a schema change that would leave an old order
// "damaged" fails here, before it reaches a stored order. The fixture
// lab/w-counted-gate holds a signed-shape brief with a counted line
// (am-13), so a rule put back in the schema fails on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';

register();
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const SKIP = new Set(['node_modules', '.git', 'dist', '.next']);

/** Every folder in the repository that is a product store. */
export function storesIn(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || SKIP.has(e.name)) continue;
    const abs = path.join(dir, e.name);
    if (e.name.endsWith('.store')
      && fs.existsSync(path.join(abs, 'format.json'))) out.push(abs);
    else storesIn(abs, out);
  }
  return out;
}

/** The clients of a store's log files: a long log goes on in numbered
 * segments (<client>.0002.jsonl) that are the same client's. */
export const clientsOf = (files) => [...new Set(files
  .map((f) => f.replace(/(\.\d{4})?\.jsonl$/, '')))];

/** Opens a copy of a store (opening may write) and reads every kept
 * document of every client; the refusals found, [] when it replays. */
async function replayProblems(store) {
  const h = await import('../packages/host-file/src/index.ts');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'replay-'));
  const copy = path.join(tmp, 'copy.store');
  fs.cpSync(store, copy, { recursive: true });
  const r = await h.openFileHost(copy, { allowInsideRepository: true,
    clock: { now: () => new Date().toISOString() } });
  if (!r.ok) return [`${r.code}: ${r.message}`];
  try {
    const out = [];
    const clients = clientsOf(fs.readdirSync(path.join(copy, 'store')));
    for (const c of clients) {
      const l = await r.host.ports.store.list(c, 'document', () => true);
      if (!l.ok) out.push(`${c}: ${l.code}: ${l.message}`);
    }
    return out;
  } finally { await r.host.close(); }
}

// A store whose text was edited after it was written (commit 46fa8f56b
// swapped a job number without new checksums) fails its checksum, which
// is no schema fault. It is held to that one reason: any other damage,
// a schema one above all, still fails. Remove it once it is rebuilt.
const EDITED = new Map([['lab/w-flow-make/order.json.store',
  /fails its checksum/]]);

// The first trial order and the own-site fixture are not replayed: their
// briefs hold "assumed" answers, which no brief may hold any more
// (5dp), and both go whole with the clean-up (5do). The made-up order
// is replayed in their place.
const GOES = new Set(['jobs/mubinflow-ae-site/order.json.store',
  'jobs/fixtures-own-site/order.json.store']);
const MADE_UP = 'jobs/fixtures/made-order-awaiting-brief/order.json.store';

const stores = storesIn(root).map((s) => path.relative(root, s))
  .filter((s) => !GOES.has(s)).sort();

test('schema change: the made-up order is replayed', () => {
  assert.ok(stores.includes(MADE_UP));
});

test('a log in segments is one client', () => {
  assert.deepEqual(clientsOf(['a.jsonl', 'a.0002.jsonl', 'b-1.jsonl']),
    ['a', 'b-1']);
});

test('schema change: there are committed stores to guard', () => {
  assert.ok(stores.length >= 3, `found ${stores.length} stores`);
  assert.ok(stores.some((s) => s.includes('w-counted-gate')),
    'the counted-line fixture store is present');
});

for (const s of stores) {
  test(`schema change: ${s} replays without a damaged record`,
    async () => {
      const got = await replayProblems(path.join(root, s));
      const only = EDITED.get(s);
      if (!only) return assert.deepEqual(got, []);
      assert.equal(got.length, 1, 'the one known checksum fault');
      assert.match(got[0], only);
    });
}
