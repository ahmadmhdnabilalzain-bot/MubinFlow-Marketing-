#!/usr/bin/env node
// usage: ARABIC_TOOLS_PYTHON=... CAMELTOOLS_DATA=... \
//   node --import tsx tools/health-while-checking.mjs
// Live proof that a host answers its health address while the real
// Arabic word check (CAMeL) runs: two checks are asked for at once, as
// two orders would, and health is asked every 200 ms until both end.
// Its output is filed in docs/verification/health-while-checking.txt.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { gatedFetch } from './lib/usage.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const OUT = path.join(REPO,
  'docs/verification/health-while-checking.txt');
const { marketingRunCamel } = await import(path.join(REPO,
  'packages/arabic-gate/src/tool-camel.ts'));
const { startHealth } = await import(path.join(REPO,
  'packages/host-prod/src/serve.ts'));

const set = JSON.parse(fs.readFileSync(path.join(REPO,
  'lab/w-arabic/vet/set-heldout.json'), 'utf8'));
const lines = set.pairs.map((p) => ({ id: String(p.id), ar: p.good }));
const server = await startHealth({ report: () => ({ parts: [] }) }, 0,
  'proof');

let done = false, worst = 0, asked = 0;
const ping = (async () => {
  while (!done) {
    const t = Date.now();
    await (await gatedFetch(`http://127.0.0.1:${server.port}/health`))
      .json();
    worst = Math.max(worst, Date.now() - t);
    asked += 1;
    await new Promise((r) => setTimeout(r, 200));
  }
})();
const t0 = Date.now();
const got = await Promise.all([marketingRunCamel(lines),
  marketingRunCamel(lines)]);
const took = ((Date.now() - t0) / 1000).toFixed(1);
done = true;
await ping;
await server.close();

const ran = got.every((g) => g.ran);
const ok = ran && worst < 1000 && asked > 5;
const said = [`HEALTH WHILE CHECKING, ${new Date().toISOString()
  .slice(0, 10)}: real CAMeL, ${lines.length} lines, two checks at once`,
`checks ran: ${ran}; both ended after ${took} s`,
`health asked ${asked} times meanwhile; slowest answer ${worst} ms`,
`RESULT: ${ok ? 'PASS' : 'FAIL'} (under 1000 ms)`].join('\n');
console.log(said);
fs.writeFileSync(OUT, `${said}\n`);
process.exit(ok ? 0 : 1);
