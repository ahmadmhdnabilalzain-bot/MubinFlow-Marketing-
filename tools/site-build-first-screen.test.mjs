import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { stageHero } from './lib/site-build/stage.mjs';
import { stageAbout, unseen } from './lib/site-build/stage-scenes.mjs';
import { placed } from './lib/site-build/pages/product.mjs';

const css = ['base', 'stage'].map((n) => fs.readFileSync(new URL(
  `./lib/site-build/${n}.css`, import.meta.url), 'utf8')).join('');
const group = (name) => ({ product: { en: name }, live: { en: 'Live' },
  note: { en: 'Example: demo with fictional data' },
  action: { en: `Start ${name}` }, screens: [] });
const HEADLINES = ['Systems that work.',
  'Complete business systems built for the work you do.',
  'Complete business systems built for every sector we serve, '
    + 'covering everything a business needs.',
  // fifty letters that a wide face set in five lines
  'insurance complete marketing owners owners owners.'];
const LEAD = 'One sentence about each of the two products, so the first '
  + 'screen says what the company builds and for whom.';

const page = (headline, lang = 'en', face) => {
  const hero = stageHero([{ k: 'h1', t: headline }, { k: 'p', t: LEAD }], {
    lang, face, screens: {}, links: ['#a', '#b'],
    first: { groups: [group('Brokers'), group('Marketing')] } });
  // a seat's own hero air and measure, as the paid system css writes it
  const set = face ? `@font-face{font-family:W;src:url(/face);font-weight:100 900}`
    + '.hero.st h1{font-family:W}' : '';
  return `<!doctype html><html lang="${lang}" dir="${lang === 'ar'
    ? 'rtl' : 'ltr'}"><meta charset="utf-8">`
    + `<style>body{margin:0;font-family:sans-serif}${set}`
    + '.hero{padding-block:128px}.hero h1{max-inline-size:11ch}'
    + `${css}</style><header style="height:72px"></header>${hero}`;
};

const WIDE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const KUFI = new URL('./lib/site-fonts/kufi-arabic-700.woff2',
  import.meta.url).pathname;
const ARABIC = ['أنظمة تعمل.',
  'أنظمة أعمال متكاملة مبنية للعمل الذي تقومون به.',
  'أنظمة أعمال متكاملة مبنية لكل قطاع نخدمه، تغطي كل ما يحتاجه العمل.'];
const INTER = new URL('./lib/site-fonts/inter-latin-600.woff2',
  import.meta.url).pathname;
const SETS = [['the page face', 'en', HEADLINES, INTER],
  ['a wide face', 'en', HEADLINES, WIDE],
  ['the wide Arabic face', 'ar', ARABIC, KUFI]];

test('any headline stands in even lines with both buttons on the first '
  + 'screen, in an ordinary face and a wide one', async () => {
  let html = '';
  let face = null;
  const server = createServer((q, r) => {
    if (q.url === '/face') return r.writeHead(200).end(face);
    return r.writeHead(200, { 'content-type': 'text/html' }).end(html);
  });
  await new Promise((done) => server.listen(0, done));
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage();
    for (const [name, lang, headlines, file] of SETS) {
      face = file && fs.readFileSync(file);
      for (const [width, height] of [[1440, 900], [1280, 720],
        [1366, 768]]) {
        await tab.setViewportSize({ width, height });
        for (const headline of headlines) {
          html = page(headline, lang, file);
          await tab.goto(`http://127.0.0.1:${server.address().port}/`);
          await tab.evaluate(() => document.fonts.ready);
          const got = await tab.evaluate(() => {
            const h = document.querySelector('h1');
            return { lines: Math.round(h.getBoundingClientRect().height
              / parseFloat(getComputedStyle(h).lineHeight)),
            foot: Math.max(...[...document.querySelectorAll(
              '.btn, .lede')].map((e) => e.getBoundingClientRect().bottom)) };
          });
          const at = `${name} ${width}x${height} ${headline.length} letters`;
          assert.ok(got.lines <= 4, `${at}: ${got.lines} lines`);
          assert.ok(got.foot <= height, `${at}: ends at ${got.foot}`);
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test('an ordinary face keeps the size it has now', () => {
  for (const [lang, direction] of [['en', 'precision'], ['en', 'editorial'],
    ['en', 'cinematic'], ['ar', 'precision'], ['ar', 'editorial']]) {
    const out = stageHero([{ k: 'h1', t: 'Systems that work.' }], { lang,
      direction, screens: {}, links: [], first: { groups: [] } });
    assert.doesNotMatch(out, /--wide/, `${lang} ${direction}`);
  }
});

test('a paragraph never repeats what the page has already said', () => {
  const said = 'We build brokers. We build marketing.';
  assert.equal(unseen(`${said} Each is complete.`, said),
    'Each is complete.');
  assert.equal(unseen(said, said), '');
  const out = stageAbout({ lang: 'en', about: [],
    first: { lead: { en: said }, groups: [] } },
  [{ k: 'h2', t: 'H' }, { k: 'p', t: `${said} Each is complete.` }],
  { about: { heading: { en: 'H' }, text: { en: 'About us.' } },
    products: [] }, []);
  assert.ok(!out.includes('We build brokers.'), out);
  assert.ok(out.includes('Each is complete.'));
});

test('a product page shows a screen once while it has enough', () => {
  const sections = [[{ k: 'h2', t: 'One' }], [{ k: 'h2', t: 'Two' }]];
  const screens = ['a', 'b', 'c', 'd'];
  const at = placed({ window: true, screens, signed: ['a', 'b'] }, sections);
  const shown = [...at.opening.slice(0, 2), ...at.scenes.flat()];
  assert.equal(new Set(shown).size, shown.length, shown.join(' '));
});
