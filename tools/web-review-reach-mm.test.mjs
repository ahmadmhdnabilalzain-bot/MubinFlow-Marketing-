// Review of the R2B markup and media adapters (W-REVIEW-CAP, reach-mm):
// each test here failed on the merged code before its fix.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';
import { glbFacts } from './lib/web-media-files.mjs';
import { specFromPage } from './lib/site-layer-spec.mjs';

register();
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rmm-'));
const page = (...m) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1>${m.join('')}</body></html>`;
const mount = (id, props, inner) => `<div data-mf-block="${id}" `
  + `data-mf-props='${JSON.stringify(props)}'>${inner}</div>`;
// a small raw picture (P6): the same byte length for every colour
const ppm = (v) => Buffer.concat([Buffer.from('P6\n8 8\n255\n'),
  Buffer.alloc(8 * 8 * 3, v)]);
const stylise = (src, alt = 'Door') => mount('stylise-picture',
  { effect: 'mondrian' }, `<img src="${src}" alt="${alt}">`);
const withFiles = (files) => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'assets'));
  for (const [f, b] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, f), b);
  }
  return { dir, files: Object.keys(files) };
};

test('the reader decodes numeric and named entities of the client\'s '
  + 'words (an apostrophe, a dash, Arabic)', async () => {
  const { fillOf } = await import(
    './lib/web-runtime/markup/fill.ts');
  const f = fillOf('ui-micro-switch', '<label><input type="checkbox"> Dar '
    + 'Al Oud&rsquo;s &#8212; &mdash; &#x62F;&hellip;</label>');
  assert.equal(f.ok, true);
  assert.equal(f.props.label, 'Dar Al Oud\u2019s \u2014 \u2014 \u062f\u2026');
});

test('a headline with a typographic apostrophe is not refused for '
  + 'reading differently from its text prop', async () => {
  const dir = tmp();
  const r = await assemble(page(mount('text-preset', { text:
    'Dar Al Oud\u2019s' }, 'Dar Al Oud&rsquo;s')), { dir, files: [] });
  assert.equal(r.ok, true, r.faults);
});

test('a caption with &amp; is not escaped twice on a baked picture',
  async () => {
    const o = withFiles({ 'assets/a.ppm': ppm(30) });
    const r = await assemble(page(stylise('assets/a.ppm',
      'Salt &amp; Oud')), o);
    assert.equal(r.ok, true, r.faults);
    assert.match(r.html, /alt="Salt &amp; Oud"/);
    assert.doesNotMatch(r.html, /&amp;amp;/);
  });

test('two different pictures of the same byte length are baked to two '
  + 'different files', async () => {
  const o = withFiles({ 'assets/a.ppm': ppm(30), 'assets/b.ppm': ppm(220) });
  const r = await assemble(page(stylise('assets/a.ppm'),
    stylise('assets/b.ppm')), o);
  assert.equal(r.ok, true, r.faults);
  const [x, y] = r.baked.map((b) => b.files[0]);
  assert.notEqual(x, y);
});

test('a picture that cannot be read is refused in words, not thrown',
  async () => {
    const o = withFiles({ 'assets/bad.png': Buffer.from('not a picture') });
    const r = await assemble(page(stylise('assets/bad.png')), o);
    assert.equal(r.ok, false);
    assert.match(r.faults.join(' '), /stylise-picture: .*(cannot|could not)/);
  });

test('a very wide picture is baked or refused in words, not thrown',
  async () => {
    const wide = Buffer.concat([Buffer.from('P6\n4000 1\n255\n'),
      Buffer.alloc(4000 * 3, 90)]);
    const o = withFiles({ 'assets/wide.ppm': wide });
    const r = await assemble(page(stylise('assets/wide.ppm')), o);
    assert.ok(r.ok || r.faults.length, 'no sentence');
  });

test('a baked-video mount the model wrote itself is refused (only the '
  + 'build makes one)', async () => {
  const o = withFiles({ 'assets/x.mp4': 'x' });
  const m = '<div data-mf-block="baked-video"><video src="assets/x.mp4" '
    + 'autoplay></video></div>';
  const r = await assemble(page(m), o);
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /baked-video/);
});

const glbOf = (json) => {
  const j = Buffer.from(JSON.stringify(json));
  const pad = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]);
  const h = Buffer.alloc(20);
  h.writeUInt32LE(0x46546c67, 0);
  h.writeUInt32LE(2, 4);
  h.writeUInt32LE(20 + pad.length, 8);
  h.writeUInt32LE(pad.length, 12);
  h.writeUInt32LE(0x4e4f534a, 16);
  return Buffer.concat([h, pad]);
};

test('a glTF with odd node lists is reported unreadable, not thrown',
  () => {
    for (const json of [{ nodes: 5 }, { nodes: [null] },
      { nodes: [{ name: 7 }] }, { meshes: 'x', animations: {} }]) {
      const f = path.join(tmp(), 'm.glb');
      fs.writeFileSync(f, glbOf(json));
      const r = glbFacts(f);
      assert.ok(r.error || Array.isArray(r.nodes), JSON.stringify(json));
      if (!r.error) {
        assert.ok(r.nodes.every((n) => typeof n === 'string'));
      }
    }
  });

test('a question with no answer is not told to search engines as a '
  + 'FAQPage entry', () => {
  const html = '<html lang="en"><head><title>T</title></head><body><main>'
    + '<details><summary>Open?</summary></details>'
    + '<details><summary>Q</summary>A</details></main></body></html>';
  const { spec } = specFromPage({ client: 'x' }, html,
    { origin: 'https://x.example' });
  assert.deepEqual(spec.pages[0].faq, [['Q', 'A']]);
});

test('the page reader and the build reader hold one table of character '
  + 'references', async () => {
  const { unesc } = await import('./lib/web-runtime/markup/html.ts');
  const { decodeEntities, NAMED } = await import(
    './lib/html-entities.mjs');
  const all = Object.keys(NAMED).map((k) => `&${k};`).join('|')
    + '|&#8217;|&#x2014;|&#0;|&#xD800;|&#99999999;|&unknown;|&amp;lt;';
  assert.equal(unesc(all), decodeEntities(all));
  assert.equal(decodeEntities('&amp;lt;'), '&lt;');
});

test('a script that only mentions ld+json in another attribute is a '
  + 'script, not data', async () => {
  const { assembledFaults } = await import('./lib/web-assemble.mjs');
  const dir = tmp();
  const r = await assemble(page(mount('ui-micro-switch', {},
    '<label><input type="checkbox"> Email me</label>')), { dir,
    files: [] });
  assert.equal(r.ok, true, r.faults);
  assert.deepEqual(assembledFaults(r.html, dir), []);
  const data = r.html.replace('</body>', '<script type="application/ld+json'
    + '">{}</script></body>');
  assert.deepEqual(assembledFaults(data, dir), []);
  const sneak = r.html.replace('</body>', '<script data-k="application/'
    + 'ld+json">alert(1)</script></body>');
  assert.match(assembledFaults(sneak, dir).join(), /scripts; only ours/);
});

const chromeOf = async () => {
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  try { return await findChromium(); } catch { return null; }
};

test('a layer stack on an Arabic page is named by the order\'s own alt, '
  + 'in the page\'s language, never by a stock English word',
async (t) => {
  const exe = await chromeOf();
  if (!exe) return t.skip('no Chromium on this machine');
  const { createRequire } = await import('node:module');
  const { default: http } = await import('node:http');
  const dir = tmp();
  const pic = 'a.png';
  fs.writeFileSync(path.join(dir, pic), Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAF'
    + 'AAH/iZk9HQAAAABJRU5ErkJggg==', 'base64'));
  const alt = '\u0628\u0646 \u0645\u062d\u0645\u0635';
  const html = page(mount('layer-stack', { width: 1200, height: 630,
    layers: [{ id: 'g', kind: 'solid', colour: '#222222', blend: 'normal',
      opacity: 1 }, { id: 'b', kind: 'image', colour: '#111111',
      blend: 'screen', opacity: 1 }] }, `<img src="${pic}" alt="${alt}">`))
    .replace('lang="en" dir="ltr"', 'lang="ar" dir="rtl"');
  const r = await assemble(html, { dir, files: [pic] });
  assert.equal(r.ok, true, r.faults);
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  const srv = http.createServer((q, s) => {
    const f = path.join(dir, q.url === '/' ? 'index.html' : q.url.slice(1));
    if (!fs.existsSync(f)) return s.writeHead(404).end();
    s.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : f.endsWith('.png') ? 'image/png'
        : 'text/html; charset=utf-8' }).end(fs.readFileSync(f));
  });
  await new Promise((ok) => keep(srv).listen(0, '127.0.0.1', ok));
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const b = await launch(req('playwright-core').chromium, { executablePath: exe,
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage();
    await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    await p.waitForFunction(() => window.__mf?.done, null, { timeout: 20000 });
    const got = await p.evaluate(() => {
      const c = document.querySelector('[data-mf-block] canvas');
      return { label: c?.getAttribute('aria-label'),
        dir: c?.parentElement?.getAttribute('dir'),
        state: document.querySelector('[data-mf-block]')
          .getAttribute('data-mf-state') };
    });
    assert.equal(got.state, 'mounted');
    assert.equal(got.label, alt);
    assert.equal(got.dir, 'rtl');
  } finally { await b.close(); srv.close(); }
});

test('a block hidden inside another block\'s fallback is refused (the '
  + 'page script would run it with none of the checks)', async () => {
  const dir = tmp();
  const inner = '<label><input type="checkbox"> Email me</label>'
    + '<div data-mf-block="explode-product" data-mf-props=\'{"glbUrl":'
    + '"https://x.example/a.glb"}\'><p>x</p></div>';
  const r = await assemble(page(mount('ui-micro-switch', {}, inner)),
    { dir, files: [] });
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /inside its fallback/);
});

test('no sample word of a package reaches the DOM of a page that places '
  + 'every markup block', async (t) => {
  const exe = await chromeOf();
  if (!exe) return t.skip('no Chromium on this machine');
  const { createRequire } = await import('node:module');
  const { default: http } = await import('node:http');
  const { BLOCKS, page: proof, PICTURE } = await import(
    './live/web-adapters/markup-page.mjs');
  const dir = tmp();
  fs.writeFileSync(path.join(dir, PICTURE), Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAF'
    + 'AAH/iZk9HQAAAABJRU5ErkJggg==', 'base64'));
  const r = await assemble(proof(BLOCKS), { dir, files: [PICTURE] });
  assert.equal(r.ok, true, r.faults);
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  const srv = http.createServer((q, s) => {
    const f = path.join(dir, q.url === '/' ? 'index.html' : q.url.slice(1));
    if (!fs.existsSync(f)) return s.writeHead(404).end();
    s.writeHead(200, { 'content-type': f.endsWith('.js')
      ? 'text/javascript' : f.endsWith('.png') ? 'image/png'
        : 'text/html; charset=utf-8' }).end(fs.readFileSync(f));
  });
  await new Promise((ok) => keep(srv).listen(0, '127.0.0.1', ok));
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const b = await launch(req('playwright-core').chromium, { executablePath: exe,
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    {
      const p = await b.newPage();
      await p.goto(`http://127.0.0.1:${srv.address().port}/`);
      await p.waitForFunction(() => window.__mf?.done, null,
        { timeout: 20000 });
      const dom = (await p.evaluate(() => {
        const c = document.documentElement.cloneNode(true);
        c.querySelectorAll('script,style').forEach((e) => e.remove());
        return c.outerHTML;
      }));
      const src = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
      for (const w of ['Dubai Marina', 'Weekly report', 'Your table at',
        'Ask the assistant', 'Loading', 'Campaigns live', 'Picture']) {
        if (!src.includes(w)) {
          assert.ok(!dom.includes(w), `sample "${w}" is on the page`);
        }
      }
      await p.close();
    }
  } finally { await b.close(); srv.close(); }
});
