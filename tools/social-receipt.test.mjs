// No receipt, not shown (LEDGER 4zt): a social piece whose calls opened
// no guide is held by the senior read and goes back to be made again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { file } from './lib/visual-flow-filing.mjs';
import { receiptFaults, receiptOf } from './lib/social-receipt.mjs';

const line = (step, actions, opened, more = {}) => ({ outcome: 'ok', step,
  pool: { guides: { actions, chars: 1, opened: opened
    .map((file) => ({ g: 'G1', action: actions[0], file })),
  followed: ['G1'], ...more } } });
const made = line('social-write', ['caption'], ['a.md']);
const read = line('social-seat', ['judge:caption'], ['b.md']);

test('a piece made and judged with guides has its receipt', () => {
  const r = receiptOf([made, read], 'p1');
  assert.deepEqual(r.unguided, []);
  assert.deepEqual(r.calls.map((c) => [c.step, c.opened, c.followed]),
    [['social-write', ['a.md'], ['G1']], ['social-seat', ['b.md'], ['G1']]]);
});

test('a making or a judging call with no guide is named', () => {
  const bare = line('social-repair', ['caption'], []);
  assert.deepEqual(receiptOf([made, bare, read], 'p1').unguided,
    ['social-repair']);
  const blind = line('social-buyer', ['judge:buyer-reading'], []);
  assert.deepEqual(receiptOf([made, blind], 'p1').unguided,
    ['social-buyer']);
  const nothing = { outcome: 'ok', step: 'social-write', pool: {} };
  assert.deepEqual(receiptOf([nothing], 'p1').unguided, ['social-write']);
});

test('made again with its guides, the piece is clear; another piece\'s '
  + 'call is not its own', () => {
  const bare = line('social-write', ['caption'], []);
  assert.deepEqual(receiptOf([bare, made], 'p1').unguided, []);
  const other = line('social-repair', ['caption'], [], { piece: 'p2' });
  assert.deepEqual(receiptOf([made, other], 'p1').unguided, []);
  assert.deepEqual(receiptOf([made, other], 'p2').unguided,
    ['social-repair']);
});

test('the receipt is kept beside the piece', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'receipt-'));
  fs.writeFileSync(path.join(d, 'usage.jsonl'), `${JSON.stringify(
    line('social-write', ['caption'], []))}\n`);
  const got = receiptFaults({ dir: d, keepIn: d, piece: 'p1' });
  assert.match(got[0], /without its guides at social-write/);
  const kept = JSON.parse(fs.readFileSync(path.join(d, 'p1-receipt.json')));
  assert.equal(kept.piece, 'p1');
});

test('the senior read of the social seams holds a bare piece', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/lib/social-receipt-cases.mjs'], { encoding: 'utf8',
    cwd: new URL('..', import.meta.url).pathname });
  assert.equal(r.status, 0, r.stderr);
  const got = JSON.parse(r.stdout.trim().split('\n').at(-1));
  assert.equal(got.guided.ok, true, got.guided.reasons?.join('; '));
  assert.equal(got.bare.ok, false);
  assert.match(got.bare.reasons[0], /made without its guides/);
  assert.equal(got.kept, 'p1');
});

test('a website design whose call opened no guide is refused by the '
  + 'same receipt', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'receipt-web-'));
  const put = (rows) => fs.writeFileSync(path.join(d, 'usage.jsonl'),
    rows.map((x) => JSON.stringify(x)).join('\n'));
  put([line('website-design-draft', ['page-layout'], []),
    line('home-en-draft', ['web-copy'], ['c.md'])]);
  const ask = (artifact) => receiptFaults({ dir: d, keepIn: d, artifact });
  assert.match(ask('website-design')[0], /at website-design-draft/);
  assert.deepEqual(ask('website-copy'), []);
  put([line('website-design-draft', ['page-layout'], ['p.md'])]);
  assert.deepEqual(ask('website-design'), []);
});

test('the website order files no document its calls made without guides',
  async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'receipt-file-'));
    const d = path.join(root, 'internal', 'INT-x');
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'usage.jsonl'), JSON.stringify(
      line('website-design-draft', ['page-layout'], [])));
    const said = [];
    const was = [console.log, console.error, process.exitCode];
    console.log = console.error = (x) => said.push(String(x));
    let wrote = false;
    try {
      await file({ usageJob: 'INT-x' }, path.join(root, 'order.json'),
        { records: [] }, 'website-design', { runs: [],
          doc: { record: { body: {} } } }, {}, { jobsRoot: root,
          agents: [], write: () => { wrote = true; } });
    } finally {
      [console.log, console.error, process.exitCode] = was;
    }
    assert.match(said.join('\n'), /without its guides at website-design/);
    assert.equal(wrote, false);
  });
