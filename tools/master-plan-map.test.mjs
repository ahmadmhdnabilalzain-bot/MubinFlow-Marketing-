// LEDGER 4nn: the master build plan is mapped against the repository.
// Every numbered plan heading (1 to 19), every phase and the three
// release headings have a row in org/master-plan-map.json with a
// status and a gap; a row that says held (or cites a file) names files
// that exist; every ledger id a row or conflict cites is in LEDGER.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.PLAN_MAP_ROOT || path.resolve(HERE, '..');
const STATUS = new Set(['held', 'partial', 'missing', 'out']);
const SLUG_17 = ['bundle', 'segment', 'not-first'];
const RIVALS = { '2.1': 'w-social-beat', '2.2': 'w-brand-beat',
  '2.3': 'w-seo-beat', '2.4': 'w-effects-beat' };

/** The row keys the plan's headings call for: "4.3", "15.P5", ... */
export function planKeys(text) {
  const keys = [];
  let sec = 0;
  let n17 = 0;
  for (const l of text.split('\n')) {
    let m = /^## (\d+)\. /.exec(l);
    if (m) {
      sec = Number(m[1]);
      if (sec > 19) break;
      keys.push(m[1]);
      continue;
    }
    m = /^### (\d+\.\d+) /.exec(l);
    if (m) { keys.push(m[1]); continue; }
    m = /^### Phase (\d)\b/.exec(l);
    if (m) { keys.push(`15.P${m[1]}`); continue; }
    if (sec === 17 && l.startsWith('### ')) keys.push(`17.${SLUG_17[n17++]}`);
  }
  return keys;
}

export function hasLedgerId(ledger, id) {
  const re = new RegExp(`^(?:- \\*\\*|### )${id}(?:\\*\\*|[.\\s:]|$)`, 'm');
  return re.test(ledger);
}

function rowErrors(r, ctx) {
  const e = [];
  const at = `row ${r.id}`;
  if (!STATUS.has(r.status)) e.push(`${at}: bad status ${r.status}`);
  const gap = Array.isArray(r.gap) ? r.gap.join(' ').trim() : '';
  if (!gap) e.push(`${at}: no gap`);
  const where = Array.isArray(r.where) ? r.where : [];
  if (r.status === 'held' && where.length === 0) {
    e.push(`${at}: held but cites no file`);
  }
  for (const p of where) {
    if (!ctx.exists(p)) e.push(`${at}: no such path ${p}`);
  }
  for (const id of r.ledger || []) {
    if (!hasLedgerId(ctx.ledger, id)) e.push(`${at}: no ledger ${id}`);
  }
  if (r.status === 'out' && !(r.ledger || []).length) {
    e.push(`${at}: out needs the ledger rule that puts it out`);
  }
  const worker = RIVALS[r.id];
  if (worker && !(r.status === 'partial' && gap.includes(worker))) {
    e.push(`${at}: rival row must be partial and name ${worker}`);
  }
  return e;
}

function conflictErrors(c, rowIds, ctx) {
  const e = [];
  const at = `conflict ${c.id}`;
  for (const k of ['plan', 'ledgerText', 'note']) {
    if (!Array.isArray(c[k]) || !c[k].join(' ').trim()) {
      e.push(`${at}: no ${k}`);
    }
  }
  if (!(c.rows || []).length) e.push(`${at}: names no row`);
  for (const r of c.rows || []) {
    if (!rowIds.has(r)) e.push(`${at}: no row ${r}`);
  }
  for (const id of c.ledger || []) {
    if (!hasLedgerId(ctx.ledger, id)) e.push(`${at}: no ledger ${id}`);
  }
  if (!(c.ledger || []).length) e.push(`${at}: cites no ledger id`);
  return e;
}

export function audit({ keys, map, ledger, exists }) {
  const ctx = { ledger, exists };
  const e = [];
  const rows = Array.isArray(map.rows) ? map.rows : [];
  const ids = rows.map((r) => r.id);
  const rowIds = new Set(ids);
  for (const k of keys) if (!rowIds.has(k)) e.push(`no row for plan ${k}`);
  const known = new Set(keys);
  for (const id of ids) if (!known.has(id)) e.push(`row ${id}: no heading`);
  if (rowIds.size !== ids.length) e.push('duplicate row id');
  for (const r of rows) e.push(...rowErrors(r, ctx));
  for (const c of map.conflicts || []) {
    e.push(...conflictErrors(c, rowIds, ctx));
  }
  if (!(map.conflicts || []).length) e.push('no conflicts listed');
  return e;
}

function load() {
  const p = (f) => path.join(ROOT, f);
  return {
    keys: planKeys(fs.readFileSync(
      p('docs/history/chat-owner-master-build-plan.md'), 'utf8')),
    map: JSON.parse(fs.readFileSync(p('org/master-plan-map.json'), 'utf8')),
    ledger: fs.readFileSync(p('LEDGER.md'), 'utf8'),
    exists: (f) => fs.existsSync(p(f)),
  };
}

test('4nn: the real map covers the real plan', () => {
  const d = load();
  assert.ok(d.keys.length >= 80, `only ${d.keys.length} plan keys read`);
  assert.deepEqual(audit(d), []);
});

const base = () => ({
  keys: ['1', '2', '2.1'],
  map: {
    rows: [
      { id: '1', status: 'held', where: ['a'], gap: ['x'], ledger: ['9aa'] },
      { id: '2', status: 'partial', where: [], gap: ['y'], ledger: [] },
      { id: '2.1', status: 'partial', where: [], ledger: [],
        gap: ['built by w-social-beat'] },
    ],
    conflicts: [{ id: 'C1', rows: ['1'], plan: ['p'], ledgerText: ['l'],
      ledger: ['9aa'], note: ['n'] }],
  },
  ledger: '- **9aa** (2026-12-17) a rule\n',
  exists: () => true,
});
const errs = (patch) => audit({ ...base(), ...patch });
const withRows = (f) => {
  const b = base();
  f(b.map);
  return b;
};

test('4nn: a clean fixture passes', () => {
  assert.deepEqual(errs({}), []);
});

test('4nn: a plan heading with no row fails', () => {
  const e = errs({ keys: ['1', '2', '2.1', '3'] });
  assert.deepEqual(e, ['no row for plan 3']);
});

test('4nn: a row with no heading fails', () => {
  const b = withRows((m) => m.rows.push({ id: '9', status: 'held',
    where: ['a'], gap: ['x'], ledger: [] }));
  assert.ok(audit(b).includes('row 9: no heading'));
});

test('4nn: a held row citing a missing path fails', () => {
  const b = withRows(() => {});
  const e = audit({ ...b, exists: () => false });
  assert.ok(e.includes('row 1: no such path a'));
});

test('4nn: a held row with no path fails', () => {
  const b = withRows((m) => { m.rows[0].where = []; });
  assert.ok(audit(b).includes('row 1: held but cites no file'));
});

test('4nn: a row with no status or no gap fails', () => {
  const b = withRows((m) => {
    delete m.rows[1].status;
    m.rows[0].gap = [];
  });
  const e = audit(b);
  assert.ok(e.includes('row 2: bad status undefined'));
  assert.ok(e.includes('row 1: no gap'));
});

test('4nn: an unknown ledger id in a row or conflict fails', () => {
  const b = withRows((m) => {
    m.rows[0].ledger = ['9zz'];
    m.conflicts[0].ledger = ['9yy'];
  });
  const e = audit(b);
  assert.ok(e.includes('row 1: no ledger 9zz'));
  assert.ok(e.includes('conflict C1: no ledger 9yy'));
});

test('4nn: a conflict naming no row, or one text only, fails', () => {
  const b = withRows((m) => {
    m.conflicts[0].rows = ['7'];
    m.conflicts[0].ledgerText = [];
  });
  const e = audit(b);
  assert.ok(e.includes('conflict C1: no row 7'));
  assert.ok(e.includes('conflict C1: no ledgerText'));
});

test('4nn: a rival row not partial or not naming its worker fails', () => {
  const b = withRows((m) => { m.rows[2].gap = ['nothing']; });
  assert.ok(audit(b).some((x) => x.includes('name w-social-beat')));
});

test('4nn: an out row needs the ledger rule', () => {
  const b = withRows((m) => {
    m.rows[1].status = 'out';
  });
  assert.ok(audit(b).includes('row 2: out needs the ledger rule that '
    + 'puts it out'));
});

test('4nn: plan keys read the numbered, phase and release headings', () => {
  const text = ['## 1. A', '### 1.1 B', '## 15. R', '### Phase 0 — x',
    '## 17. F', '### Recommended', '### Initial', '### What not',
    '## 20. Refs', '### 20.1 Z'].join('\n');
  assert.deepEqual(planKeys(text), ['1', '1.1', '15', '15.P0', '17',
    '17.bundle', '17.segment', '17.not-first']);
});
