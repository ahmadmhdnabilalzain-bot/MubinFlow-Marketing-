#!/usr/bin/env node
// Writes skills/judge-standards and docs/standards/judge-standards.md
// from the contract and the org files (LEDGER 4ok, 4ol). `--check`
// writes nothing and exits 1 when a file differs, is missing or stray.
// Run with the tsx loader: node --import tsx tools/gen-judge-standards.mjs
import fs from 'node:fs';
import path from 'node:path';
import {
  buildDoc, buildJudgeStandards, DOC, SKILL_DIR,
} from './lib/judge-standards.mjs';

const check = process.argv.includes('--check');
const files = buildJudgeStandards('.');
const want = new Map(Object.entries(files).map(([n, t]) => [
  path.join(SKILL_DIR, n), t]));
want.set(DOC, buildDoc(files));

const stale = [];
if (!check) fs.mkdirSync(SKILL_DIR, { recursive: true });
for (const [file, text] of want) {
  const have = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (have === text) continue;
  stale.push(file);
  if (!check) fs.writeFileSync(file, text);
}
const have = fs.existsSync(SKILL_DIR) ? fs.readdirSync(SKILL_DIR) : [];
for (const n of have) {
  const f = path.join(SKILL_DIR, n);
  if (!want.has(f)) { stale.push(f); if (!check) fs.rmSync(f); }
}
if (check && stale.length > 0) {
  console.error(`stale: ${stale.join(', ')}; run npm run gen`);
  process.exit(1);
}
console.log(stale.length === 0 ? 'judge-standards is up to date'
  : `wrote ${stale.length} file(s)`);
