// node --import tsx tools/live/web-presence/run.mjs <out.txt>
// Runs the two-browser proof and files its steps with the date.
import fs from 'node:fs';
import { findChromium } from '../../../packages/site-look/src/chromium.ts';
import { prove } from './prove.mjs';

const out = process.argv[2] ?? 'docs/verification/w-gap-cursors.txt';
const log = await prove(findChromium());
const lines = log.map((l) => `${l.pass ? 'PASS' : 'FAIL'}  ${l.name}`
  + `${l.detail ? `  [${l.detail}]` : ''}`);
const head = [`w-gap-cursors: live proof, ${new Date().toISOString()
  .slice(0, 10)} (LEDGER 4vy, 4kg, 4uo)`,
'Branch claude/gap-cursors. Free run: headless Chromium, 127.0.0.1 only,',
'no model call, no paid service. The order\'s own build (assemble) with',
'live-cursors on is served by packages/site-runtime/relay/node-server.mjs',
'with the relay on the same address; visitors A and B (and C to F) are',
'separate browser contexts (no shared cookie or storage).',
'No look is judged here (4tr); every line is a number or a count.', ''];
const tail = ['', `${log.filter((l) => l.pass).length} of ${log.length} `
  + 'steps passed'];
fs.writeFileSync(out, [...head, ...lines, ...tail, ''].join('\n'));
console.log(lines.join('\n'), tail.join('\n'));
process.exit(log.every((l) => l.pass) ? 0 : 1);
