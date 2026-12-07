#!/usr/bin/env node
// Runs one package's tests and also writes a JSON report into .check/,
// from which `tools/skip-line.mjs` counts what was skipped.
// Usage, from the package: node ../../tools/test-report.mjs <name>
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const name = process.argv[2];
if (!name) {
  console.error('usage: node tools/test-report.mjs <name>');
  process.exit(2);
}
const out = path.join(ROOT, '.check', `${name}.json`);
const r = spawnSync('pnpm', ['exec', 'vitest', 'run', '--passWithNoTests',
  '--reporter=default', '--reporter=json', `--outputFile.json=${out}`],
{ stdio: 'inherit' });
process.exit(r.status ?? 1);
