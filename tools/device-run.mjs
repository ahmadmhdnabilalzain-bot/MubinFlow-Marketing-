#!/usr/bin/env node
// LEDGER 4sj: opens pages under each real device profile (WebKit and
// mobile Chromium). Exits 1 when a browser cannot start or a page
// scrolls sideways; the report always names the real-phone gap.
//   node tools/device-run.mjs [url ...]
import { pathToFileURL } from 'node:url';
import { sideways }
  from '../packages/contract/src/site-overflow.mjs';
import { load, reportHeader } from './lib/device-profiles.mjs';

/** With no URL: a small bilingual page, to prove each profile runs. */
const FIXTURE = 'data:text/html;charset=utf-8,' + encodeURIComponent(
  '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<p dir="ltr">MubinFlow</p><p dir="rtl" lang="ar">مبين فلو</p>');



async function runOne(profile, pw, urls) {
  const browser = await pw[profile.engine].launch();
  try {
    const context = await browser.newContext(pw.devices[profile.device]);
    const asked = pw.devices[profile.device].viewport.width;
    const out = [];
    for (const url of urls) {
      const page = await context.newPage();
      await page.goto(url);
      if ((await page.evaluate(sideways, asked)).over) {
        out.push(`${profile.id}: ${url} scrolls sideways`);
      }
    }
    return out;
  } finally { await browser.close(); }
}

/** The problems of every profile; a failure to start is one of them. */
export async function runProfiles(cfg, pw, urls) {
  const out = [];
  for (const p of cfg.profiles) {
    try { out.push(...await runOne(p, pw, urls)); }
    catch (e) { out.push(`${p.id}: ${String(e.message).split('\n')[0]}`); }
  }
  return out;
}

async function main(args) {
  const pw = await import('playwright');
  const cfg = load();
  const problems = await runProfiles(cfg, pw.default ?? pw,
    args.length ? args : [FIXTURE]);
  console.log(reportHeader('device profiles', cfg).join('\n'));
  for (const p of problems) console.log(`FAIL ${p}`);
  console.log(`${cfg.profiles.length} profiles, ${problems.length} problem(s)`);
  process.exitCode = problems.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(process.argv.slice(2));
}
