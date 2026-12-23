// LEDGER 4mx: no owner entry stays in the ledger only. Every entry has a
// record in org/ledger-map/; a rule that is not enforced by a failing
// test is on org/ledger-debt.json, a list that can only shrink and whose
// due dates cannot pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.LEDGER_GUARD_ROOT
  || path.resolve(HERE, '..');
// Set once on 2026-12-17 to the debt of that day. Lower it as debt is
// paid; never raise it.
export const FROZEN_DEBT = 17;
const CLASSES = new Set(['rule', 'fact', 'superseded']);
const GRADES = new Set(['enforced', 'partial', 'text only', 'missing',
  'conflict', 'n/a']);
const TEST_FILE = /(\.test\.(mjs|ts)$|^tests\/|\/tests\/)/;
const ID_LINE = new RegExp(
  "^(?:- \\*\\*|### )([0-9][0-9a-z]*(?:-[a-z0-9]+)?)(?:\\*\\*|[.\\s:]|$)");

export function ledgerIds(text) {
  const ids = new Set();
  for (const line of text.split('\n')) {
    const m = ID_LINE.exec(line);
    if (!m) continue;
    // "### 4ef correction" is its own entry, mapped as 4ef-c.
    ids.add(/^### \S+ correction/.test(line) ? `${m[1]}-c` : m[1]);
  }
  return ids;
}

export function loadRecords(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const r of Array.isArray(j) ? j : j.rows) out.push({ ...r, f });
  }
  return out;
}

function recordErrors(r, exists) {
  const e = [];
  const at = `${r.f} ${r.id}`;
  if (!CLASSES.has(r.class)) e.push(`${at}: bad class ${r.class}`);
  if (!GRADES.has(r.grade)) e.push(`${at}: bad grade ${r.grade}`);
  if (r.range && !r.covers) e.push(`${at}: range needs covers list`);
  if (r.class !== 'rule' && r.class && !(typeof r.why === 'string'
    && r.why.trim() && !r.why.includes('\n'))) {
    e.push(`${at}: ${r.class} needs a one-line why`);
  }
  if (r.class === 'rule' && r.grade === 'enforced') {
    // A path may carry a note after ": " ("a.test.ts: what it holds");
    // a "test: ..." entry is a note, not a path.
    const ev = (Array.isArray(r.evidence) ? r.evidence : [])
      .filter((p) => !p.startsWith('test: '))
      .map((p) => p.split(': ')[0]);
    for (const p of ev) if (!exists(p)) e.push(`${at}: no file ${p}`);
    if (!ev.some((p) => TEST_FILE.test(p) && exists(p))) {
      e.push(`${at}: enforced with no test file as evidence`);
    }
  }
  return e;
}

export function audit({ ids, records, debt, frozen, today, exists }) {
  const e = [];
  const covered = new Set();
  for (const r of records) {
    e.push(...recordErrors(r, exists));
    covered.add(r.id);
    for (const c of r.covers || []) covered.add(c);
  }
  for (const id of ids) if (!covered.has(id)) e.push(`no record: ${id}`);
  const debtIds = new Set(debt.map((d) => d.id));
  for (const r of records) {
    if (r.class === 'rule' && r.grade !== 'enforced'
      && !debtIds.has(r.id)) e.push(`${r.f} ${r.id}: not enforced, no debt`);
  }
  for (const d of debt) {
    if (!ids.has(d.id)) e.push(`debt ${d.id}: not in the ledger`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.due || '')) {
      e.push(`debt ${d.id}: due must be YYYY-MM-DD`);
    } else if (d.due < today) e.push(`debt ${d.id}: due ${d.due} passed`);
  }
  e.push(...newDebtErrors(debt, ids));
  const old = debt.filter((d) => !d.added).length;
  if (old > frozen) e.push(`debt has ${old} ids, frozen at ${frozen}`);
  return e;
}

/** A rule the owner gives after the freeze may wait on the debt list
 * only while it is being built: `added` is its date and `due` at most
 * two days later (LEDGER 4mx), unless an owner entry moved it
 * (`redatedBy`, LEDGER 4ql). */
export function newDebtErrors(debt, ids = null) {
  const e = [];
  for (const d of debt.filter((x) => x.added)) {
    if (d.redatedBy) {
      if (ids && !ids.has(d.redatedBy)) e.push(`debt ${d.id}: redated by `
        + `${d.redatedBy}, not in the ledger`);
      continue;
    }
    const limit = new Date(`${d.added}T00:00:00Z`);
    limit.setUTCDate(limit.getUTCDate() + 2);
    if (!(d.due <= limit.toISOString().slice(0, 10))) {
      e.push(`debt ${d.id}: a rule added ${d.added} is due by then + 2`);
    }
  }
  return e;
}

function load() {
  const p = (f) => path.join(ROOT, f);
  return {
    ids: ledgerIds(fs.readFileSync(p('LEDGER.md'), 'utf8')),
    records: loadRecords(p('org/ledger-map')),
    debt: JSON.parse(fs.readFileSync(p('org/ledger-debt.json'), 'utf8')),
    frozen: FROZEN_DEBT,
    today: new Date().toISOString().slice(0, 10),
    exists: (f) => fs.existsSync(p(f)),
  };
}

test('4mx: the real ledger, map and debt list agree', () => {
  assert.deepEqual(audit(load()), []);
});

const base = () => ({
  ids: new Set(['9aa', '9ab']),
  records: [
    { f: 'a', id: '9aa', class: 'rule', grade: 'enforced',
      evidence: ['x.test.mjs'] },
    { f: 'a', id: '9ab', class: 'fact', grade: 'n/a', why: 'one-off' },
  ],
  debt: [], frozen: 0, today: '2026-12-17', exists: () => true,
});
const errs = (patch) => audit({ ...base(), ...patch });

test('4mx: a clean fixture passes', () => {
  assert.deepEqual(errs({}), []);
});

test('4mx: an entry with no record fails', () => {
  const b = base();
  assert.match(errs({ records: b.records.slice(1) })[0], /no record: 9aa/);
});

test('4mx: a range record must list every id', () => {
  const r = { f: 'a', id: '9aa', range: ['9aa', '9ab'], class: 'fact',
    grade: 'n/a', why: 'x' };
  assert.match(errs({ records: [r] }).join(), /range needs covers/);
  assert.deepEqual(errs({ records: [{ ...r, covers: ['9ab'] }] }), []);
});

test('4mx: a rule not enforced and not in debt fails', () => {
  const r = { f: 'a', id: '9aa', class: 'rule', grade: 'text only' };
  const out = errs({ records: [r, base().records[1]] });
  assert.match(out.join(), /9aa: not enforced, no debt/);
});

test('4mx: enforced needs existing evidence with a test file', () => {
  const r = (evidence) => ({ f: 'a', id: '9aa', class: 'rule',
    grade: 'enforced', evidence });
  const rest = [base().records[1]];
  assert.match(errs({ records: [r(['doc.md']), ...rest] }).join(),
    /no test file/);
  assert.match(errs({ records: [r(['a.test.mjs']), ...rest],
    exists: () => false }).join(), /no file a.test.mjs/);
});

test('4mx: a fact or superseded record needs a why', () => {
  const r = { f: 'a', id: '9ab', class: 'superseded', grade: 'n/a' };
  const out = errs({ records: [base().records[0], r] });
  assert.match(out.join(), /needs a one-line why/);
});

test('4mx: a record with no class or grade fails', () => {
  const r = { f: 'a', id: '9ab' };
  const out = errs({ records: [base().records[0], r] }).join();
  assert.match(out, /bad class/);
  assert.match(out, /bad grade/);
});

test('4mx: debt cannot grow, name a stranger or pass its date', () => {
  const d = { id: '9aa', due: '2026-12-20' };
  const text = errs({ debt: [d], frozen: 1 });
  assert.deepEqual(text, []);
  assert.match(errs({ debt: [d] }).join(), /frozen at 0/);
  assert.match(errs({ debt: [{ ...d, id: '9zz' }], frozen: 1 }).join(),
    /9zz: not in the ledger/);
  assert.match(errs({ debt: [{ ...d, due: '2026-12-16' }], frozen: 1 })
    .join(), /passed/);
  assert.match(errs({ debt: [{ ...d, due: '20 Dec' }], frozen: 1 })
    .join(), /YYYY-MM-DD/);
});

test('4mx: both id forms and hyphen ids are read', () => {
  const ids = ledgerIds('### 1a. A\n- **4mh** (x)\n### 4lz-a. B\ntext\n'
    + '### 4ef correction (lead)');
  assert.deepEqual([...ids], ['1a', '4mh', '4lz-a', '4ef-c']);
});

test('4mx: a rule added after the freeze waits two days at most', () => {
  const d = { id: '9aa', due: '2026-12-19', added: '2026-12-17' };
  assert.deepEqual(errs({ debt: [d] }).filter((x) =>
    !x.startsWith('debt 9aa: not in')), []);
  assert.match(errs({ debt: [{ ...d, due: '2026-12-20' }] }).join(),
    /due by then \+ 2/);
});

test('4ql: only an owner entry in the ledger may move a new rule\'s date',
  () => {
    const d = { id: '9aa', due: '2026-12-30', added: '2026-12-17' };
    assert.match(errs({ debt: [d], frozen: 0 }).join(), /due by then \+ 2/);
    assert.deepEqual(errs({ debt: [{ ...d, redatedBy: '9ab' }] }), []);
    assert.match(errs({ debt: [{ ...d, redatedBy: '9zz' }] }).join(),
      /redated by 9zz, not in the ledger/);
  });
