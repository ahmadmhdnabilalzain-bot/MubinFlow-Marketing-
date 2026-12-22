// node vitals.mjs <site dir> <report.json> [/en/,/ar/]: Lighthouse scores as
// the build judges them. Lighthouse is LIGHTHOUSE_BIN or on the PATH.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fairReader, lighthouse, serve } from '../lib/site-vitals.mjs';
import { CHROMES } from '../lib/build-machine.mjs';

const [root, report, pages = '/en/,/ar/'] = process.argv.slice(2);
const chrome = process.env.CHROME_PATH
  ?? CHROMES.find((c) => fs.existsSync(c));
const bin = process.env.LIGHTHOUSE_BIN ?? 'lighthouse';
const raw = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lh-')),
  'lh.json');
const read = fairReader((cpu, url) =>
  lighthouse(url, { bin, chrome, out: raw, cpu }));

function summary(r) {
  const audit = (k) => r.audits[k];
  const times = ['largest-contentful-paint', 'total-blocking-time']
    .map((k) => `${k} ${Math.round(audit(k).numericValue)}`).join(' ');
  const work = audit('mainthread-work-breakdown').details.items.slice(0, 5)
    .map((x) => `${x.groupLabel} ${Math.round(x.duration)}`).join(', ');
  const long = audit('long-tasks')?.details?.items?.slice(0, 6)
    .map((x) => [x.url.slice(-30), Math.round(x.duration)]);
  return [r.environment.benchmarkIndex,
    r.configSettings.throttling.cpuSlowdownMultiplier,
    r.categories.performance.score, times, work, JSON.stringify(long)];
}

const site = await serve(root);
for (const page of pages.split(',')) {
  const result = await read(site.url + page);
  fs.copyFileSync(raw, report);
  console.log(page, ...summary(result));
}
await site.close();
