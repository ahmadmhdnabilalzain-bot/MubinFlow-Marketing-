#!/usr/bin/env node
// Fails on any banned UI pattern (LEDGER 4sd-4sh, 4sz) that code can see
// in lab/ and apps/ (and any path given). Existing breaches are listed in
// org/ui-bans-baseline.json by file and rule; a new one fails, and the
// baseline may only shrink. Mark a reviewed exception on its line:
//   ui-bans-allow: <rule-id>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GATES } from './lib/ui-bans.mjs';
import {
  exempt, fixtureProblems, readFixtures,
} from './lib/ui-bans-fixtures.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BASELINE = path.join(ROOT, 'org', 'ui-bans-baseline.json');
export const DEFAULT_ROOTS = ['lab', 'apps'];
const EXTS = new Set(['.html', '.css', '.tsx', '.ts', '.mjs', '.js', '.svg']);
const SKIP = new Set(['node_modules', 'dist', '.next', '.cache', 'test-results',
  'playwright-report', 'vendor']);
const TESTISH = /\.(?:test|spec)\.[cm]?[jt]sx?$|\.d\.ts$|\.min\./;

function walk(p, out) {
  const st = fs.statSync(p, { throwIfNoEntry: false });
  if (!st) return;
  if (st.isFile()) { out.push(p); return; }
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    if (e.isDirectory() && (SKIP.has(e.name) || e.name.startsWith('.next'))) {
      continue;
    }
    walk(path.join(p, e.name), out);
  }
}

export function listTargets(paths) {
  const all = [];
  for (const p of paths) walk(path.resolve(p), all);
  return all.filter((f) => EXTS.has(path.extname(f)) && !TESTISH.test(f)
    && !/\/tests?\//.test(f)).sort();
}

const rel = (abs) => path.relative(ROOT, abs).split(path.sep).join('/');

// A minified file is not a way past the scan: long lines are broken
// after tags, braces and semicolons so every detector sees short lines.
export function unminify(text) {
  if (!text.split('\n').some((l) => l.length > 2000)) return text;
  return text.replace(/([>;{}])(?=[^\n])/g, '$1\n');
}

export function scanText(relPath, text, fixtures = readFixtures()) {
  text = unminify(text);
  const ext = path.extname(relPath);
  const lines = text.split('\n');
  const out = [];
  for (const g of GATES) {
    if (!g.exts.includes(ext)) continue;
    for (const f of g.detect({ rel: relPath, ext, text })) {
      const here = `${lines[f.line - 1] ?? ''}${lines[f.line - 2] ?? ''}`;
      if (exempt(g.id, relPath, fixtures)) continue;
      if (new RegExp(`ui-bans-allow:\\s*${g.id}\\b`).test(here)) continue;
      out.push({ rule: g.id, line: f.line, why: f.why, file: relPath });
    }
  }
  return out;
}

// `progress(done, total, file, ms)` is called after every file.
export function scanFiles(files, progress = () => {}) {
  const fixtures = readFixtures();
  return files.flatMap((f, i) => {
    const t = Date.now();
    const out = scanText(rel(f), fs.readFileSync(f, 'utf8'), fixtures);
    progress(i + 1, files.length, rel(f), Date.now() - t);
    return out;
  });
}

// One line to stderr every 250 files, and for any file over a second.
function printProgress(done, total, file, ms) {
  if (ms > 1000) console.error(`ui-bans: slow file ${file} (${ms} ms)`);
  if (done % 250 === 0 || done === total) {
    console.error(`ui-bans: scanned ${done} of ${total} files`);
  }
}

// breaches -> { "path": { rule: count } }
export function countBy(findings) {
  const m = {};
  for (const f of findings) {
    m[f.file] ??= {};
    m[f.file][f.rule] = (m[f.file][f.rule] ?? 0) + 1;
  }
  return m;
}

function flatten(tree, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}/${k}` : k;
    if (Object.values(v).every((x) => typeof x === 'number')) out[key] = v;
    else flatten(v, key, out);
  }
  return out;
}

function nest(flat) {
  const tree = {};
  for (const [file, rules] of Object.entries(flat)) {
    let node = tree;
    const parts = file.split('/');
    parts.slice(0, -1).forEach((p) => { node = node[p] ??= {}; });
    node[parts.at(-1)] = rules;
  }
  return tree;
}

export function readBaseline(file = BASELINE) {
  if (!fs.existsSync(file)) return {};
  return flatten(JSON.parse(fs.readFileSync(file, 'utf8')).files ?? {});
}

export function writeBaseline(flat, file = BASELINE) {
  const note = 'Existing breaches by file and rule. It may only shrink.';
  const body = { note, files: nest(flat) };
  fs.writeFileSync(file, JSON.stringify(body, null, 1) + '\n');
}

// Compare breaches with the baseline: new ones and stale entries.
export function compare(found, base) {
  const fresh = [];
  const stale = [];
  for (const [file, rules] of Object.entries(found)) {
    for (const [rule, n] of Object.entries(rules)) {
      const had = base[file]?.[rule] ?? 0;
      if (n > had) fresh.push({ file, rule, now: n, had });
    }
  }
  for (const [file, rules] of Object.entries(base)) {
    for (const [rule, had] of Object.entries(rules)) {
      const n = found[file]?.[rule] ?? 0;
      if (n < had) stale.push({ file, rule, now: n, had });
    }
  }
  return { fresh, stale };
}

// The baseline after a shrink: counts fall, never rise, never appear.
export function shrink(found, base) {
  const out = {};
  for (const [file, rules] of Object.entries(base)) {
    for (const [rule, had] of Object.entries(rules)) {
      const n = Math.min(had, found[file]?.[rule] ?? 0);
      if (n > 0) (out[file] ??= {})[rule] = n;
    }
  }
  return out;
}

// A new gate's existing breaches join the baseline (named rules only).
export function adoptRules(found, base, names) {
  const out = structuredClone(base);
  for (const [file, rules] of Object.entries(found)) {
    for (const [rule, n] of Object.entries(rules)) {
      if (names.includes(rule) && !(out[file]?.[rule] > 0)) {
        (out[file] ??= {})[rule] = n;
      }
    }
  }
  return out;
}

function main(argv) {
  const init = argv.includes('--init');
  const update = argv.includes('--update');
  const list = argv.includes('--list');
  const given = argv.filter((a) => !a.startsWith('--'));
  const bad = fixtureProblems(readFixtures(), (r) => {
    const f = path.join(ROOT, r);
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  });
  bad.forEach((b) => console.error(`FIXTURE ${b}`));
  if (bad.length) return 1;
  const targets = listTargets(given.length ? given : DEFAULT_ROOTS);
  console.error(`ui-bans: scanning ${targets.length} files`);
  const findings = scanFiles(targets, printProgress);
  const found = countBy(findings);
  if (list) {
    for (const f of findings) {
      console.log(`${f.file}:${f.line} ${f.rule} ${f.why}`);
    }
  }
  if (init && !fs.existsSync(BASELINE)) {
    writeBaseline(found);
    console.log(`baseline written: ${Object.keys(found).length} files`);
    return 0;
  }
  const base = readBaseline();
  const adopt = argv.find((a) => a.startsWith('--adopt='));
  if (adopt) {
    writeBaseline(adoptRules(found, base, adopt.slice(8).split(',')));
    console.log('baseline adopted for ' + adopt.slice(8));
    return 0;
  }
  if (given.length) {
    for (const k of Object.keys(base)) {
      if (!targets.some((t) => rel(t) === k)) delete base[k];
    }
  }
  const { fresh, stale } = compare(found, base);
  if (update && !given.length) {
    writeBaseline(shrink(found, base));
    console.log('baseline shrunk');
    return fresh.length ? 1 : 0;
  }
  return report(fresh, stale, findings, targets.length);
}

function report(fresh, stale, findings, files) {
  for (const f of fresh) {
    const where = findings.filter((x) => x.file === f.file && x.rule === f.rule)
      .map((x) => `${x.line}: ${x.why}`).slice(0, 3).join('; ');
    console.error(`NEW ${f.file} [${f.rule}] ${f.had} -> ${f.now}  ${where}`);
  }
  for (const s of stale) {
    console.error(`STALE ${s.file} [${s.rule}] ${s.had} -> ${s.now}: `
      + 'shrink the baseline (node tools/check-ui-bans.mjs --update)');
  }
  const bad = fresh.length + stale.length;
  console.log(`ui-bans: ${files} files, ${findings.length} breaches, `
    + `${fresh.length} new, ${stale.length} stale`);
  return bad ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
