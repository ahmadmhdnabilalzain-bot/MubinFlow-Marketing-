// Mobile Lighthouse on the built inner pages. usage:
//   LIGHTHOUSE_DIR=<dir> node lab/w-site-build/pages-lighthouse.mjs <build>
import fs from 'node:fs';
import { chromium } from 'playwright';
import { runLighthouse } from '../../tools/app-judge/lighthouse.mjs';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const PAGES = ['insurance-brokers', 'marketing', 'about', 'contact',
  'privacy', 'terms'];
const over = (r) => r.unavailable || r.note || r.lcpMs > 2500
  || r.cls > 0.1 || r.tbtMs > 200 || r.accessibility < 95;

const site = await serve(process.argv[2]);
const out = [];
for (const lang of ['en', 'ar']) {
  for (const p of PAGES) {
    const r = await runLighthouse({ chromium,
      url: `${site.origin}/${lang}/${p}.html` });
    out.push(`${over(r) ? 'OVER' : 'ok  '} ${lang}/${p} ${JSON.stringify(r)}`);
    console.log(out.at(-1));
  }
}
await site.close();
fs.writeFileSync(new URL('pages-lighthouse.txt', import.meta.url),
  `${out.join('\n')}\n`);
