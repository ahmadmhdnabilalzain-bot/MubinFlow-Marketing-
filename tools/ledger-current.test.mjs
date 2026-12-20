// LEDGER 4uh: the ledger holds only rules in force. When a later entry
// replaces an earlier one, the earlier one is removed from LEDGER.md and
// listed in docs/ledger/removed.md; the owner's own words never change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
// The ledger as it stood when 4uh was ruled, before any entry was removed.
export const BASE = 'a8c0511836a45dfd98c79f9ed996d81e9f5ef08f';
const flat = (s) => s.replace(/\s+/g, ' ').trim();

/** Entry id -> its text, for `### id.` sections and `- **id**` items. */
export function entryTexts(text) {
  const out = new Map();
  let id = null;
  for (const line of text.split('\n')) {
    const m = /^(?:- \*\*|### )([0-9][0-9a-z]*(?:-[a-z0-9]+)?)(?:\*\*|[.\s:]|$)/
      .exec(line);
    if (m) id = /^### \S+ correction/.test(line) ? `${m[1]}-c` : m[1];
    else if (/^## /.test(line)) id = null;
    if (id) out.set(id, `${out.get(id) || ''}\n${line}`);
  }
  return out;
}

/** The rows of docs/ledger/removed.md: whole entries and cut parts. */
const ROW = /^- (\S+) \| (\d{4}-\d{2}-\d{2}) \| (whole|part) \| (\S+) \| (.+)$/;
export function parseRemoved(text) {
  const rows = [];
  for (const line of text.split('\n')) {
    const m = ROW.exec(line);
    if (m) rows.push({ id: m[1], kind: m[3], by: m[4], why: m[5] });
    const c = /^ {2}cut: (.+)$/.exec(line);
    if (c && rows.length) rows[rows.length - 1].cut = c[1];
  }
  return rows;
}

export function quotes(body) {
  return new Set([...flat(body).matchAll(/"([^"]{8,600})"/g)].map((m) => m[1]));
}

export function currentErrors({ ledger, removed, mapIds, base, readings }) {
  const e = [];
  const texts = entryTexts(ledger);
  const gone = new Set(removed.map((r) => r.id));
  for (const r of removed) {
    if (r.kind === 'whole' && texts.has(r.id)) {
      e.push(`${r.id}: replaced by ${r.by} but still in the ledger`);
    }
    if (r.kind === 'part' && !r.cut) e.push(`${r.id}: part row has no cut`);
    if (r.kind === 'part' && r.cut && texts.has(r.id)
      && flat(texts.get(r.id)).includes(flat(r.cut))) {
      e.push(`${r.id}: part replaced by ${r.by} is still in the ledger`);
    }
  }
  for (const id of mapIds) {
    if (!texts.has(id) && !gone.has(id)) {
      e.push(`ledger map row ${id}: in neither the ledger nor removed.md`);
    }
  }
  return e.concat(quoteErrors({ texts, base, gone, readings }));
}

function quoteErrors({ texts, base, gone, readings }) {
  const e = [];
  const moved = flat(readings || '');
  for (const [id, body] of entryTexts(base)) {
    if (!texts.has(id)) continue;
    const now = quotes(texts.get(id));
    const was = quotes(body);
    for (const q of now) {
      if (!was.has(q)) {
        e.push(`${id}: quoted words changed: "${q.slice(0, 50)}"`);
      }
    }
    for (const q of was) {
      if (!now.has(q) && !gone.has(id) && !moved.includes(q)) {
        e.push(`${id}: quoted words lost: "${q.slice(0, 50)}"`);
      }
    }
  }
  return e;
}

function realBase() {
  try {
    return execFileSync('git', ['show', `${BASE}:LEDGER.md`],
      { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  } catch { return null; }
}

function loadRecords(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    out.push(...(Array.isArray(j) ? j : j.rows));
  }
  return out;
}

function load() {
  const r = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const ids = new Set();
  for (const row of loadRecords(path.join(ROOT, 'org/ledger-map'))) {
    ids.add(row.id);
    for (const c of row.covers || []) ids.add(c);
  }
  return { ledger: r('LEDGER.md'), mapIds: ids, base: realBase(),
    removed: parseRemoved(r('docs/ledger/removed.md')),
    readings: r('docs/ledger/readings.md') };
}

test('4uh: the real ledger holds only entries in force', (t) => {
  const real = load();
  assert.ok(real.removed.length > 20, 'removed.md has its rows');
  if (!real.base) return t.skip(`git has no ${BASE}`);
  assert.deepEqual(currentErrors(real), []);
});

const fixture = () => ({
  ledger: '### 9aa. Kept (owner, 2026-12-20)\n\n- Owner: "keep these words"\n',
  base: '### 9aa. Kept (owner, 2026-12-20)\n\n- Owner: "keep these words"\n'
    + '- **Card.** old part\n### 9ab. Gone (owner, 2026-12-20)\n- Owner: "x"\n',
  removed: [
    { id: '9ab', kind: 'whole', by: '9aa', why: 'r' },
    { id: '9aa', kind: 'part', by: '9aa', why: 'r', cut: '- **Card.** old' },
  ],
  mapIds: new Set(['9aa', '9ab']), readings: '',
});
const errs = (p) => currentErrors({ ...fixture(), ...p });

test('4uh: a clean fixture passes', () => {
  assert.deepEqual(errs({}), []);
});

test('4uh: an entry the removed list calls replaced fails', () => {
  const ledger = `${fixture().ledger}### 9ab. Gone (owner, 2026-12-20)\n`;
  assert.match(errs({ ledger }).join(), /9ab: replaced by 9aa but still/);
});

test('4uh: a cut part that is back in the ledger fails', () => {
  const ledger = `${fixture().ledger}- **Card.** old part\n`;
  assert.match(errs({ ledger }).join(), /9aa: part replaced by 9aa/);
});

test('4uh: a map row naming an unknown id fails', () => {
  const mapIds = new Set(['9aa', '9ab', '9zz']);
  assert.match(errs({ mapIds }).join(), /row 9zz: in neither/);
});

test('4uh: changed or lost owner words fail', () => {
  const ledger = fixture().ledger.replace('keep these', 'keep those');
  assert.match(errs({ ledger }).join(), /quoted words changed/);
  const lost = fixture().ledger.replace(/- Owner.*\n/, '- Owner: none\n');
  assert.match(errs({ ledger: lost, removed: [] }).join(),
    /quoted words lost/);
});
