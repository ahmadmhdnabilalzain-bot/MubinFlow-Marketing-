// Browser tests for the in-page scans of site-bar-check (page-ui.mjs).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { inPage } from '../packages/site-check/src/bar/arabic.mjs';
import { collectText } from '../packages/site-check/src/bar/page-fns.mjs';
import {
  GL_INIT, SCAN_HELPERS, scanCanvas, scanColours, scanCover, scanCursor,
} from '../packages/site-check/src/bar/checks.mjs';
import {
  CTRL_SEL, CTRL_HELPERS, coverCheck, markTargets, contentRects, firstFrame,
} from '../packages/site-check/src/bar/page-ui.mjs';

// CI's quick job has no browser: skip these there, run them locally.
const chromium = (() => {
  try { return createRequire(import.meta.url)('playwright').chromium; }
  catch { return null; }
})();
const it = chromium ? test : test.skip;
let browser;
let page;

before(async () => {
  if (!chromium) return;
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 800, height: 600 } });
});
after(async () => {
  if (!chromium) return;
  await browser.close();
});

const load = (html) => page.setContent(
  `<body style="margin:0;font:16px sans-serif">${html}</body>`);
const cover = () => inPage(page, coverCheck, CTRL_HELPERS, CTRL_SEL);

it('hidden, inert, disabled and click-through controls are skipped',
  async () => {
    await load(`<a href="#a">Live</a>
      <a href="#b" aria-hidden="true">Hidden</a>
      <div inert><a href="#c">Inert</a></div>
      <div style="display:none"><a href="#d">None</a></div>
      <a href="#e" style="visibility:hidden">Invisible</a>
      <a href="#f" style="pointer-events:none">Through</a>
      <button disabled>Off</button>
      <a href="#g" style="position:absolute;left:-500px">Offscreen</a>`);
    const out = await cover();
    assert.deepEqual(out.map((c) => c.label), ['Live']);
  });

it('a control clipped by an overflow carousel is skipped', async () => {
  await load(`<div style="width:100px;overflow:hidden;white-space:nowrap">
    <a href="#a" style="display:inline-block;width:100px">One</a>
    <a href="#b" style="display:inline-block;width:100px">Two</a></div>`);
  const out = await cover();
  assert.deepEqual(out.map((c) => c.label), ['One']);
});

it('a wrapped link is reached at its largest line, not the gap',
  async () => {
    await load(`<p style="width:60px;margin:0">
      <a href="#a" style="line-height:60px">aaa bbb ccc</a></p>`);
    const out = await cover();
    assert.equal(out.length, 1);
    assert.equal(out[0].ok, true);
  });

it('a control under a plain overlay is covered', async () => {
  await load(`<a href="#a" style="position:absolute;top:0;left:0">Buy</a>
    <div class="veil" style="position:absolute;top:0;left:0;
      width:200px;height:100px"></div>`);
  const out = await cover();
  assert.equal(out[0].ok, false);
  assert.match(out[0].by, /veil/);
});

it('a descendant or an ancestor link on top is not covering', async () => {
  await load(`<a href="#a"><span style="display:block;width:80px;
    height:30px">Inner</span></a>
    <button style="position:absolute;top:100px"><b>Go</b></button>`);
  const out = await cover();
  assert.deepEqual(out.map((c) => c.ok), [true, true]);
});

it('a control scrolling under a sticky header is not covered', async () => {
  await load(`<div style="position:fixed;top:0;left:0;width:800px;
    height:80px;background:#000">menu</div>
    <a href="#a" style="position:absolute;top:20px">Under</a>`);
  const out = await cover();
  assert.equal(out[0].ok, true);
});

it('same href and name share one key, one name is one control', async () => {
  await load(`<a href="#x">Shop</a><a href="#x">Shop</a>
    <a href="#x">Other</a>`);
  const out = await cover();
  assert.equal(new Set(out.map((c) => c.k)).size, 2);
  const t = await inPage(page, markTargets, CTRL_HELPERS, 40);
  assert.equal(t.total, 2);
});

it('media and url backgrounds are content; gradients are not', async () => {
  await load(`<video style="width:100px;height:50px"></video>
    <canvas width="80" height="40"></canvas>
    <img alt="" width="30" height="30"
      src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">
    <div style="width:90px;height:20px;
      background-image:url(data:image/gif;base64,R0lGODlhAQABAAAAACw=)"></div>
    <div style="width:90px;height:20px;
      background-image:linear-gradient(red,blue)"></div>`);
  const rects = await page.evaluate(contentRects);
  assert.equal(rects.length, 4);
});

it('display size is the largest text in view, not the h1', async () => {
  await load(`<h1 style="font-size:20px;margin:0">Small title</h1>
    <h2 style="font-size:64px;margin:0">Big</h2>
    <p style="font-size:16px">${'body '.repeat(40)}</p>`);
  const t = await page.evaluate(collectText);
  assert.equal(t.display, 64);
  const body = t.entries.find((e) => e.size === 16);
  assert.ok(body.chars > 100);
});

it('a fixed cookie panel over 15 percent is measured', async () => {
  await load(`<div class="cookie-banner" style="position:fixed;bottom:0;
    left:0;width:800px;height:240px">We use cookies. Accept</div>
    <header style="position:fixed;top:0;width:800px;height:50px">Menu
    </header><p>page</p>`);
  const f = await page.evaluate(firstFrame);
  assert.equal(f.cover, 0.4);
  assert.match(f.by, /cookie-banner/);
});

it('a small panel, a header or a static banner is not counted', async () => {
  await load(`<div class="promo" style="position:fixed;bottom:0;width:300px;
    height:60px">Sale offer</div>
    <header class="banner" style="position:fixed;top:0;width:800px;
    height:60px">Menu</header>
    <div class="cookie" style="height:500px">cookies accept</div>`);
  const f = await page.evaluate(firstFrame);
  assert.ok(f.cover < 0.15);
});

const GL = `<canvas id="c" width="600" height="300"
  style="display:block;width:600px;height:300px"></canvas>
  <script>const g=document.getElementById('c').getContext('webgl');
  g.clearColor(.1,.1,.12,1);g.clear(g.COLOR_BUFFER_BIT);
  g.drawArrays(g.POINTS,0,1);</script>`;
const scanned = (fn) => inPage(page, fn, SCAN_HELPERS);
let hooked = false;
const loadGl = async (html) => {
  if (!hooked) await page.addInitScript(GL_INIT);
  hooked = true;
  const doc = `<body style="margin:0;font:16px sans-serif">${html}</body>`;
  await page.goto(`data:text/html;charset=utf-8,${encodeURIComponent(doc)}`);
};

it('4in: a WebGL canvas is seen, a plain canvas is not WebGL', async () => {
  await loadGl(GL);
  const s = await scanned(scanCanvas);
  assert.deepEqual([s.canvases.length, s.canvases[0].gl], [1, true]);
  assert.ok(s.draws >= 1);
  await loadGl('<canvas width="600" height="300"></canvas>');
  assert.equal((await scanned(scanCanvas)).canvases[0].gl, false);
});

it('4jg: pure white and a white clear fail; black passes', async () => {
  await loadGl('<div style="background:#000;color:#eee">x</div>');
  assert.deepEqual(await scanned(scanColours), []);
  await loadGl('<p style="color:#fff;background:#14161a">x</p>');
  assert.match((await scanned(scanColours)).join(), /white text on p/);
  await loadGl(`<p style="color:#222;background:#eee">x</p>
    <div style="background:rgb(255 255 255 / 15%);color:#222">y</div>`);
  assert.deepEqual(await scanned(scanColours), []);
  await loadGl(GL.replace('.1,.1,.12,1', '0,0,0,1'));
  assert.deepEqual(await scanned(scanColours), []);
  await loadGl(GL.replace('.1,.1,.12,1', '1,1,1,1'));
  assert.match((await scanned(scanColours)).join(), /clear colour/);
});

it('4jg: a full cover named as a preloader is found', async () => {
  await load(`<div id="preloader" style="position:fixed;inset:0">…</div>`);
  assert.deepEqual(await scanned(scanCover), ['preloader']);
  await load(`<div id="hero" style="position:fixed;inset:0">…</div>
    <div class="loader" style="position:fixed;width:40px;height:40px">
    </div>`);
  assert.deepEqual(await scanned(scanCover), []);
});

it('4jg: cursor none and a follower dot are found', async () => {
  await load('<div style="cursor:none">hello</div>');
  assert.ok((await scanned(scanCursor)).hidden > 0);
  await load(`<div class="cursor-dot" style="position:fixed;width:20px;
    height:20px;background:#889"></div>`);
  const c = await scanned(scanCursor);
  assert.deepEqual([c.hidden, c.followers], [0, 1]);
});

// 4el, 4iq: the gate reads what a real run returns, so a run must hold
// every required check; a plain page that breaks the bar is stopped.
it('a real run holds every required check and a bad page is stopped',
  async () => {
    const { runBar, REQUIRED_CHECKS, siteCheckProblems, buildGateProblems }
      = await import('../packages/site-check/src/bar/index.mjs');
    const html = '<body style="margin:0;background:#000;color:#fff">'
      + '<h1>Hello</h1><p style="font-size:8px">tiny</p></body>';
    const url = `data:text/html,${encodeURIComponent(html)}`;
    const { results } = await runBar(browser, { url, widths: [1440, 375] });
    const ids = new Set(results.map((r) => r.id));
    for (const id of REQUIRED_CHECKS) assert.ok(ids.has(id), id);
    const problems = siteCheckProblems(results);
    assert.ok(problems.length > 0, 'a black page with 8px text is stopped');
    assert.ok(problems.some((p) => /fails "font sizes"|fails "pure/.test(p)),
      problems.join(' | '));
    assert.ok(buildGateProblems({ results, cold: undefined }).length
      > problems.length, 'the build gate adds the cold review problems');
  });
