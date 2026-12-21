// The markup and bake blocks on a page (R2B, LEDGER 4vy): each block is
// placed from data-mf-block and data-mf-props, filled with the client's
// own words from its fallback, refused in words when it has none, when a
// prop is wrong, when a file is not the order's, or when the owner's UI
// bans forbid it; and the page mounts in a real Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { assemble, summaryOf } from './lib/web-assemble.mjs';
import { fillFaults } from './lib/web-fill.mjs';
import { BLOCKS, page, PICTURE } from './live/web-adapters/markup-page.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wam-'));
const mount = (id, props, inner) => `<div data-mf-block="${id}"${props
  ? ` data-mf-props='${JSON.stringify(props)}'` : ''}>${inner}</div>`;
const run = (m, files = [PICTURE]) => assemble(page([m]),
  { dir: tmp(), files });
const said = async (m, files) => (await run(m, files)).faults?.join(' | ');
const OK = {
  'ui-micro-switch': '<label><input type="checkbox"> Email me</label>',
  'ui-micro-checkbox': '<label><input type="checkbox"> I accept</label>',
  'ui-micro-range': '<label>Bags <input type="range" value="5"></label>',
  'ui-micro-stepper': '<label>Seats <input type="number" value="2"></label>',
  'ui-micro-input': '<label>Mobile</label><input type="tel">',
  'ui-micro-selector': '<label>Roast</label><select><option>Light</option>'
    + '<option>Dark</option></select>',
  'ui-micro-tooltip': '<button>Why</button><span>Rest days</span>',
  'ui-micro-pagination': '<nav><a>1</a><a>2</a></nav>',
  'ui-micro-breadcrumb': '<ol><li><a href="/">Home</a></li><li>Beans</li></ol>',
  'ui-micro-accordion': '<details><summary>Q</summary>A</details>',
  'ui-micro-modal': '<button>Open</button><h2>T</h2><p>Body</p>',
};

test('every control is placed once its fallback holds the client\'s '
  + 'words', async () => {
  for (const [id, inner] of Object.entries(OK)) {
    const r = await run(mount(id, {}, inner));
    assert.equal(r.ok, true, `${id}: ${r.faults}`);
    assert.match(r.html, /mf-runtime\.js/);
  }
});

test('a control with no words of the client is refused in words',
  async () => {
    for (const id of Object.keys(OK)) {
      const f = await said(mount(id, {}, '<i></i>'));
      assert.match(f, /needs/, `${id} was not refused: ${f}`);
    }
  });

test('the headline, the pieces and the stack are the client\'s own',
  async () => {
    const t = (props, inner) => said(mount('text-preset', props, inner));
    assert.match(await t({}, 'Dubai'), /never used/);
    assert.match(await t({ text: 'Marsa' }, 'Other words'), /must read/);
    assert.equal(await t({ text: 'Marsa' }, 'Marsa'), undefined);
    const p = (props, inner) => said(mount('ui-motion-piece', props, inner));
    assert.match(await p({ id: 'loader-bar' }, '<i></i>'), /own words/);
    assert.match(await p({ id: 'glow-card' }, '<p>One line</p>'),
      /two lines/);
    assert.match(await p({ id: 'chart-bars' }, '<p>x</p><ul><li>a</li></ul>'),
      /data-value/);
    assert.equal(await p({ id: 'chart-bars' }, '<p>Sales</p><ul><li data-'
      + 'value="40">Sat</li><li data-value="80">Sun</li></ul>'), undefined);
  });

test('the owner\'s UI bans keep four pieces off a page', async () => {
  for (const id of ['orb', 'thinking', 'loader-dots', 'assistant-pill']) {
    assert.match(await said(mount('ui-motion-piece', { id },
      '<p>Words</p>')), /UI bans/, id);
  }
  assert.equal(await said(mount('ui-motion-piece', { id: 'loader-ring' },
    '<p>Words</p>')), undefined);
});

test('a bad prop is refused in words', async () => {
  assert.match(await said(mount('ui-micro-switch', { lang: 'fr' },
    OK['ui-micro-switch'])), /not one of the listed values/);
  assert.match(await said(mount('text-preset', { text: 'A', preset: 'x' },
    'A')), /not one of the listed values/);
  assert.match(await said(mount('layer-stack', { width: 2 }, '<p>x</p>')),
    /low/);
});

test('a file that is not on the order\'s list is refused', async () => {
  const stack = mount('layer-stack', { layers: [{ id: 'a', kind: 'image' }] },
    '<img src="not-mine.png" alt="x">');
  assert.match(await said(stack), /not a file of this order/);
  assert.equal(await said(stack.replace('not-mine.png', PICTURE)),
    undefined);
  assert.match(await said(mount('stylise-picture', {}, '<img src="x.png" '
    + 'alt="y">')), /must be a file of this order/);
  assert.match(await said(mount('video-fx-clip', { input: 'x.mp4' },
    '<p>Caption</p>')), /must be a file of this order/);
  assert.match(await said(mount('mockup-screen-clip', { recording: 'x.mp4' },
    '<p>Caption</p>')), /must be a file of this order/);
});

test('a video layer is placed from a clip of the order, and only that',
  async () => {
    const v = (src) => mount('layer-stack', { layers: [{ id: 'v',
      kind: 'video' }] }, `<video src="${src}"></video><p>The roast</p>`);
    const files = [PICTURE, 'assets/roast.mp4'];
    assert.match(await said(v('assets/other.mp4'), files),
      /"assets\/other.mp4" is not a file of this order/);
    assert.equal(await said(v('assets/roast.mp4'), files), undefined);
    assert.equal(await said(mount('layer-stack', { layers: [{ id: 'v',
      kind: 'video' }] }, '<video><source src="assets/roast.mp4">'
      + '</video><p>The roast</p>'), files), undefined);
    assert.match(await said(mount('layer-stack', { layers: [{ id: 'v',
      kind: 'video' }] }, '<p>x</p>'), files), /video layer.*<video src/);
  });

test('a scene layer and an effect on a layer reach the page', async () => {
  const ground = { id: 'g', kind: 'solid', colour: '#10151c' };
  const with_ = (layer, inner = '<p>x</p>') => mount('layer-stack',
    { layers: [ground, layer] }, inner);
  assert.equal(await said(with_({ id: 's', kind: 'scene',
    scene: 'sdf-solid', shape: 'gem', material: 'glass',
    effect: 'gaussian-blur' })), undefined);
  assert.equal(await said(with_({ id: 's', kind: 'scene',
    scene: 'env-scene', family: 'sky', effect: 'bloom' })), undefined);
  assert.match(await said(with_({ id: 's', kind: 'scene',
    scene: 'sdf-solid', effect: 'no-such-effect' })), /no effect/);
  assert.match(await said(with_({ id: 's', kind: 'scene',
    scene: 'fireworks' })), /one of the listed values|sdf-solid or env/);
});

test('a viewer with no model of the order is refused in words', async () => {
  assert.match(await said(mount('ar-viewer', {}, '<p>x</p>')),
    /must be a file of this order/);
});

test('the maker is told what to write under each markup block', () => {
  const s = summaryOf();
  for (const id of [...Object.keys(OK), 'text-preset', 'ui-motion-piece',
    'layer-stack', 'stylise-picture']) {
    assert.match(s, new RegExp(`- ${id}: .*FALLBACK:`), id);
  }
});

test('the fallback reader runs on the page and at build the same way',
  async () => {
    assert.deepEqual(await fillFaults('ui-micro-switch', '<p>x</p>', {}, {},
      []), []);
    assert.match((await fillFaults('ui-micro-switch', '', {}, {}, []))[0],
      /label text/);
  });

test('a picture is baked at build time into a file the page uses',
  async () => {
    const dir = tmp();
    fs.mkdirSync(path.join(dir, 'assets'));
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
      'testsrc2=s=160x120:d=1', '-frames:v', '1',
      path.join(dir, 'assets/a.png')]);
    const m = mount('stylise-picture', { effect: 'mondrian' },
      '<img src="assets/a.png" alt="The roastery door">');
    const r = await assemble(page([m]), { dir, files: ['assets/a.png'] });
    assert.equal(r.ok, true, r.faults);
    const file = r.baked[0].files[0];
    assert.ok(fs.statSync(path.join(dir, file)).size > 100);
    assert.match(r.html, new RegExp(`<img src="${file}" alt="The roastery`));
    assert.doesNotMatch(r.html, /data-mf-block/);
  });

test('a Q and A of the accordion block is told as FAQPage by the layer',
  async () => {
    const { specFromPage } = await import('./lib/site-layer-spec.mjs');
    const html = '<html lang="en"><head><title>T</title></head><body><main>'
      + `${OK['ui-micro-accordion']}</main></body></html>`;
    const { spec } = specFromPage({ client: 'x' }, html,
      { origin: 'https://x.example' });
    assert.deepEqual(spec.pages[0].faq, [['Q', 'A']]);
  });

const chromeOf = async () => {
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  try { return await findChromium(); } catch { return null; }
};

test('the whole page mounts in Chromium, with no console error and a '
  + 'working control', async (t) => {
  const exe = await chromeOf();
  if (!exe) return t.skip('no Chromium on this machine');
  const dir = tmp();
  fs.writeFileSync(path.join(dir, PICTURE), Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAF'
    + 'AAH/iZk9HQAAAABJRU5ErkJggg==', 'base64'));
  const r = await assemble(page(BLOCKS), { dir, files: [PICTURE] });
  assert.equal(r.ok, true, r.faults);
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  const srv = http.createServer((q, s) => {
    if (q.url === '/favicon.ico') return s.writeHead(204).end();
    const f = path.join(dir, q.url === '/' ? 'index.html' : q.url.slice(1));
    if (!fs.existsSync(f)) return s.writeHead(404).end();
    s.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : f.endsWith('.png') ? 'image/png'
        : 'text/html' }).end(fs.readFileSync(f));
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const b = await req('playwright-core').chromium.launch({ executablePath: exe,
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 900 } });
    const errs = [];
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    await p.waitForFunction(() => window.__mf?.done, null, { timeout: 20000 });
    const mf = await p.evaluate(() => window.__mf);
    assert.equal(mf.mounted, mf.total);
    assert.equal(mf.total, BLOCKS.length);
    const sw = p.locator('[role=switch]').first();
    const was = await sw.getAttribute('aria-checked');
    await sw.click();
    assert.notEqual(await sw.getAttribute('aria-checked'), was);
    assert.deepEqual(errs, []);
  } finally { await b.close(); srv.close(); }
});

test('mockup bakes past the cap are refused in words, before any '
  + 'browser is started', async () => {
  const { MOCKUP_BAKES_MAX } = await import('./lib/web-bake-blocks.mjs');
  const m = (i) => mount('mockup-screen-clip', { recording: 'rec.mp4',
    longEdge: 400 + i }, `<p>Caption ${i}</p>`);
  const many = Array.from({ length: MOCKUP_BAKES_MAX + 1 }, (_, i) => m(i));
  const t = Date.now();
  const r = await assemble(page(many), { dir: tmp(),
    files: [PICTURE, 'rec.mp4'] });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' | '), new RegExp(`${MOCKUP_BAKES_MAX + 1} `
    + `mockup-screen-clip.*${MOCKUP_BAKES_MAX} is the most`));
  assert.ok(Date.now() - t < 4000, 'refused before the first bake');
});
