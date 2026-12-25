// LEDGER 4tn, 4tp, 4ts: the register holds every owner rule, every code
// row names a gate that exists and a test that mentions it, and every
// review row gives a reason. Planted faults prove the check itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GATE_INDEX } from './lib/rules-gates.mjs';
import { SOURCES } from './lib/rules-register-sources.mjs';
import { ledgerEntries, joinPieces } from './lib/rules-register-parse.mjs';
import { registerProblems, verbatimProblems } from
  './lib/rules-register-check.mjs';
import { allRows, FILE, load, render, statusLines } from
  './rules-register.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (f) => path.join(ROOT, f);
const text = (f) => fs.readFileSync(p(f), 'utf8');
const rows = load(ROOT);

function expected() {
  // an item the owner withdrew (5bb) has no row
  const ids = SOURCES.flatMap((s) => s.read(ROOT)
    .filter((i) => !/^Withdrawn/.test(i.text)).map((i) => i.id));
  const recs = new Set();
  for (const f of fs.readdirSync(p('org/ledger-map'))) {
    const j = JSON.parse(text(`org/ledger-map/${f}`));
    for (const r of Array.isArray(j) ? j : j.rows) {
      if (r.class === 'rule') recs.add(r.id);
    }
  }
  const ents = ledgerEntries(text('LEDGER.md'));
  return { expectedIds: ids,
    expectedLedger: [...ents.keys()].filter((i) => recs.has(i)) };
}

const ctx = () => ({ index: GATE_INDEX, exists: (f) => fs.existsSync(p(f)),
  read: text, listDir: (d) => fs.readdirSync(p(d)), ...expected() });

test('the register file is current', () => {
  assert.equal(text(FILE), render(allRows(ROOT)));
});

test('every item and ledger rule has a row; every row is sound', () => {
  assert.deepEqual(registerProblems(rows, ctx()), []);
});

test('every row quotes its source word for word', () => {
  const ents = ledgerEntries(text('LEDGER.md'));
  const of = (r) => (r.source.file === 'LEDGER.md'
    ? ents.get(r.source.ledger) : text(r.source.file));
  assert.deepEqual(verbatimProblems(rows, of), []);
});

test('status counts every row once', () => {
  const lines = statusLines(rows);
  const total = lines.find((l) => l.startsWith('TOTAL'));
  assert.equal(+total.trim().split(/\s+/)[1], rows.length);
});

const sample = () => ({ id: 'x-1', source: { ledger: 'x' }, words: ['a'],
  applies: ['page'] });
const bad = (row) => registerProblems([{ ...sample(), ...row }],
  { ...ctx(), expectedIds: [], expectedLedger: [] });

test('planted: a code row naming no gate fails', () => {
  assert.match(bad({ check: 'code' })[0], /names no gate/);
});

test('planted: a gate that is not in the index fails', () => {
  assert.match(bad({ check: 'code', gate: ['nope'] })[0], /not in the gate/);
});

test('planted: a test that never mentions the gate fails', () => {
  const idx = new Map([['g', { file: 'tools/rules-register.mjs',
    test: 'tools/rules-register.mjs', needle: 'zzz-never' }]]);
  const out = registerProblems([{ ...sample(), check: 'code',
    gate: ['g'] }], { ...ctx(), index: idx, expectedIds: [],
    expectedLedger: [] });
  assert.match(out[0], /never mentions/);
});

test('planted: a review row with no reason fails', () => {
  assert.match(bad({ check: 'review', reason: [] })[0], /no reason/);
});

test('planted: an item with no row fails', () => {
  const out = registerProblems([], { ...ctx(), expectedIds: ['ui3-001'],
    expectedLedger: [] });
  assert.deepEqual(out, ['no row for ui3-001']);
});

test('planted: a changed word is not verbatim', () => {
  const r = { ...rows.find((x) => x.id === 'ui3-005') };
  r.words = [`${joinPieces(r.words)} extra`];
  assert.equal(verbatimProblems([r], () => text(r.source.file)).length, 1);
});

test('planted: a planted row whose gate now exists fails', () => {
  const out = registerProblems([{ ...sample(), check: 'code',
    planned: 'nb3-route' }], { ...ctx(), listDir: () => ['nb3-route.mjs'],
    expectedIds: [], expectedLedger: [] });
  assert.match(out[0], /now exists/);
});
