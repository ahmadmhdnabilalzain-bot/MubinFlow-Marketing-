// Every other owner rule in LEDGER.md, and the register of agent
// mistakes (LEDGER 4pt), as register rows. The ledger map (org/
// ledger-map) says whether a rule is enforced and by which test.
import fs from 'node:fs';
import path from 'node:path';
import { joinPieces, ledgerEntries, pieces } from
  './rules-register-parse.mjs';
import { appliesTo, parseSpec } from './rules-register-spec.mjs';
import { OVERRIDE } from './rules-map-override.mjs';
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

/** The owner's own words in a ledger entry: its first double-quoted
 * stretch (the lead's rule text is not the owner's), at most 500
 * characters; with no quote, the start of the entry after its title. */
export function ownerWords(text) {
  const from = (s) => { const a = s.indexOf('"');
    const b = a < 0 ? -1 : s.indexOf('"', a + 1);
    return a >= 0 && b - a > 12 ? s.slice(a, b + 1) : null; };
  let rest = text;
  for (let k = 0; k < 6; k++) {
    const q = from(rest);
    if (q) return q.slice(0, 500);
    const next = rest.indexOf('"', rest.indexOf('"') + 1);
    if (next < 0) break;
    rest = rest.slice(next + 1);
  }
  const head = /^(?:### \S+\.? [^(]*\([^)]*\)\s*|- \*\*\S+\*\* \([^)]*\)\s*)/;
  const body = text.replace(head, '');
  return body.slice(0, 240);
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
    if (r && r.class !== 'rule') {
      out.push({ id: `L-${id}`, source: { ledger: id, file: 'LEDGER.md' },
        words: pieces(ownerWords(text)), applies: ['process'],
        check: 'n/a', reasonKey: r.class, reason: pieces(
          `${r.class} (ledger map): ${r.why ?? 'no reason filed'}`) });
      continue;
    }
    if (!r || LISTED.has(id)) continue;
    const applies = appliesTo([], text);
    const base = { id: `L-${id}`, source: { ledger: id, file: 'LEDGER.md' },
      words: pieces(ownerWords(text)),
      applies: applies.length ? applies : ['process'] };
    const tests = testsOf(r);
    if (OVERRIDE[id]) {
      out.push({ ...base, ...parseSpec(OVERRIDE[id]) });
      continue;
    }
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
