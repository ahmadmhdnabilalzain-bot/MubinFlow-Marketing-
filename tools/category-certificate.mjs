#!/usr/bin/env node
// LEDGER 4nu: the certificate of one category, printed from the data and
// the checks only, never written by hand. A category is closed when every
// reference is seen and studied on every aspect, every page kind of its
// site map is captured, and the tests that prove the floor gate and the
// agents use it are in the ledger map and exist.
//   node tools/category-certificate.mjs <website|seo|brand|social>
import fs from 'node:fs';
import { entryOf, loadAll, required, run } from './check-visual-evidence.mjs';
import { ASPECTS, CATEGORIES, pagesByKind } from './lib/visual-aspects.mjs';
import { pathToFileURL } from 'node:url';

const INJECT = ['4nt', '4nu'];
const ledgerRows = () => JSON.parse(fs.readFileSync(
  'org/ledger-map/4lc-4mx.json', 'utf8'));

/** Where each aspect of a reference stands: "covered" or "absent". */
export const aspectLine = (ref) => ASPECTS.map((n) => {
  const a = ref.aspects?.[n];
  return a === undefined ? `${n}:MISSING`
    : a.absent !== undefined ? `${n}:absent` : `${n}:covered`;
}).join(' ');

const kinds = (ref) => {
  const map = Object.keys(ref.mapKinds ?? {}).filter((k) => ref.mapKinds[k]);
  const have = pagesByKind(ref);
  const got = map.filter((k) => have[k]);
  const excused = map.filter((k) => !have[k] && ref.missingKinds?.[k]);
  return `${got.length}/${map.length} kinds`
    + (excused.length ? ` (${excused.length} excused)` : '')
    + (have.home ? '' : ' (no home)');
};

/** Proof rows: injected when mapped enforced and its files exist. */
export function injection(rows, exists = (p) => fs.existsSync(p)) {
  return INJECT.map((id) => {
    const r = rows.find((x) => x.id === id);
    const files = (r?.evidence ?? []).filter((e) => !e.startsWith('test:'))
      .map((e) => e.split(': ')[0]);
    const ok = r?.grade === 'enforced' && files.length
      && files.every(exists);
    return { id, ok: !!ok, tests: r?.evidence ?? [] };
  });
}

export function certificate(a, category, rows, now = Date.now(),
  exists = (p) => fs.existsSync(p)) {
  const refs = required(a).filter((r) => r.category === category);
  const ids = new Set(refs.map((r) => r.id));
  const problems = run(a, now).filter((p) => [...ids].some(
    (id) => p.includes(`reference ${id}:`) || p.includes(`rival ${id} `)));
  const lines = refs.map(({ id }) => {
    const r = entryOf(a, id);
    if (!r) return `${id}: no entry`;
    if (r.notSeen) return `${id}: NOT SEEN`;
    return `${id}: ${kinds(r)}; ${aspectLine(r)}`;
  });
  const inj = injection(rows, exists);
  const notSeen = refs.filter((r) => entryOf(a, r.id)?.notSeen)
    .map((r) => r.id);
  const closed = refs.length > 0 && !problems.length && !notSeen.length
    && inj.every((i) => i.ok);
  return { category, count: refs.length, lines, problems, notSeen, inj,
    closed };
}

export function render(c) {
  const out = [`category ${c.category}: ${c.count} references`];
  out.push(...c.lines.map((l) => `  ${l}`));
  out.push(`not seen: ${c.notSeen.join(', ') || 'none'}`);
  out.push(`open problems: ${c.problems.length}`);
  out.push(...c.problems.slice(0, 40).map((p) => `  ${p}`));
  for (const i of c.inj) {
    out.push(i.ok ? `injected ${i.id}: ${i.tests.join('; ')}`
      : `not yet injected ${i.id}: no enforced test in the ledger map`);
  }
  out.push(c.closed ? `CLOSED: ${c.category}` : `NOT CLOSED: ${c.category}`);
  return out.join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const cat = process.argv[2];
  if (!CATEGORIES.includes(cat)) {
    console.error(`usage: category-certificate.mjs <${CATEGORIES.join('|')}>`);
    process.exit(2);
  }
  const c = certificate(loadAll(), cat, ledgerRows());
  console.log(render(c));
  process.exit(c.closed ? 0 : 1);
}
