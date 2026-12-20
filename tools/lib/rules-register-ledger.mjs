// Every other owner rule in LEDGER.md, and the register of agent
// mistakes (LEDGER 4pt), as register rows. The ledger map (org/
// ledger-map) says whether a rule is enforced and by which test.
import fs from 'node:fs';
import path from 'node:path';
import { ledgerEntries, pieces, joinPieces } from './rules-register-parse.mjs';
import { appliesTo } from './rules-register-spec.mjs';
import { LISTED } from './rules-register-build.mjs';

const TEST = /(\.test\.(mjs|ts)$|^tests\/|\/tests\/)/;
const readJson = (root, f) => JSON.parse(fs.readFileSync(
  path.join(root, f), 'utf8'));

function mapRecords(root) {
  const dir = path.join(root, 'org/ledger-map');
  const by = new Map();
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    const j = readJson(root, `org/ledger-map/${f}`);
    for (const r of Array.isArray(j) ? j : j.rows) {
      by.set(r.id, r);
      for (const c of r.covers ?? []) if (!by.has(c)) by.set(c, r);
    }
  }
  return by;
}

const testsOf = (r) => (r.evidence ?? []).filter((e) => !e.startsWith('test: '))
  .map((e) => e.split(': ')[0]).filter((p) => TEST.test(p));

function openReason(r, debt) {
  const plan = [debt?.plan].flat().filter(Boolean).join(' ');
  const why = r.why ?? r.fix ?? '';
  return `no code check fails on a breach yet (ledger map: ${r.grade}). `
    + `${plan || why}`.trim();
}

/** One row per ledger rule the lists and clauses do not already split. */
export function ledgerRows(root) {
  const ents = ledgerEntries(fs.readFileSync(path.join(root, 'LEDGER.md'),
    'utf8'));
  const recs = mapRecords(root);
  const debt = new Map(readJson(root, 'org/ledger-debt.json')
    .map((d) => [d.id, d]));
  const out = [];
  for (const [id, text] of ents) {
    const r = recs.get(id);
    if (!r || r.class !== 'rule' || LISTED.has(id)) continue;
    const applies = appliesTo([], text);
    const base = { id: `L-${id}`, source: { ledger: id, file: 'LEDGER.md' },
      words: pieces(text), applies: applies.length ? applies : ['process'] };
    const tests = testsOf(r);
    out.push(r.grade === 'enforced' && tests.length
      ? { ...base, check: 'code', evidence: tests }
      : { ...base, check: 'review', reasonKey: 'open',
        reason: pieces(openReason(r, debt.get(id))),
        ...(tests.length ? { also: tests } : {}) });
  }
  return out;
}

/** One row per entry of org/mistakes-of-agents.json. */
export function mistakeRows(root) {
  const list = readJson(root, 'org/mistakes-of-agents.json').mistakes;
  return list.map((m) => {
    const base = { id: m.id, source: { ledger: '4pt',
      file: 'org/mistakes-of-agents.json' },
    words: pieces(joinPieces(m.what)),
    applies: appliesTo(['flow'], joinPieces(m.what)) };
    if (m.kind === 'client-correction') {
      return { ...base, check: 'review', reasonKey: 'process',
        reason: pieces(joinPieces(m.why)) };
    }
    return { ...base, check: 'code', evidence: [joinPieces(m.test.file)] };
  });
}
