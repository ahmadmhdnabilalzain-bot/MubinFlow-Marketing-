#!/usr/bin/env node
// usage: node tools/build-machine-ready.mjs [--all]
// Lists the tools this machine lacks for the website-build step (the
// lab vitals need Lighthouse and Chromium). `--all` adds every outside
// tool a live order needs. Exit 1 when any is missing.
import 'tsx';
import { fileURLToPath } from 'node:url';
import { missingTools } from './lib/build-machine.mjs';
import { missingOutside } from './lib/outside-tools.mjs';

export function main(env = process.env) {
  const m = missingTools(env);
  console.log(m.length ? m.map((x) => `MISSING ${x.tool}: ${x.need}; `
    + x.fix).join('\n') : 'build machine: ready');
  return m.length ? 1 : 0;
}
export async function outside(env = process.env, o = {}) {
  const m = await missingOutside({ env, ...o });
  console.log(m.length ? m.map((x) => `MISSING ${x.tool}`).join('\n')
    : 'outside tools: all there');
  return m.length ? 1 : 0;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
  if (process.argv.includes('--all')) process.exitCode |= await outside();
}
