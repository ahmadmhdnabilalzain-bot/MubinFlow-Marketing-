#!/usr/bin/env node
// QC minutes where a package's fixed check replaces the per-version
// one for the files inside it. Usage: qc-minutes.mjs spec.json
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export function qcMinutes(spec) {
  const passes = spec.passes ?? 1;
  const hours = spec.productiveHours ?? 6;
  let real = 0;
  let singles = 0;
  const packages = new Set();
  for (const f of spec.files) {
    real += f.runtime * passes;
    if (f.package) packages.add(f.package);
    else singles += 1;
  }
  const fixed = singles * spec.singleFixed
    + [...packages].reduce((s, p) => s + spec.packageFixed[p], 0);
  const total = Math.round((real + fixed) * 100) / 100;
  return { singles, packages: packages.size, realTime: real, fixed, total,
    days: Math.round((total / 60 / hours) * 100) / 100 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: qc-minutes.mjs spec.json');
    process.exit(2);
  }
  console.log(JSON.stringify(
    qcMinutes(JSON.parse(fs.readFileSync(file, 'utf8'))), null, 2));
}
