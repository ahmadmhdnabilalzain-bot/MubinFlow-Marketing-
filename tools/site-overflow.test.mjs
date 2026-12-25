// A phone browser widens `innerWidth` to fit whatever overflows, so a
// check that compares with it never fires. Planted pages at 320, 390
// and a sideways phone, through every check that judges sideways scroll.
//   node --import tsx --test tools/site-overflow.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { launch } from '../packages/site-judge/src/browser.ts';
import { serve } from '../packages/site-judge/src/server.ts';
import { widthSweep } from '../packages/site-judge/src/widths.ts';
import { runThrottled } from '../packages/site-judge/src/run.ts';
import { widthShots } from '../packages/site-look/src/shots.ts';
import { runBar } from '../packages/site-check/src/bar/run.mjs';
import { layoutFaults } from './lib/site-build/gates.mjs';
import { readPhone } from './lib/probe-dom.mjs';

const META = '<meta name="viewport" content="width=device-width,'
  + 'initial-scale=1">';
const page = (head, body, dir = 'ltr') => `<!doctype html><html lang="en" `
  + `dir="${dir}"><head><meta charset="utf-8"><title>Hours</title>${head}`
  + `<style>body{margin:0;font:18px sans-serif}</style></head><body>`
  + `<h1>Opening hours</h1>${body}<p>Open daily.</p></body></html>`;
const WIDE = '<div style="width:960px;height:40px;background:#345">'
  + 'A row of cards</div>';
const FIT = '<div style="max-width:100%;height:40px">A row</div>';
const PAGES = { 'bad.html': page(META, WIDE),
  'bad-rtl.html': page(META, WIDE, 'rtl'),
  'nometa.html': page('', WIDE), 'good.html': page(META, FIT),
  'good-rtl.html': page(META, FIT, 'rtl') };
const AT = [320, 390, 844];

let dir, site, browser;
before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'overflow-'));
  for (const [f, html] of Object.entries(PAGES)) {
    fs.writeFileSync(path.join(dir, f), html);
  }
  site = await serve(dir);
  browser = await launch();
});
after(async () => { await browser.close(); await site.close(); });

const sweep = async (f) => (await widthSweep(browser, site.url, `/${f}`,
  'en', { out: dir, param: 'lang' })).filter((r) => AT.includes(r.width));

test('the width sweep sees a wide row on every phone', async () => {
  for (const f of ['bad.html', 'bad-rtl.html']) {
    const runs = await sweep(f);
    assert.deepEqual(runs.map((r) => r.overflowX), [true, true, true], f);
    for (const r of runs) assert.ok(r.wide.length, `${f} ${r.width}`);
  }
});

test('the width sweep passes a page that fits', async () => {
  for (const f of ['good.html', 'good-rtl.html']) {
    const runs = await sweep(f);
    assert.deepEqual(runs.map((r) => r.overflowX),
      [false, false, false], f);
  }
});

test('the bar fails a wide row at all three widths', async () => {
  const bar = await runBar(browser, { url: `${site.url}bad.html`,
    lang: 'en', widths: AT });
  const o = bar.results.find((r) => r.id === 'overflow');
  assert.equal(o.status, 'FAIL', o.evidence);
  for (const w of AT) assert.match(o.evidence, new RegExp(`${w}px`));
});

test('a look at chosen widths reports the wide row', async () => {
  const ctx = await browser.newContext({ isMobile: true,
    viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await p.goto(`${site.url}bad.html`);
  const files = { put: async () => ({ ok: true, ref: 'r' }) };
  const out = await widthShots(p, files, 'c', AT, 844);
  await ctx.close();
  assert.deepEqual(out.map((r) => r.overflowX), [true, true, true]);
});

test('the throttled phone run reports the wide row', async () => {
  const r = await runThrottled(browser, site.url, 'en',
    { page: '/bad.html', param: 'lang', out: dir });
  assert.equal(r.overflowX, true);
});

test('the build gate fails a wide page, viewport tag or none', async () => {
  const { faults } = await layoutFaults(dir,
    ['bad.html', 'nometa.html'], new Map(), { repeats: false });
  assert.equal([...faults].length, 2, 'both wide pages have faults');
  for (const [f, list] of faults) {
    assert.match(list.join('\n'), /390 px: scrolls sideways/, f);
  }
});

test('the phone probe reports the wide row', async () => {
  const ctx = await browser.newContext({ isMobile: true,
    viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await p.goto(`${site.url}bad.html`);
  const facts = await p.evaluate(readPhone, 390);
  await ctx.close();
  assert.equal(facts.overflow, true);
});

const CHECKS = ['packages/site-judge/src', 'packages/site-check/src/bar',
  'packages/site-look/src', 'packages/site-audit/src', 'tools/app-judge',
  'tools/lib/site-build', 'tools/lib/probe-dom.mjs',
  'tools/lib/page-clip.mjs', 'tools/device-run.mjs'];
const files = (p) => fs.statSync(p).isDirectory()
  ? fs.readdirSync(p).flatMap((f) => files(path.join(p, f))) : [p];
const AGAINST = [/(innerWidth|\bvw)\s*\+\s*1\b/,
  /scrollWidth\s*>\s*(window\.)?(innerWidth|vw)\b/, /\biw: innerWidth/];

test('no sideways check compares with innerWidth', () => {
  const hits = CHECKS.flatMap(files).filter((f) => /\.(mjs|ts)$/.test(f))
    .filter((f) => AGAINST.some((re) =>
      re.test(fs.readFileSync(f, 'utf8'))));
  assert.deepEqual(hits, []);
});
