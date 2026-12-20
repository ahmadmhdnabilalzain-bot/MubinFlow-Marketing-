#!/usr/bin/env node
// usage: node tools/build-machine-ready.mjs
// Lists the tools this machine lacks for the website-build step (the
// lab vitals need Lighthouse and Chromium). Exit 1 when any is missing.
import { fileURLToPath } from 'node:url';
import { missingTools } from './lib/build-machine.mjs';

export function main(env = process.env) {
  const m = missingTools(env);
  console.log(m.length ? m.map((x) => `MISSING ${x.tool}: ${x.need}; `
    + x.fix).join('\n') : 'build machine: ready');
  return m.length ? 1 : 0;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
