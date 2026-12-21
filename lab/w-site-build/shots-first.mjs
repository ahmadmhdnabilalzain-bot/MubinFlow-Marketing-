// Four pictures of the first screen (1440x900 and 390x844, both
// languages) and two of the whole home page.
// usage: node lab/w-site-build/shots-first.mjs <build> <shots folder>
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, dir] = process.argv.slice(2);

// the tallest run of the page, as a share of the screen, with no words,
// picture or control in it: above 0.4 it reads as an empty band
function emptiest() {
  const boxes = [...document.querySelectorAll(
    'h1,h2,h3,p,li,img,a,button,input,textarea,select,summary')]
    .map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0)
    .map((r) => [r.top + scrollY, r.bottom + scrollY])
    .sort((a, b) => a[0] - b[0]);
  let end = 0;
  let gap = 0;
  for (const [top, bottom] of boxes) {
    gap = Math.max(gap, top - end);
    end = Math.max(end, bottom);
  }
  const tail = document.documentElement.scrollHeight - end;
  return Math.max(gap, tail) / innerHeight;
}
// no screen or group label may lie over the headline, lead or buttons
function overlaps() {
  const box = (e) => e.getBoundingClientRect();
  const over = (a, b) => a.left < b.right && b.left < a.right
    && a.top < b.bottom && b.top < a.bottom;
  const words = [...document.querySelectorAll('.st-words :is(h1,.lede,.btn)')];
  const art = [...document.querySelectorAll('.st-group :is(p,figure)')]
    .filter((e) => box(e).width > 0);
  return words.filter((w) => art.some((a) => over(box(w), box(a))))
    .map((w) => w.textContent.trim().slice(0, 24));
}

const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const problems = [];
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const lang of ['en', 'ar']) {
    const page = await browser.newPage({ viewport: { width: w, height: h },
      deviceScaleFactor: 2, reducedMotion: 'reduce' });
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    await page.goto(`${site.origin}/${lang}/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${dir}/first-screen-${lang}-${w}.jpg`,
      type: 'jpeg', quality: 72 });
    await page.screenshot({ path: `${dir}/whole-${lang}-${w}.jpg`,
      type: 'jpeg', quality: 50, fullPage: true });
    const wide = await page.evaluate(() => document.documentElement
      .scrollWidth - innerWidth);
    if (wide > 0) problems.push(`${lang} ${w}: ${wide}px sideways`);
    const covered = await page.evaluate(overlaps);
    if (covered.length) problems.push(`${lang} ${w}: screen or label over ${
      covered.join(', ')}`);
    for (const motion of ['reduce', 'no-preference']) {
      await page.emulateMedia({ reducedMotion: motion });
      const share = await page.evaluate(emptiest);
      if (share > 0.4) problems.push(`${lang} ${w} ${motion}: empty band ${
        Math.round(share * 100)}% of the screen`);
    }
    await page.close();
  }
}
console.log(JSON.stringify(problems));
await browser.close();
await site.close();
