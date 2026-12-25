// A real use records itself (5cs): the door notes what a seat opened and
// the flow's own order file says whether another seat accepted it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { add, servedFiles, status } from './lib/clean-pool-entry.mjs';
import { exportUses, noteOpened, USES } from './lib/clean-pool-use.mjs';
import { writeOrderFile } from './lib/hand-edit.mjs';
import { file, full, PAGE, pool, put } from './lib/clean-pool-testkit.mjs';

const at = (min) => new Date(Date.UTC(2026, 11, 24, 10, min)).toISOString();
const SEAT = 'web-developer';
const BOSS = 'creative-director';
const make = (from) => ({ artifact: 'website-design', kind: 'make',
  role: SEAT, started: at(from), finished: at(from + 2),
  files: ['design.json'] });
const verdict = (min, said, role = BOSS) => ({ artifact: 'website-design',
  kind: 'sign-off', role, verdict: said, finished: at(min), files: [] });

function setup(records, opened = [1]) {
  const root = pool();
  add(root, [PAGE], { ...full, used: undefined, looker: undefined });
  put(root, 'org/org.json', JSON.stringify({ agents: [SEAT, BOSS]
    .map((id) => ({ id })) }));
  const job = fs.mkdtempSync(path.join(os.tmpdir(), 'acme-bakery-'));
  put(job, 'design.json', '{"body":{}}');
  const order = path.join(job, 'order.json');
  const filed = records.map((r) => ({ ...r,
    files: r.files.map((f) => path.join(job, f)) }));
  writeOrderFile(order, { client: 'Acme Bakery', intake: {},
    records: filed });
  for (const min of opened) {
    noteOpened(job, { root, artifact: 'website-design', seat: SEAT,
      files: [PAGE], now: () => at(min) });
  }
  return { root, job, order };
}
const run = (s) => exportUses(s.root, s.order, s.job);
const served = (s) => servedFiles(s.root).has(PAGE);

test('an accepted step counts as used, and names no client', () => {
  const s = setup([make(0), verdict(5, 'approved')]);
  assert.equal(served(s), false);
  assert.equal(run(s).added, 1);
  assert.equal(served(s), true);
  assert.equal(status(s.root).used, 1);
  const out = fs.readFileSync(path.join(s.root, USES), 'utf8');
  assert.doesNotMatch(out, /acme|bakery/i);
  assert.equal(run(s).added, 0, 'the same use is filed once');
});

test('a rejected step stamps nothing', () => {
  const s = setup([make(0), verdict(5, 'changes-asked')]);
  assert.equal(run(s).added, 0);
  assert.equal(served(s), false);
});

test('only the accepted attempt counts', () => {
  const s = setup([make(0), verdict(5, 'changes-asked'), make(10),
    verdict(15, 'approved')], [1]);
  assert.equal(run(s).added, 0);
});

test('an edited page falls back to unused', () => {
  const s = setup([make(0), verdict(5, 'approved')]);
  run(s);
  put(s.root, PAGE, '# Light\nHard light.\n');
  file(s.root, 'docs/again.md', 'the run of hard light\n');
  add(s.root, [PAGE], { writer: 'session_writer', tried: 'docs/again.md',
    read: 'session_reader' });
  assert.equal(status(s.root).used, 0);
});

test('a seat does not accept its own work', () => {
  const s = setup([make(0), verdict(5, 'approved', SEAT)]);
  assert.equal(run(s).added, 0);
});

test('an order the flow did not file counts for nothing', () => {
  const s = setup([make(0), verdict(5, 'approved')]);
  fs.writeFileSync(s.order, JSON.stringify({ intake: {},
    records: [make(0), verdict(5, 'approved')] }));
  assert.equal(run(s).added, 0);
});

test('a seat the organisation does not have is refused', () => {
  const s = setup([make(0), verdict(5, 'approved', 'Acme Bakery')]);
  assert.throws(() => run(s), /not a seat/);
});
