// The live proof of the section blocks: all of them on one page each in
// English and Arabic, built by the real assembler, opened in real
// Chromium at 390, 768 and 1440 px. Prints what each did; with a folder
// as the argument it also keeps a picture of each page.
// Run: node --import tsx tools/live/web-sections/prove.mjs [folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { closeKept, keep, launch } from '../../lib/web-browser-keep.mjs';
import { serve } from '../parity-scroll/kit.mjs';
import { FILES, IDS, INNER, ON_FILE, pageOf, WORDS } from './kit.mjs';

const { findChromium } = await import(
  '../../../packages/site-look/src/chromium.ts');
const { chromium } = createRequire(path.resolve(
  'packages/site-runtime/package.json'))('playwright-core');
const out = process.argv[2];

// two plain pictures of the same view, drawn here: no real photograph
async function pictures(browser, dir) {
  const pg = await browser.newPage({ viewport: { width: 800,
    height: 500 } });
  for (const [f, tone] of [[FILES[0], '#8a93a3'], [FILES[1], '#2f6f8f']]) {
    await pg.setContent(`<body style="margin:0;background:${tone}"><div `
      + 'style="margin:120px auto;width:420px;height:260px;border-radius:'
      + '130px;background:rgba(255,255,255,.8)"></div>');
    await pg.screenshot({ path: path.join(dir, f) });
  }
  await pg.close();
}

function whole(lang) {
  const all = IDS.map((id) => `<div data-mf-block="${id}" style="margin:`
    + `0 0 40px">${INNER[id](WORDS[lang])}</div>`).join('');
  return pageOf('bento-grid', lang, '').replace(
    /<div data-mf-block="bento-grid"[^>]*><\/div>/, all);
}

try {
  const browser = await launch(chromium,
    { executablePath: findChromium() });
  for (const lang of ['en', 'ar']) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sections-'));
    fs.mkdirSync(path.join(dir, 'assets'));
    await pictures(browser, dir);
    const r = await assemble(whole(lang), { dir, files: FILES,
      onFile: ON_FILE });
    if (!r.ok) throw new Error(r.faults.join(' | '));
    console.log(`\n${lang}: assembled ${r.blocks.length} blocks, runtime `
      + `${r.runtime.gzip} gzip bytes`);
    const srv = keep(await serve(dir, r.html));
    for (const width of [390, 768, 1440]) {
      const pg = await browser.newPage({ viewport: { width, height: 800 } });
      const errs = [];
      pg.on('pageerror', (e) => errs.push(String(e)));
      await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
      await pg.waitForFunction('window.__mf && window.__mf.done');
      const seen = await pg.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          scrollTo(0, y);
          await new Promise((d) => setTimeout(d, 80));
        }
        await new Promise((d) => setTimeout(d, 1400));
        scrollTo(0, 0);
        const bento = document.querySelector('[data-mf-bento]');
        return { mounted: `${window.__mf.mounted}/${window.__mf.total}`,
          spill: document.documentElement.scrollWidth > innerWidth,
          columns: getComputedStyle(bento).gridTemplateColumns
            .split(' ').length,
          bar: getComputedStyle(document.querySelector('[data-mf-bar]'))
            .position,
          hours: document.querySelector('[data-state]').textContent,
          counted: [...document.querySelectorAll('[data-count]')]
            .map((e) => e.textContent).join(' ') };
      });
      console.log(`  ${width} px, errors: ${errs.length}`);
      for (const [k, v] of Object.entries(seen)) {
        console.log(`    ${k}: ${v}`);
      }
      if (out) {
        await pg.screenshot({ fullPage: true,
          path: path.join(out, `${lang}-${width}.png`) });
      }
      await pg.close();
    }
  }
} finally { await closeKept(); }
