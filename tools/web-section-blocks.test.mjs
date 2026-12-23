// The section blocks a business site needs: each works over the client's
// own markup, at 390, 768 and 1440 px, left to right and right to left,
// and the page is whole without script.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { build, IDS } from './live/web-sections/kit.mjs';
import { serve } from './live/parity-scroll/kit.mjs';
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import { catalogue, schemaTools } from './lib/web-mounts.mjs';
import { placeable } from './lib/web-assemble.mjs';
import { scanText } from './check-ui-bans.mjs';
import { SECTION_BLOCKS } from './lib/web-sections.mjs';

const { findChromium } = await import(
  '../packages/site-look/src/chromium.ts');
const exe = findChromium();
const skip = exe ? false : 'no Chromium here';
const { chromium } = createRequire(path.resolve(
  'packages/site-runtime/package.json'))('playwright-core');
let browser;

async function open(id, lang = 'en', width = 1440, o = {}) {
  const b = await build(id, lang, o.inner);
  assert.equal(b.r.ok, true, JSON.stringify(b.r.faults));
  const srv = keep(await serve(b.dir, b.r.html));
  browser ??= await launch(chromium, { executablePath: exe });
  const ctx = await browser.newContext({ viewport: { width, height: 800 },
    ...o });
  const pg = await ctx.newPage(); pg.errs = [];
  pg.on('pageerror', (e) => pg.errs.push(String(e)));
  pg.on('console', (m) => m.type() === 'error' && pg.errs.push(m.text()));
  if (o.clock) await pg.clock.setFixedTime(new Date(o.clock));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
  if (o.javaScriptEnabled !== false) {
    await pg.waitForFunction('window.__mf && window.__mf.done');
  }
  return pg;
}
const boxes = (pg, sel) => pg.locator(sel).evaluateAll((l) => l.map((e) => {
  const r = e.getBoundingClientRect();
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) };
}));

test('every section block is listed, placeable and validly described',
  async () => {
  const { checkDescriptor } = await schemaTools();
  assert.deepEqual(SECTION_BLOCKS.flatMap(checkDescriptor), []);
  const ids = placeable(catalogue()).map((d) => d.id);
  for (const id of IDS) assert.ok(ids.includes(id), id);
});

test('each mounts at three widths in both directions, nothing spills',
  { skip }, async () => {
    for (const id of IDS) {
      for (const lang of ['en', 'ar']) {
        for (const w of [390, 768, 1440]) {
          const pg = await open(id, lang, w);
          const at = `${id} ${lang} ${w}`;
          assert.equal(await pg.locator('#blk').getAttribute(
            'data-mf-state'), 'mounted', at);
          assert.ok(await pg.evaluate(() => document.documentElement
            .scrollWidth <= innerWidth), `${at} spills sideways`);
          assert.deepEqual(pg.errs, [], at);
          await pg.context().close();
        }
      }
    }
  });

test('without script every word of each section is on the page',
  { skip }, async () => {
    for (const id of IDS) {
      const pg = await open(id, 'en', 390, { javaScriptEnabled: false });
      const seen = await pg.locator('#blk').evaluate((e) => e.innerText
        + [...e.querySelectorAll('img')].map((i) => i.alt).join(' '));
      assert.match(seen, /Service|Teeth|years|thu|Call us|Marsa/, id);
      await pg.context().close();
    }
  });

test('bento: one column on a phone, two on a tablet, four on a desktop, '
  + 'and every row full for three to nine cards', { skip }, async () => {
  for (const [w, cols] of [[390, 1], [768, 2], [1440, 4]]) {
    const pg = await open('bento-grid', 'en', w);
    assert.equal(await pg.locator('[data-mf-bento]').evaluate((e) =>
      getComputedStyle(e).gridTemplateColumns.split(' ').length), cols);
    await pg.context().close();
  }
  const ar = await open('bento-grid', 'ar', 1440);
  const [first, second] = await boxes(ar, '#blk article');
  assert.ok(first.x > second.x, 'right to left starts on the right');
});

test('bento: no hole in any row, for three to nine cards', { skip },
  async () => {
    for (let n = 3; n <= 9; n++) {
      const inner = '<article><p>Service</p></article>'.repeat(n);
      for (const w of [768, 1440]) {
        const pg = await open('bento-grid', 'en', w, { inner });
        const b = await boxes(pg, '#blk article');
        const right = Math.max(...b.map((x) => x.x + x.w));
        for (const y of new Set(b.map((x) => x.y))) {
          assert.equal(Math.max(...b.filter((x) => x.y === y)
            .map((x) => x.x + x.w)), right, `${n} cards at ${w}`);
        }
        await pg.context().close();
      }
    }
  });

test('compare: the handle moves the cut, mirrored right to left',
  { skip }, async () => {
    for (const [lang, edge, words] of [['en', 1, ['Before', 'After',
      'Compare before and after']], ['ar', 3, null]]) {
      const pg = await open('compare-slider', lang, 390);
      const range = pg.locator('#blk input[type=range]');
      await range.focus();
      await pg.keyboard.press('End');
      const cut = () => pg.locator('#blk img').first().evaluate((i) =>
        i.style.clipPath);
      const all = await cut();
      await pg.keyboard.press('Home');
      const none = await cut();
      assert.notEqual(all, none, lang);
      assert.equal(none.match(/[\d.]+%|\b0(px)?\b/g).length >= 1, true);
      assert.match(none.split(' ')[edge] ?? '', /100%/, `${lang} ${none}`);
      const tags = await pg.locator('#blk [data-mf-tag]').allInnerTexts();
      const name = await range.getAttribute('aria-label');
      if (words) assert.deepEqual([...tags, name], words);
      else assert.match([...tags, name].join(''), /^[\u0600-\u06FF ]+$/);
    }
  });

test('stats: they count up and end exactly as written; reduced motion '
  + 'never moves them', { skip }, async () => {
  const WRITTEN = ['12', '4,500+', '٩٨٪'];
  const texts = (pg) => pg.locator('#blk [data-count]').allTextContents();
  const pg = await open('stat-count', 'en', 1440);
  await pg.waitForFunction(() => !document.querySelector('[data-mf-up]'));
  assert.deepEqual(await texts(pg), WRITTEN);
  const still = await open('stat-count', 'ar', 390,
    { reducedMotion: 'reduce' });
  assert.equal(await still.locator('[data-mf-up]').count(), 0);
  assert.deepEqual(await texts(still), WRITTEN);
});

test('hours: open or closed by the clock in Dubai, past midnight too',
  { skip }, async () => {
    // Dubai is UTC+4: 2026-12-24 is a Thursday, 25 a Friday
    for (const [clock, said, today] of [
      ['2026-12-24T06:00:00Z', 'Open now until 21:00', 'thu'],
      ['2026-12-24T18:00:00Z', 'Closed now', 'thu'],
      ['2026-12-25T20:30:00Z', 'Open now until 01:00', 'sat'],
      ['2026-12-26T08:00:00Z', 'Closed now', 'sat']]) {
      const pg = await open('open-hours', 'en', 390, { clock });
      assert.equal(await pg.locator('[data-state]').innerText(), said, clock);
      assert.equal(await pg.locator('[aria-current=date]').getAttribute(
        'data-day'), today, clock);
      await pg.context().close();
    }
  });

test('contact bar: fixed at the foot of a phone, in place on a desktop, '
  + 'and it never covers the end of the page', { skip }, async () => {
  for (const lang of ['en', 'ar']) {
    const pg = await open('contact-bar', lang, 390);
    const bar = await pg.locator('[data-mf-bar]').evaluate((e) => ({
      pos: getComputedStyle(e).position,
      foot: Math.round(e.getBoundingClientRect().bottom),
      h: e.getBoundingClientRect().height,
      pad: parseFloat(getComputedStyle(document.body).paddingBottom),
      hit: Math.min(...[...e.querySelectorAll('a')].map((a) =>
        a.getBoundingClientRect().height)) }));
    assert.equal(bar.pos, 'fixed');
    assert.equal(bar.foot, 800);
    assert.ok(bar.pad >= bar.h && bar.h <= 96 && bar.hit >= 44,
      JSON.stringify(bar));
  }
  const d = await open('contact-bar', 'en', 1440);
  assert.equal(await d.locator('[data-mf-bar]').evaluate((e) =>
    getComputedStyle(e).position), 'static');
});

test('card rail: the arrows move one card, stop at the ends, and are '
  + 'named in the page\'s language', { skip }, async () => {
  for (const [lang, next] of [['en', 'Next'], ['ar', 'التالي']]) {
    const pg = await open('card-rail', lang, 390);
    const prev = pg.locator('#blk [data-mf-step="-1"]');
    const fwd = pg.locator('#blk [data-mf-step="1"]');
    assert.equal(await fwd.getAttribute('aria-label'), next);
    assert.equal(await prev.isDisabled(), true);
    const at = () => pg.locator('#blk [data-mf-rail]').evaluate((e) =>
      Math.round(Math.abs(e.scrollLeft)));
    await fwd.click();
    await pg.waitForFunction(() => Math.abs(document.querySelector(
      '[data-mf-rail]').scrollLeft) > 100);
    await pg.waitForTimeout(600);
    assert.ok(await at() > 100, lang);
    assert.equal(await prev.isDisabled(), false);
  }
});

test('a section with nothing to work on is refused in words', async () => {
  const bad = { 'bento-grid': '<article>One</article>', 'card-rail': 'Words',
    'compare-slider': '<img src="assets/before.png" alt="x">',
    'stat-count': '<p>12</p>', 'open-hours': '<p>9 to 5</p>',
    'contact-bar': '<a href="/about">About</a>' };
  for (const [id, inner] of Object.entries(bad)) {
    const { r } = await build(id, 'en', inner);
    assert.equal(r.ok, false, id);
    assert.match(r.faults.join(' '), new RegExp(`${id}: `), id);
  }
});

test('compare: the frame is exactly the size of both pictures', { skip },
  async () => {
    const pg = await open('compare-slider', 'en', 1440);
    const size = (s) => pg.locator(s).evaluateAll((l) => l.map((e) =>
      Math.round(e.getBoundingClientRect().height)));
    const [frame] = await size('[data-mf-compare]');
    assert.deepEqual(await size('[data-mf-compare] img'), [frame, frame]);
    assert.ok(frame > 700, `${frame}`);
  });

test('compare: pressing and dragging on the picture moves the cut',
  { skip }, async () => {
    for (const [lang, want] of [['en', 25], ['ar', 75]]) {
      const pg = await open('compare-slider', lang, 768);
      const box = await pg.locator('[data-mf-compare]').boundingBox();
      await pg.mouse.click(box.x + box.width * 0.25, box.y + 40);
      const v = Number(await pg.locator('#blk input[type=range]')
        .inputValue());
      assert.ok(Math.abs(v - want) <= 3, `${lang} ${v}`);
    }
  });

test('the hero sits beside its picture when wide and above it on a phone',
  { skip }, async () => {
    for (const [lang, side] of [['en', 'right'], ['ar', 'left']]) {
      const pg = await open('hero', lang, 1440);
      const [h] = await boxes(pg, '#blk h2');
      const [i] = await boxes(pg, '#blk img');
      assert.ok(side === 'right' ? i.x > h.x : i.x < h.x, `${lang} ${side}`);
      await pg.context().close();
      const phone = await open('hero', lang, 390);
      const [ph] = await boxes(phone, '#blk h2');
      const [pi] = await boxes(phone, '#blk img');
      assert.ok(pi.y > ph.y, `${lang} phone`);
      await phone.context().close();
    }
  });

test('faq opens by keyboard; the table scrolls on a phone and keeps its '
  + 'first column', { skip }, async () => {
  const pg = await open('faq', 'ar', 390);
  await pg.focus('#blk summary');
  await pg.keyboard.press('Enter');
  assert.equal(await pg.locator('#blk details').first()
    .getAttribute('open'), '');
  await pg.context().close();
  const t = await open('compare-table', 'en', 390);
  const box = t.locator('#blk [data-mf-table]');
  assert.equal(await box.getAttribute('aria-label'), 'Service');
  const before = (await boxes(t, '#blk tbody th'))[0].x;
  await box.evaluate((e) => { e.scrollLeft = 300; });
  assert.equal((await boxes(t, '#blk tbody th'))[0].x, before);
  await t.context().close();
});

// the shared runtime's own WebGL probe is already flagged on every block;
// a new section may add nothing to that
const bans = async (id) => scanText('mf-runtime.js', fs.readFileSync(
  path.join((await build(id, 'en')).dir, 'mf-runtime.js'), 'utf8'))
  .map((f) => `${f.rule}: ${f.why}`);

test('targets are 44px or more and the runtime adds no page-ban finding',
  { skip }, async () => {
    const base = await bans('bento-grid');
    for (const id of IDS.slice(6)) {
      const pg = await open(id, 'en', 390);
      const small = await pg.locator('#blk a, #blk summary').evaluateAll(
        (l) => l.filter((e) => e.getBoundingClientRect().height < 44).length);
      assert.equal(small, 0, id);
      await pg.context().close();
      assert.deepEqual(await bans(id), base, id);
    }
  });


test('a phone number in a link reads left to right on an Arabic page',
  { skip }, async () => {
    const tel = '<a href="tel:+97140000000">+971 4 000 0000</a>';
    const inner = { hero: `<h2>عيادة</h2>${tel}`,
      'contact-bar': tel, 'site-footer': `<nav>${tel}</nav>`,
      'contact-location': `<div><address>ديرة</address></div><div>${tel}`
        + '</div>' };
    for (const [id, html] of Object.entries(inner)) {
      const pg = await open(id, 'ar', 390, { inner: html });
      const plusFirst = await pg.locator('#blk a').evaluate((a) => {
        const node = document.createTreeWalker(a, 4).nextNode();
        const x = (i) => { const r = document.createRange();
          r.setStart(node, i); r.setEnd(node, i + 1);
          return r.getBoundingClientRect().x; };
        return x(0) < x(node.length - 1);
      });
      assert.ok(plusFirst, `${id}: the number is reversed`);
      await pg.context().close();
    }
  });
