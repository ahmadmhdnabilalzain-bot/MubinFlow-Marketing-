// Every paid ask names its place (order, job, piece, take): a second run
// finds the first by it, whatever either one wrote. Each seeded road is
// run once and every paid record it writes is read. A road that asks by
// its words alone is listed here; the list is empty.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROADS, seed } from './lib/paid-kill-roads.mjs';

const RUN = new URL('./lib/paid-kill-run.mjs', import.meta.url).pathname;
const SEEN = new URL('./lib/paid-seen.mjs', import.meta.url).href;

function unplaced(road) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-guard-'));
  seed(path.join(root, 'work'));
  const seen = path.join(root, 'seen.jsonl');
  const p = spawnSync(process.execPath, ['--import', 'tsx', '--import',
    SEEN, RUN, road, root, '0'], { encoding: 'utf8',
    env: { ...process.env, PAID_SEEN: seen } });
  assert.match(p.stdout, /@@\{"ok":true/, p.stdout.slice(-400) + p.stderr);
  const records = fs.readFileSync(seen, 'utf8').split('\n')
    .filter(Boolean).map((l) => JSON.parse(l));
  assert.ok(records.length, `${road}: no paid record seen`);
  fs.rmSync(root, { recursive: true, force: true });
  return records.filter((r) => !r.placed)
    .map((r) => `${road}: ${r.how?.endpoint ?? r.how?.by} ${r.piece}`);
}

test('no paid road asks by its words alone', () => {
  assert.deepEqual([...new Set(Object.keys(ROADS).flatMap(unplaced))], []);
});
