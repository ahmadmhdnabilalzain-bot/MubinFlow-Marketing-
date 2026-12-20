#!/usr/bin/env node
// Judges app screens with free, deterministic checks, and can prepare
// (never run) a blind comparison packet for the paid judge.
//   node tools/app-judge.mjs --base http://localhost:3000 \
//     --routes /gallery,/ --out <dir> [--lighthouse] [--sizes phone,desktop]
//   node tools/app-judge.mjs --packet --ours <dir> --leaders <dir> \
//     --out <dir> [--seed n]
// Output stays outside the repository unless --out points inside it.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { checkTokenContrast } from './app-judge/tokens.mjs';
import { buildPacket } from './app-judge/packet.mjs';
import { runLighthouse } from './app-judge/lighthouse.mjs';
import { CHROMIUM, LEAN, SIZES, judgeRetry, loadPlaywright, report }
  from './app-judge/run.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d; };
/** `--cookie name=value`, for routes behind a sign-in. */
const cookies = argv.flatMap((a, i) => a === '--cookie'
  ? [argv[i + 1].split(/=(.*)/s).slice(0, 2)] : []);
const flag = (k) => argv.includes(`--${k}`);

async function main() {
  const out = opt('out', fs.mkdtempSync(path.join(os.tmpdir(), 'app-judge-')));
  if (flag('packet')) {
    const r = buildPacket({ ours: opt('ours'), leaders: opt('leaders'),
      out, seed: Number(opt('seed', '1')) });
    console.log(`packet of ${r.pairs} pairs in ${out} (not run)`);
    return 0;
  }
  const base = opt('base', 'http://localhost:3000');
  const routes = opt('routes', '/gallery').split(',');
  const sizes = opt('sizes', Object.keys(SIZES).join(',')).split(',');
  const chromium = loadPlaywright(ROOT);
  const browser = await chromium.launch({ executablePath: CHROMIUM,
    args: LEAN });
  const results = [];
  for (const route of routes) for (const size of sizes) {
    for (const lang of ['en', 'ar']) {
      const r = await judgeRetry(browser, { base, route, size, lang, out,
        cookies });
      console.log(`${r.name}: ${r.fail} fail, ${r.warn} warn`);
      results.push(r);
    }
  }
  await browser.close();
  const tokens = checkTokenContrast();
  const lighthouse = flag('lighthouse') ? await runLighthouse({
    url: base + routes[0], chromium, exe: CHROMIUM }) : undefined;
  const md = report(results, { tokens, lighthouse });
  fs.writeFileSync(path.join(out, 'report.md'), md);
  fs.writeFileSync(path.join(out, 'report.json'),
    JSON.stringify({ results, tokens, lighthouse }, null, 1));
  console.log(`report: ${path.join(out, 'report.md')}`);
  const fails = results.reduce((n, r) => n + r.fail, 0)
    + tokens.filter((t) => !t.ok).length;
  return fails ? 1 : 0;
}
process.exit(await main());
