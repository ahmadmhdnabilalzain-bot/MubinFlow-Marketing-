// node docs/verification/clean-pool/raise/run.cjs   (prints the measures)
const { chromium } = require('playwright');
const path = require('node:path');
const url = (f) => 'file://' + path.join(__dirname, f);
const WIDTHS = [320, 390, 768, 1440, 1920];
async function frame(browser) {
  for (const width of WIDTHS) {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    await p.goto(url('frame.html'));
    console.log('frame', width, JSON.stringify(await p.evaluate(() => {
      const px = (s) => parseFloat(getComputedStyle(
        document.querySelector(s)).fontSize);
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      const area = (r) => r.width * r.height;
      const all = innerWidth * innerHeight;
      const s = box('.subject'); const h = box('h1'); const l = box('.line');
      return { big: px('h1'), small: px('.line'),
        ratio: +(px('h1') / px('.line')).toFixed(1),
        subjectShare: +(area(s) / all).toFixed(2),
        wordsShare: +((area(h) + area(l)) / all).toFixed(2),
        straddle: (() => { const r = document.createRange();
          r.selectNodeContents(document.querySelector('h1'));
          const t = r.getBoundingClientRect();
          return t.right > s.left && t.bottom > s.top && t.top < s.bottom;
        })(),
        actH: Math.round(box('.act').height),
        actTop: Math.round(box('.act').top),
        sideways: document.documentElement.scrollWidth > innerWidth,
        h1Lines: Math.round(h.height / (px('h1') * .92)) };
    })));
    await p.close();
  }
}
async function rest(browser, reduced) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.goto(url('rest.html'));
  const clip = () => p.evaluate(() => getComputedStyle(
    document.querySelector('.half.l')).clipPath);
  const start = await clip();
  await p.waitForTimeout(1600);
  console.log('rest', reduced ? 'reduced' : 'moving', JSON.stringify({
    wipeStart: start, wipeEnd: await clip(),
    ...(await p.evaluate(() => {
      const a = getComputedStyle(document.querySelector('#a'), '::after');
      const d = getComputedStyle(document.querySelector('.drift'));
      return { pass: a.animationName + ' ' + a.animationDuration,
        passShown: a.display, drift: d.animationName + ' '
          + d.animationDuration, headline: getComputedStyle(
          document.querySelector('#c h1')).opacity };
    })) }));
  await ctx.close();
}
async function paper(browser) {
  const p = await browser.newPage();
  await p.setContent(`<style>:root{--accent:#1d5c73;--ground:#e9eef0}
    body{color:#13232b}button{background:var(--accent);color:var(--paper)}
    .fix{color:var(--ground)}</style>
    <button id="a">Book</button><button id="b" class="fix">Book</button>`);
  console.log('paper', JSON.stringify(await p.evaluate(() => ({
    undefinedVar: getComputedStyle(document.querySelector('#a')).color,
    withGround: getComputedStyle(document.querySelector('#b')).color }))));
  await p.close();
}
(async () => {
  const browser = await chromium.launch();
  await frame(browser); await rest(browser, false); await rest(browser, true);
  await paper(browser); await browser.close();
})();
