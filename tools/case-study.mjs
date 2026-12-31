#!/usr/bin/env node
// usage: node tools/case-study.mjs <page.md> ; exit 1 on any problem.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkCaseStudy } from './lib/case-study.mjs';

export function main(argv) {
  if (!argv[0]) {
    console.error('usage: node tools/case-study.mjs <page.md>');
    return 2;
  }
  const p = checkCaseStudy(fs.readFileSync(argv[0], 'utf8'));
  console.log(p.length ? p.join('\n') : 'case study: pass');
  return p.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
