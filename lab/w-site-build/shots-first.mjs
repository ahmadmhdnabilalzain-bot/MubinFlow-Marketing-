// Four pictures of the first screen (1440x900 and 390x844, both
// languages) and two of the whole home page.
// usage: node lab/w-site-build/shots-first.mjs <build> <shots folder>
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, dir] = process.argv.slice(2);

async function walk() {
  for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
    scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 60));
  }
  scrollTo(0, 0);
  await Promise.all([...document.images].map((i) => i.decode()
    .catch(() => {})));
}
// the tallest run of the page, as a share of the screen, with no words,
// picture or control in it: above 0.4 it reads as an empty band
function emptiest() {
  const boxes = [...document.querySelectorAll(
    'h1,h2,h3,p,li,img,a,button,input,textarea,select,summary')]
    .map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0)
    .map((r) => [r.top + scrollY, r.bottom + scrollY])
    .sort((a, b) => a[0] - b[0]);
  // a held scene fills the screen for its whole length
  for (const s of document.querySelectorAll('.sc')) {
    if (getComputedStyle(s.firstElementChild).position === 'sticky') {
      const r = s.getBoundingClientRect();
      boxes.push([r.top + scrollY, r.bottom + scrollY]);
    }
  }
  boxes.sort((a, b) => a[0] - b[0]);
  let end = 0;
  let gap = 0;
  for (const [top, bottom] of boxes) {
    gap = Math.max(gap, top - end);
    end = Math.max(end, bottom);
  }
  const tail = document.documentElement.scrollHeight - end;
  return Math.max(gap, tail) / innerHeight;
}
// no screen or group label may lie over the headline, lead or buttons;
// text is measured by its drawn lines, not by its block's box
function overlaps() {
  const box = (e) => e.getBoundingClientRect();
  const drawn = (e) => {
    if (e.matches('.btn')) return [box(e)];
    const range = document.createRange();
    range.selectNodeContents(e);
    return [...range.getClientRects()];
  };
  const over = (a, b) => a.left < b.right && b.left < a.right
    && a.top < b.bottom && b.top < a.bottom;
  const words = [...document.querySelectorAll('.st-words :is(h1,.lede,.btn)')];
  const art = [...document.querySelectorAll('.st-group :is(p,figure)')]
    .flatMap((e) => (e.matches('figure') ? [box(e)] : drawn(e)))
    .filter((r) => r.width > 0);
  return words.filter((w) => drawn(w).some((l) => art.some((a) => over(l, a))))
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
    // lazy pictures load as the page is walked
    await page.evaluate(walk);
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
// the words stay clear of the screens on other desktop sizes too
for (const [w, h] of [[1280, 800], [1280, 720], [1024, 768], [1920, 1080]]) {
  for (const lang of ['en', 'ar']) {
    const page = await browser.newPage({ viewport: { width: w, height: h },
      reducedMotion: 'reduce' });
    await page.goto(`${site.origin}/${lang}/`, { waitUntil: 'networkidle' });
    const covered = await page.evaluate(overlaps);
    if (covered.length) problems.push(`${lang} ${w}x${h}: screen or label `
      + `over ${covered.join(', ')}`);
    await page.screenshot({ path: `${dir}/../at-${lang}-${w}x${h}.png` });
    await page.close();
  }
}
console.log(JSON.stringify(problems));
await browser.close();
await site.close();
