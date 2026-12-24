#!/usr/bin/env node
// usage: node tools/site-vitals.mjs <build-dir> [--paths /,/ar/]
// Local Lighthouse budget run; needs LIGHTHOUSE_BIN (or lighthouse on
// the PATH) and CHROME_PATH (default /opt/pw-browsers chromium).
// Three runs, median reading. LIGHTHOUSE_CPU=1 lifts the phone-class
// CPU slowdown (4) on a machine that is itself slow; LIGHTHOUSE_IGNORE
// names audits to leave out (e.g. total-blocking-time) when even that
// machine cannot read them. Say so in any report.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSiteVitals } from './lib/site-vitals.mjs';

export const CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';

export async function main(argv) {
  const j = argv.indexOf('--paths');
  const dir = argv.find((a, k) => !a.startsWith('--')
    && (j < 0 || k !== j + 1));
  if (!dir) {
    console.error('usage: node tools/site-vitals.mjs <build-dir> '
      + '[--paths /,/ar/]');
    return 2;
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'site-vitals-'));
  const notes = [];
  const problems = await checkSiteVitals({ root: dir, notes,
    paths: j >= 0 ? argv[j + 1].split(',') : ['/'],
    bin: process.env.LIGHTHOUSE_BIN ?? 'lighthouse',
    chrome: process.env.CHROME_PATH ?? CHROME, tmp,
    cpu: process.env.LIGHTHOUSE_CPU,
    runs: Number(process.env.LIGHTHOUSE_RUNS) || 3,
    ignore: (process.env.LIGHTHOUSE_IGNORE ?? '').split(',')
      .filter(Boolean) });
  if (notes.length) console.log(notes.join('\n'));
  console.log(problems.length ? problems.join('\n') : 'vitals: pass');
  return problems.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2)).catch((err) => {
    const first = String(err.message).split('\n')[0];
    console.error(`vitals: the run failed: ${first}`);
    return 3;
  });
}
