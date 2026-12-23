// Rule 5ai in a real browser: with the browser's own limit switched off
// (frames come far faster than 60, as on a fast screen), no live effect
// draws over 60 a second.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { marketingLookExport } from
  '../packages/shader-library/src/looks/export.ts';
import looks from '../packages/shader-library/src/looks/looks.json'
  with { type: 'json' };
import { marketingExportEffect } from
  '../packages/site-shaders/src/export.ts';
import { RUNTIME_SOURCE } from '../packages/embed-targets/src/runtime.ts';

const MOST = 62;
const SECONDS = 2;
let browser;
before(async () => {
  browser = await chromium.launch({ args: ['--disable-frame-rate-limit',
    '--disable-gpu-vsync', '--use-gl=angle', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader'] });
});
after(() => browser.close());

/** Calls a second of `name` on the page after it has settled. */
async function rate(body, name = 'draws') {
  const context = await browser.newContext({ viewport: { width: 320,
    height: 240 } });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.draws = 0;
      for (const c of [WebGLRenderingContext, WebGL2RenderingContext]) {
        const was = c.prototype.drawArrays;
        c.prototype.drawArrays = function (...a) {
          window.draws++; was.apply(this, a);
        };
      }
    });
    await page.route('http://cap.test/**', (r) => {
      const at = new URL(r.request().url()).pathname;
      if (at === '/') return r.fulfill({ contentType: 'text/html', body });
      return r.fulfill({ contentType: 'text/javascript',
        body: fs.readFileSync(new URL(`./lib${at}`, import.meta.url)) });
    });
    await page.goto('http://cap.test/');
    await page.waitForTimeout(500);
    const from = await page.evaluate((n) => window[n], name);
    await page.waitForTimeout(SECONDS * 1000);
    return (await page.evaluate((n) => window[n], name) - from) / SECONDS;
  } finally { await context.close(); }
}
const box = (inner) => '<body style="margin:0"><div id="b" style="width:'
  + `160px;height:120px">${inner}</div>`;
const holds = (n, what) => {
  assert.ok(n > 5, `${what} draws (${n} a second)`);
  assert.ok(n <= MOST, `${what}: ${n} a second, at most 60`);
};

test('this browser offers frames far faster than 60', async () => {
  const n = await rate('<b id=c></b><script>window.n=0;'
    + 'const f=()=>{c.textContent=++n;'
    + 'requestAnimationFrame(f)};f()</script>', 'n');
  assert.ok(n > 100, `only ${n} a second: the cap is not tested`);
});

test('the governor', async () => {
  holds(await rate('<script type="module">import {nextFrame} from '
    + '"/governor.mjs";window.n=0;const f=()=>{n++;nextFrame(f)};'
    + 'nextFrame(f)</script>', 'n'), 'nextFrame');
});

test('an exported look', async () => {
  const row = looks[0];
  holds(await rate(box('') + marketingLookExport(row, {}, 'html').code),
    'the look snippet');
});

test('an exported background effect', async () => {
  const { html } = marketingExportEffect('mesh',
    ['#102030', '#405060'], { force: true });
  holds(await rate(box(html)), 'the effect snippet');
});

test('an embed asked for 120 draws 60', async () => {
  const fs2 = '#version 300 es\nprecision highp float;out vec4 c;'
    + 'void main(){c=vec4(1.0);}';
  const scene = JSON.stringify({ fs: fs2, u: {}, speed: 1, loop: 8,
    still: 0, fallback: '#000' });
  holds(await rate(`${box('')}<script>${RUNTIME_SOURCE};mfEmbed(`
    + `document.getElementById("b"),${scene},{fps:120,lazyLoad:false})`
    + '</script>'), 'the embed');
});
