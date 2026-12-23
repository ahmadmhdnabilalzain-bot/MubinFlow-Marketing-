// Page designs (LEDGER 4yk): every one passes the form, renders through
// the real site builder, holds at three widths in both languages, moves
// and stands still for a visitor who asks for less motion.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { designFaults, loadDesigns, templateGuide }
  from './lib/site-build/templates/index.mjs';
import { buildDesign } from './lib/site-build/templates/build.mjs';

const designs = await loadDesigns();
const TYPES = { '.js': 'text/javascript', '.html': 'text/html' };

const serve = (dir) => new Promise((done) => {
  const srv = http.createServer((q, s) => {
    let p = path.join(dir, q.url.split('?')[0]);
    if (!fs.existsSync(p)) { s.writeHead(404); s.end(); return; }
    if (fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    const t = TYPES[path.extname(p)];
    s.writeHead(200, t ? { 'content-type': `${t};charset=utf-8` } : {});
    fs.createReadStream(p).pipe(s);
  }).listen(0, () => done(srv));
});

test('every design passes the form and is named once', () => {
  assert.ok(designs.length > 0);
  for (const d of designs) assert.deepEqual(designFaults(d), [], d.id);
  assert.equal(new Set(designs.map((d) => d.id)).size, designs.length);
  const guide = templateGuide(designs);
  for (const d of designs) assert.ok(guide.includes(d.not), d.id);
});

test('a planted fault is refused', () => {
  const [d] = designs;
  const bad = (over) => designFaults({ ...d, ...over }).join(' | ');
  assert.match(bad({ trade: 'unicorns' }), /no trade/);
  assert.match(bad({ why: ' ' }), /no why/);
  assert.match(bad({ lead: { en: ['a', 'b'], ar: ['a', 'b'] } }),
    /not Arabic/);
  assert.match(bad({ css: '.a{margin-left:0}' }), /logical/);
  assert.match(bad({ css: '.a{animation:x 9s infinite}', scene: null }),
    /needs a scene block/);
  assert.match(bad({ scene: { block: 'nothing' } }), /no block/);
});

/** What one page shows: overflow, mounts, the pause, a drawn scene. */
async function look(browser, url, width, reduced) {
  const page = await browser.newPage({ viewport: { width, height: 844 },
    reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForTimeout(900);
  const seen = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    states: [...document.querySelectorAll('[data-mf-block]')]
      .map((e) => e.getAttribute('data-mf-state')),
    pause: !!document.querySelector('[data-mf-pause]'),
    words: document.querySelector('main').innerText.trim().length }));
  await page.close();
  return { ...seen, errors };
}

test('every design renders at three widths in both languages', async () => {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const d of designs) {
      const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-tpl-'));
      const made = await buildDesign(d, out, { harden: true });
      assert.deepEqual([...made.values()].flat(), [], d.id);
      const srv = await serve(out);
      const at = (l) => `http://localhost:${srv.address().port}/${l}/`;
      for (const lang of ['en', 'ar']) {
        for (const w of [390, 768, 1440]) {
          const s = await look(browser, at(lang), w, false);
          const name = `${d.id} ${lang} ${w}`;
          assert.deepEqual(s.errors, [], name);
          assert.ok(s.over <= 0, `${name} overflows by ${s.over}`);
          assert.ok(s.words > 200, `${name} is blank`);
          if (d.scene) assert.ok(s.states.includes('mounted'), name);
          if (d.scene) assert.ok(s.pause, `${name}: no pause`);
        }
      }
      const still = await look(browser, at('en'), 1440, true);
      assert.equal(still.pause, false, `${d.id}: moves when asked not to`);
      srv.close();
      fs.rmSync(out, { recursive: true, force: true });
    }
  } finally { await browser.close(); }
});
