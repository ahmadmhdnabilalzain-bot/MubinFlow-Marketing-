// Runs the am-38 fixture function in a real page, under whatever
// loader started this process (`node --import tsx`): argv[2] is `shim`
// to give the page the name shim, or `bare` for a page without it.
// Prints `ok <title:count>` or the page's error, and exits 1 on error.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { findChromium } from '../../packages/site-look/src/chromium.ts';
import { NAME_SHIM } from '../../packages/site-look/src/name-shim.mjs';
import { readPage } from './browser-fn-fixture.ts';

const here = new URL('../../', import.meta.url);
const req = createRequire(new URL('packages/web-capture/package.json',
  here));
const pw = await import(pathToFileURL(req.resolve('playwright-core')).href);
const browser = await (pw.chromium ?? pw.default.chromium)
  .launch({ executablePath: findChromium() });
try {
  const page = await browser.newPage();
  if (process.argv[2] === 'shim') await page.addInitScript(NAME_SHIM);
  await page.goto('about:blank');
  await page.setContent('<title>T</title><section>a</section>'
    + '<section>b</section>');
  console.log(`ok ${await page.evaluate(readPage)}`);
} catch (e) {
  console.log(String(e.message).split('\n')[0]);
  process.exitCode = 1;
} finally { await browser.close(); }
