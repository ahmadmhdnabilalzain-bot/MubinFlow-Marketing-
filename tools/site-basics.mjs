#!/usr/bin/env node
// usage: node tools/site-basics.mjs <build-dir> --origin <https://host>
//   [--langs en,ar] [--json]
// Search basics of a built site folder; exit 1 on any problem.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSiteBasics } from './lib/site-basics.mjs';

export function main(argv) {
  const i = argv.indexOf('--origin');
  const j = argv.indexOf('--langs');
  const dir = argv.find((a, k) => !a.startsWith('--')
    && k !== i + 1 && (j < 0 || k !== j + 1));
  if (!dir || i < 0 || !argv[i + 1]) {
    console.error('usage: node tools/site-basics.mjs <build-dir> '
      + '--origin <https://host> [--langs en,ar] [--json]');
    return 2;
  }
  const problems = checkSiteBasics({ root: path.resolve(dir),
    origin: argv[i + 1].replace(/\/$/, ''),
    langs: j >= 0 ? argv[j + 1].split(',') : undefined });
  if (argv.includes('--json')) console.log(JSON.stringify(problems, null, 2));
  else console.log(problems.length ? problems.join('\n')
    : 'site basics: pass');
  return problems.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
