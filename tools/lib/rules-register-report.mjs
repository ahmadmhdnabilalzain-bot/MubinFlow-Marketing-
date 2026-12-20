// Printed reports of the register: the sweep counts and every rule the
// ledger map grades partial, text only or missing, named.
import fs from 'node:fs';
import path from 'node:path';

const rd = (root, f) => JSON.parse(fs.readFileSync(path.join(root, f),
  'utf8'));

/** Per directory and check, for the two sweep files. */
export function sweepLines(root) {
  const by = {};
  for (const k of ['files', 'lines']) {
    for (const r of rd(root, `docs/rules-register/${k}.json`).rows) {
      const id = [].concat(r.id).join('');
      const d = id.split('/').slice(0, 2).join('/');
      by[d] ??= { rows: 0, rules: 0, code: 0, review: 0 };
      by[d].rows++;
      by[d].rules += r.rules ?? 1;
      by[d][r.check]++;
    }
  }
  const f = (k, v) => `${k.padEnd(34)}${[v.rows, v.rules, v.code, v.review]
    .map((n) => String(n).padStart(8)).join('')}`;
  const top = Object.entries(by).sort((a, b) => b[1].rules - a[1].rules);
  const tot = top.reduce((a, [, v]) => ({ rows: a.rows + v.rows,
    rules: a.rules + v.rules, code: a.code + v.code,
    review: a.review + v.review }), { rows: 0, rules: 0, code: 0,
    review: 0 });
  return [`${''.padEnd(34)}    rows   rules    code  review`,
    ...top.slice(0, 25).map(([k, v]) => f(k, v)),
    f(`other (${top.length - 25} dirs)`, top.slice(25).reduce((a, [, v]) => (
      { rows: a.rows + v.rows, rules: a.rules + v.rules,
        code: a.code + v.code, review: a.review + v.review }),
    { rows: 0, rules: 0, code: 0, review: 0 })), f('TOTAL', tot)];
}

/** Ledger-map ids by grade (partial, text only, missing, conflict). */
export function gradeLines(root) {
  const by = {};
  const dir = path.join(root, 'org/ledger-map');
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    const j = rd(root, `org/ledger-map/${f}`);
    for (const r of Array.isArray(j) ? j : j.rows) {
      if (r.class === 'rule' && r.grade !== 'enforced') {
        (by[r.grade] ??= []).push(r.id);
      }
    }
  }
  return Object.entries(by).map(([g, ids]) => `${g} (${ids.length}): ${
    ids.join(' ')}`);
}
