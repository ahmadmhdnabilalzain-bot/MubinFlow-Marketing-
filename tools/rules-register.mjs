#!/usr/bin/env node
// LEDGER 4tn, 4tp, 4ts: the register of every owner rule, org/rules-
// register.json. `build` writes it from the owner's files; `status`
// prints counts by source and by check; `check` fails when the file is
// out of date. Gate names and tests are checked by rules-register.test.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listRows, ownerRows } from './lib/rules-register-build.mjs';
import { ledgerRows, mistakeRows } from './lib/rules-register-ledger.mjs';
import { kindsOfTags, packKinds } from './lib/rules-kinds.mjs';
import { sweep, testTexts } from './lib/rules-sweep.mjs';
import { gradeLines, sweepLines } from './lib/rules-register-report.mjs';
import { wasCode } from './lib/rules-register-before.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FILE = 'org/rules-register.json';
const HEAD = { ledger: ['4tn', '4tp', '4ts'], note: [
  'Every owner rule that governs output, one row each, built by ',
  'tools/rules-register.mjs from the owner\'s own files. check is code ',
  '(a gate with a planted fault), pre-make (checked on the plan before ',
  'making, 4tp) or review (a person must see or read it; reason given). ',
  'planned names a gate another worker is building. Do not edit by ',
  'hand: run node tools/rules-register.mjs build.'] };

export function allRows(root = ROOT) {
  return [...listRows(root), ...ownerRows(root), ...ledgerRows(root),
    ...mistakeRows(root)].map((r) => ({ ...r,
    kinds: packKinds(kindsOfTags(r.applies)) }));
}

export const SWEEP = { files: 'docs/rules-register/files.json',
  lines: 'docs/rules-register/lines.json' };
const SWEEP_NOTE = ['Rule lines of every tracked file in scope (never, must,',
  'do not, ban, at most, ...): files.json one row per file, lines.json one',
  'row per rule line for the rule-bearing paths. Built by',
  'node tools/rules-register.mjs build; tools/rules-register-sweep.test',
  '.mjs fails when a file with a rule line has no row.'];
export const renderSweep = (rows) => `${JSON.stringify({ note: SWEEP_NOTE,
  rows }, null, 1)}\n`;

export const render = (rows) => `${JSON.stringify({ ...HEAD, rows }, null,
  1)}\n`;
export const load = (root = ROOT) => JSON.parse(fs.readFileSync(
  path.join(root, FILE), 'utf8')).rows;

const GROUPS = { L: 'ledger', own: 'owner-clauses', am: 'mistakes' };
const listKey = (r) => { const p = r.id.split('-')[0]; return GROUPS[p] ?? p; };

/** Counts per source group and per check, as printed lines. */
export function statusLines(rows) {
  const by = {};
  for (const r of rows) {
    const k = listKey(r);
    const c = r.planned ? `${r.check}-planned` : r.check;
    by[k] ??= { items: 0 };
    by[k].items++;
    by[k][c] = (by[k][c] ?? 0) + 1;
  }
  const cols = ['items', 'code', 'code-planned', 'pre-make',
    'pre-make-planned', 'review', 'n/a'];
  const head = ['items', 'code', 'planned', 'premake', 'pm-plan', 'review',
    'n/a'];
  const line = (k, v) => `${k.padEnd(14)}${cols.map((c) => String(v[c] ?? 0)
    .padStart(8)).join('')}`;
  const total = {};
  for (const v of Object.values(by)) {
    for (const c of cols) total[c] = (total[c] ?? 0) + (v[c] ?? 0);
  }
  const top = ''.padEnd(14) + head.map((c) => c.padStart(8)).join('');
  return [top, ...Object.entries(by).map(([k, v]) => line(k, v)),
  line('TOTAL', total), openLine(rows)];
}

/** Per source group: items, code before, code now, as printed lines. */
export function beforeLines(rows) {
  const by = {};
  for (const r of rows) {
    const k = listKey(r);
    by[k] ??= { items: 0, before: 0, code: 0, planned: 0, premake: 0,
      review: 0 };
    by[k].items++;
    if (wasCode(r)) by[k].before++;
    if (r.check === 'code' && !r.planned) by[k].code++;
    if (r.planned) by[k].planned++;
    if (r.check === 'pre-make' && !r.planned) by[k].premake++;
    if (r.check === 'review') by[k].review++;
  }
  const cols = ['items', 'before', 'code', 'planned', 'premake', 'review'];
  const f = (k, v) => k.padEnd(14) + cols.map((c) => String(v[c])
    .padStart(9)).join('');
  const tot = Object.fromEntries(cols.map((c) => [c, Object.values(by)
    .reduce((n, v) => n + v[c], 0)]));
  return [''.padEnd(14) + cols.map((c) => c.padStart(9)).join(''),
    ...Object.entries(by).map(([k, v]) => f(k, v)), f('TOTAL', tot)];
}

function openLine(rows) {
  const open = rows.filter((r) => r.reasonKey === 'open').length;
  const rev = rows.filter((r) => r.check === 'review').length;
  return `review: ${rev} (${open} open ledger rules with no code check `
    + `yet, ${rev - open} a person must see or read)`;
}

function main(argv) {
  const [cmd = 'status'] = argv;
  if (cmd === 'build') {
    fs.writeFileSync(path.join(ROOT, FILE), render(allRows()));
    const s = sweep(ROOT, testTexts(ROOT));
    fs.mkdirSync(path.join(ROOT, 'docs/rules-register'), { recursive: true });
    for (const k of ['files', 'lines']) {
      fs.writeFileSync(path.join(ROOT, SWEEP[k]), renderSweep(s[k]));
    }
    console.log(`wrote ${FILE}, ${SWEEP.files}, ${SWEEP.lines}`);
  } else if (cmd === 'check') {
    const same = fs.readFileSync(path.join(ROOT, FILE), 'utf8')
      === render(allRows());
    console.log(same ? 'register is current' : 'register is stale: run build');
    return same ? 0 : 1;
  } else if (cmd === 'sweep') console.log(sweepLines(ROOT).join('\n'));
  else if (cmd === 'gaps') console.log(gradeLines(ROOT).join('\n'));
  else if (cmd === 'before') console.log(beforeLines(load()).join('\n'));
  else console.log(statusLines(load()).join('\n'));
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
