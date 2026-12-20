// LEDGER 4uh: the ledger holds only rules in force. When a later entry
// replaces an earlier one, the earlier one is removed from LEDGER.md and
// listed in docs/ledger/removed.md; the owner's own words never change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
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

/** The outermost quoted spans of a text. It throws, never skips, on a
 * quote mark it cannot pair; `\"` is an escaped mark, not a quote. */
export function quotes(body) {
  const t = flat(body);
  const out = new Set();
  let depth = 0;
  let start = -1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '"' || t[i - 1] === '\\') continue;
    const open = /[\s(\[]/.test(t[i - 1] || ' ') && !/\s/.test(t[i + 1] || ' ');
    if (open) {
      if (depth === 0) start = i + 1;
      depth++;
    } else {
      if (depth === 0) throw new Error(`closing quote with no opening at ${i}`);
      depth--;
      if (depth === 0) out.add(t.slice(start, i).trim());
    }
  }
  if (depth !== 0) throw new Error('a quote is opened and never closed');
  return out;
}

export function currentErrors({ ledger, removed, mapIds, frozen }) {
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
  return e.concat(quoteErrors({ texts, frozen, gone }));
}

/** The owner's quoted words, frozen per entry in owner-words.json (each
 * quote a list of short chunks), must stand in the ledger unchanged. */
export function thaw(frozen) {
  const out = {};
  for (const [id, qs] of Object.entries(frozen)) {
    out[id] = qs.map((q) => q.join(' '));
  }
  return out;
}

function quoteErrors({ texts, frozen, gone }) {
  const e = [];
  const words = thaw(frozen);
  for (const [id, body] of texts) {
    try {
      quotes(body);
    } catch (err) {
      e.push(`${id}: owner quote cannot be read: ${err.message}`);
    }
  }
  for (const [id, qs] of Object.entries(words)) {
    if (!texts.has(id)) {
      if (!gone.has(id)) e.push(`${id}: entry with owner words is missing`);
      continue;
    }
    let now;
    try {
      now = quotes(texts.get(id));
    } catch { continue; }
    for (const q of qs) {
      if (!now.has(q)) e.push(`${id}: quoted words lost: "${q.slice(0, 50)}"`);
    }
    const known = new Set(qs);
    for (const q of now) {
      if (!known.has(q)) {
        e.push(`${id}: quoted words changed: "${q.slice(0, 50)}"`);
      }
    }
  }
  return e;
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
  return { ledger: r('LEDGER.md'), mapIds: ids,
    removed: parseRemoved(r('docs/ledger/removed.md')),
    frozen: JSON.parse(r('docs/ledger/owner-words.json')) };
}

test('4uh: the real ledger holds only entries in force', () => {
  const real = load();
  assert.ok(real.removed.length > 20, 'removed.md has its rows');
  assert.ok(Object.keys(real.frozen).length > 100, 'owner words frozen');
  assert.deepEqual(currentErrors(real), []);
});

const fixture = () => ({
  ledger: '### 9aa. Kept (owner, 2026-12-20)\n\n- Owner: "keep these words"\n',
  removed: [
    { id: '9ab', kind: 'whole', by: '9aa', why: 'r' },
    { id: '9aa', kind: 'part', by: '9aa', why: 'r', cut: '- **Card.** old' },
  ],
  mapIds: new Set(['9aa', '9ab']),
  frozen: { '9aa': [['keep these', 'words']] },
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

test('4uh: changed, lost or missing owner words fail', () => {
  const ledger = fixture().ledger.replace('keep these', 'keep those');
  assert.match(errs({ ledger }).join(), /quoted words changed/);
  assert.match(errs({ ledger }).join(), /quoted words lost/);
  const none = '### 9aa. Kept (owner, 2026-12-20)\n';
  assert.match(errs({ ledger: none }).join(), /quoted words lost/);
  assert.match(errs({ ledger: '', removed: [] }).join(),
    /9aa: entry with owner words/);
});

test('4uh: an unreadable quote fails loudly, naming the entry', () => {
  const ledger = '### 9aa. Kept (owner, 2026-12-20)\n\n- Owner: "open\n';
  assert.match(errs({ ledger }).join(),
    /9aa: owner quote cannot be read: a quote is opened/);
  const stray = '### 9aa. Kept (owner, 2026-12-20)\n\n- Owner: stray" x\n';
  assert.match(errs({ ledger: stray }).join(), /9aa: owner quote cannot/);
});

test('4uh: a very long quote is frozen and checked, not skipped', () => {
  const words = Array.from({ length: 900 }, (_, i) => `w${i}`).join(' ');
  assert.ok(words.length > 3000);
  const chunks = words.match(/.{1,60}(\s|$)/g).map((c) => c.trim());
  const ledger = `### 9aa. Long (owner, 2026-12-20)\n\n- Owner: "${words}"\n`;
  const frozen = { '9aa': [chunks] };
  const ok = { ledger, removed: [], mapIds: new Set(['9aa']), frozen };
  assert.deepEqual(currentErrors(ok), []);
  const bad = ledger.replace('w450', 'w450x');
  assert.match(currentErrors({ ...ok, ledger: bad }).join(),
    /9aa: quoted words (changed|lost)/);
});

test('4uh: the nested quotes of the real ledger are read', () => {
  const q = quotes('- Owner: "a client like "nike" and "starbucks" fits"');
  assert.deepEqual([...q],
    ['a client like "nike" and "starbucks" fits']);
});
