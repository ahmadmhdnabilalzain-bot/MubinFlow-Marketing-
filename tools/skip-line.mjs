#!/usr/bin/env node
// Prints one line: how many rendered tests ran and how many were skipped
// (for want of the studio assets or a browser). Reads the JSON reports the
// studio and media-studio test runs write into .check/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPORTS = ['studio', 'media-studio'];

export function count(report) {
  let ran = 0;
  let skipped = 0;
  for (const f of report.testResults ?? []) {
    for (const t of f.assertionResults ?? []) {
      if (t.status === 'passed') ran += 1;
      else if (t.status === 'skipped' || t.status === 'pending') skipped += 1;
    }
  }
  return { ran, skipped };
}

export function line(root = ROOT) {
  let ran = 0;
  let skipped = 0;
  const missing = [];
  for (const name of REPORTS) {
    const file = path.join(root, '.check', `${name}.json`);
    if (!fs.existsSync(file)) { missing.push(name); continue; }
    const c = count(JSON.parse(fs.readFileSync(file, 'utf8')));
    ran += c.ran;
    skipped += c.skipped;
  }
  if (missing.length > 0) {
    return `RENDERED TESTS: no report from ${missing.join(', ')}`;
  }
  return skipped === 0 ? `rendered tests: ${ran} ran, none skipped`
    : `RENDERED TESTS SKIPPED FOR WANT OF ASSETS OR A BROWSER: ${skipped} `
      + `(${ran} ran); run \`pnpm --filter @payroll/marketing-studio assets\``;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(line());
}
