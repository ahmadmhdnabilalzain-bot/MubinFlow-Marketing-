// node rtl-check.mjs : in Arabic, every arrow and chevron is mirrored, no
// display line changes colour inside itself, and no English sentence shows.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const routes = ['signin', 'home', 'chat', 'concepts', 'payment', 'progress',
  'approval', 'delivery', 'support'];
const OK = /^(MubinFlow|Stripe|Cloudflare|Vercel|cPanel|Pages|public_html|brand-notes\.pdf|English|maryam@alwaha\.example|Maryam A\.?|ZIP|PDF)$/;
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
let bad = 0;
for (const r of routes) {
  await p.goto('file://' + path.join(here, 'index.html')
    + '?lang=ar&quality=fixed#/' + r);
  await p.waitForTimeout(900);
  const res = await p.evaluate(() => {
    const out = { arrows: 0, unmirrored: 0, twoTone: 0, latin: [] };
    document.querySelectorAll('.ic.dir').forEach((e) => {
      if (!e.getClientRects().length) return;
      out.arrows++;
      if (getComputedStyle(e).transform !== 'matrix(-1, 0, 0, 1, 0, 0)'
        && !e.closest('.arr')) out.unmirrored++;
    });
    document.querySelectorAll('.display').forEach((d) => {
      const c = getComputedStyle(d).color;
      d.querySelectorAll('span').forEach((s) => {
        if (getComputedStyle(s).color !== c) out.twoTone++;
      });
    });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const t = n.textContent.trim();
      if (/[A-Za-z]{3,}/.test(t) && !/[\u0600-\u06FF]/.test(t)
        && !n.parentElement.closest('script,style')
        && !n.parentElement.closest('.sw')) out.latin.push(t);
    }
    return out;
  });
  const latin = res.latin.filter((t) => !OK.test(t));
  const fail = res.unmirrored + res.twoTone + latin.length;
  bad += fail;
  console.log(`${r}: arrows ${res.arrows}, unmirrored ${res.unmirrored}, `
    + `two-tone ${res.twoTone}, english ${JSON.stringify(latin)}`
    + (fail ? ' FAIL' : ' ok'));
}
console.log(bad ? `${bad} problem(s)` : 'rtl check passed');
await b.close();
process.exit(bad ? 1 : 0);
