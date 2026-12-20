// What is wrong with the register, as plain words (LEDGER 4tn, 4tp).
// Pure: the caller passes the rows, the gate index and file readers.
import { joinPieces, squash } from './rules-register-parse.mjs';
import { PLANNED } from './rules-register-spec.mjs';

const TAGS = new Set(['page', 'picture', '3D', 'logo', 'card', 'copy',
  'arabic', 'seo', 'flow', 'process']);
const CHECKS = new Set(['code', 'pre-make', 'review', 'n/a']);

function gateProblems(r, ctx) {
  const e = [];
  for (const g of r.gate ?? []) {
    const x = ctx.index.get(g);
    if (!x) { e.push(`${r.id}: gate ${g} is not in the gate index`); continue; }
    if (!ctx.exists(x.file)) e.push(`${r.id}: gate file ${x.file} is missing`);
    const t = ctx.exists(x.test) ? ctx.read(x.test) : null;
    if (t === null) e.push(`${r.id}: test ${x.test} is missing`);
    else if (!t.includes(x.needle)) {
      e.push(`${r.id}: test ${x.test} never mentions ${x.needle}`);
    }
  }
  for (const p of r.evidence ?? []) {
    if (!ctx.exists(p)) e.push(`${r.id}: evidence ${p} is missing`);
  }
  return e;
}

function plannedProblems(r, ctx) {
  const target = PLANNED[r.planned];
  if (!target) return [`${r.id}: unknown planned target ${r.planned}`];
  const built = ctx.listDir(target.dir).filter((f) => target.re.test(f));
  return built.length ? [`${r.id}: planned ${r.planned} now exists `
    + `(${built[0]}); name its gate and test`] : [];
}

function rowProblems(r, ctx) {
  const e = [];
  if (!CHECKS.has(r.check)) e.push(`${r.id}: check ${r.check}`);
  if (!r.words?.length) e.push(`${r.id}: no owner words`);
  if (!r.applies?.length || r.applies.some((t) => !TAGS.has(t))) {
    e.push(`${r.id}: applies-to ${JSON.stringify(r.applies)}`);
  }
  if (r.check === 'n/a') {
    if (joinPieces(r.reason ?? '').length < 5) e.push(`${r.id}: no reason`);
  } else if (r.check === 'review') {
    if (joinPieces(r.reason ?? '').length < 30) e.push(`${r.id}: no reason`);
    for (const a of r.also ?? []) {
      if (!ctx.index.has(a) && !ctx.exists(a)) {
        e.push(`${r.id}: also ${a} is not a gate or file`);
      }
    }
  } else if (r.planned) e.push(...plannedProblems(r, ctx));
  else if (!r.gate?.length && !r.evidence?.length) {
    e.push(`${r.id}: ${r.check} names no gate`);
  } else e.push(...gateProblems(r, ctx));
  return e;
}

/** Problems of every row, duplicate ids, and items with no row. */
export function registerProblems(rows, ctx) {
  const e = [];
  const seen = new Set();
  for (const r of rows) {
    if (seen.has(r.id)) e.push(`${r.id}: id used twice`);
    seen.add(r.id);
    e.push(...rowProblems(r, ctx));
  }
  for (const id of ctx.expectedIds) {
    if (!seen.has(id)) e.push(`no row for ${id}`);
  }
  for (const id of ctx.expectedLedger) {
    if (!rows.some((r) => r.source?.ledger === id)) {
      e.push(`no row for ledger rule ${id}`);
    }
  }
  return e;
}

/** Each row's words must sit in its source text, unchanged. */
export function verbatimProblems(rows, textOf) {
  return rows.filter((r) => r.source?.file && !r.id.startsWith('am-'))
    .filter((r) => !squash(textOf(r)).includes(squash(joinPieces(r.words))))
    .map((r) => `${r.id}: words are not in ${r.source.file}`);
}
