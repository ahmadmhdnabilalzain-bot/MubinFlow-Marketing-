// W-WEB-FIX-SITE, items 2 to 10: what a built site now carries and what
// the site QA gate now refuses. The pure rules run on plain data; the
// browser ones open small pages in Chromium (skipped, and said so, when
// there is none). Each test fails on the code before the fix.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';
import { FACES } from './fixtures/typeface.mjs';
import { hardenSite } from './lib/site-harden.mjs';
import { siteQaFaults } from './lib/site-qa.mjs';
import { siteFileFaults, headerFaults, fontFaults }
  from './lib/site-qa-files.mjs';
import { contrastFaults, contrastMends, loaderFaults, motionFaults,
  pictureFaults, gapFaults } from './lib/site-qa-more.mjs';
import { headersFile, htaccessFile } from './lib/site-headers.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
let chromium = null;
try { chromium = await (await import(
  '../packages/site-look/src/chromium.ts')).findChromium(); } catch { }
const skip = chromium ? false : 'no Chromium here';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wfs-'));
const SHELL = (body, css = '') => `<!doctype html>\n<html lang="en" `
  + `dir="ltr"><head><meta charset="utf-8"><title>Test Co</title><style>`
  + `body{margin:0;background:#101010;color:#f0f0f0;font:18px/1.6 `
  + '"SF Pro Display","Helvetica Neue",sans-serif}main{padding:24px}'
  + `a{color:#fff}${css}`
  + `</style></head><body><main><h1>Test Co</h1>${body}</main></body></html>`;
const site = (html) => { const d = tmp();
  fs.writeFileSync(path.join(d, 'index.html'), html); return d; };

// ---- item 2: headers -------------------------------------------------
test('headers: both files carry every header, the policy enforced',
  async () => {
    const dir = site(SHELL('<p>Hello there.</p>'));
    await hardenSite(dir, { name: 'Test Co', typeface: FACES });
    for (const f of ['_headers', '.htaccess']) {
      const t = fs.readFileSync(path.join(dir, f), 'utf8');
      for (const re of [/Strict-Transport-Security/, /nosniff/,
        /Referrer-Policy/, /Permissions-Policy/, /X-Frame-Options.*DENY/,
        /frame-ancestors 'none'/, /immutable/]) assert.match(t, re, f);
      assert.doesNotMatch(t, /Content-Security-Policy-Report-Only/);
    }
    assert.deepEqual(siteFileFaults(dir), []);
  });

test('headers: a missing header is named', () => {
  const dir = site(SHELL('<p>x</p>'));
  const pg = [{ file: 'index.html', csp: null }];
  fs.writeFileSync(path.join(dir, '_headers'), headersFile(pg).replace(
    /.*X-Frame-Options.*\n/, ''));
  fs.writeFileSync(path.join(dir, '.htaccess'), htaccessFile(pg));
  const f = headerFaults(dir, ['index.html']).join('\n');
  assert.match(f, /_headers has no X-Frame-Options/);
  assert.doesNotMatch(f, /\.htaccess has no/);
  const rep = headersFile(pg).replace('Content-Security-Policy',
    'Content-Security-Policy-Report-Only');
  fs.writeFileSync(path.join(dir, '_headers'), rep);
  assert.match(headerFaults(dir, []).join(), /report-only/);
});

test('headers: the policy is the page\'s own, plus frame-ancestors',
  async () => {
    const d = tmp();
    const r = await assemble(SHELL('<div data-mf-block="particle-form" '
      + 'data-mf-props=\'{}\'><p>Marsa, readable without script.</p></div>'),
    { dir: d, files: [] });
    fs.writeFileSync(path.join(d, 'index.html'), r.html);
    await hardenSite(d, { name: 'Test Co', typeface: FACES });
    const meta = /Content-Security-Policy"\s+content="([^"]*)"/.exec(
      fs.readFileSync(path.join(d, 'index.html'), 'utf8'))[1]
      .replace(/\s+/g, ' ');
    const h = fs.readFileSync(path.join(d, '_headers'), 'utf8');
    assert.ok(h.includes(`${meta}; frame-ancestors 'none'`), h);
    assert.match(meta, /manifest-src 'self'/);
    assert.deepEqual(siteFileFaults(d), []);
  });

// ---- item 3: favicon and manifest -------------------------------------
test('icons: a favicon set and a manifest, linked from every page',
  async () => {
    const dir = site(SHELL('<p>Hello there.</p>'));
    await hardenSite(dir, { name: 'Test Co', typeface: FACES });
    for (const f of ['favicon.ico', 'icon-192.png', 'icon-512.png',
      'icon-maskable.png', 'apple-touch-icon.png', 'site.webmanifest']) {
      assert.ok(fs.existsSync(path.join(dir, f)), f);
    }
    const ico = fs.readFileSync(path.join(dir, 'favicon.ico'));
    assert.equal(ico.readUInt16LE(2), 1);
    const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    assert.match(html, /rel="icon"[^>]*href="\/favicon\.ico"/);
    assert.match(html, /rel="manifest"[^>]*href="\/site\.webmanifest"/);
    assert.deepEqual(siteFileFaults(dir), []);
    fs.rmSync(path.join(dir, 'favicon.ico'));
    assert.match(siteFileFaults(dir).join(), /favicon\.ico is missing/);
  });

test('icons: no console error, no failed request, on a hardened page',
  { skip }, async () => {
    const dir = site(SHELL('<p>Hello there.</p><div id="top"></div><a '
      + 'href="#top" style="display:inline-block;min-height:44px">Top</a>'));
    await hardenSite(dir, { name: 'Test Co', typeface: FACES });
    assert.deepEqual(await siteQaFaults(path.join(dir, 'index.html')), []);
  });

// ---- item 4: hero links over a canvas ----------------------------------
test('a link inside a block that draws is not under its canvas',
  { skip, timeout: 120000 }, async () => {
    const d = tmp();
    const html = SHELL('<div data-mf-block="particle-form" data-mf-props=\''
      + '{}\' style="min-height:420px"><h2 id="b">Book</h2><p>Colour and '
      + 'care, readable without script.</p><a href="#b" style="display:'
      + 'inline-flex;align-items:center;min-height:48px;padding:0 24px">'
      + 'Book a colour appointment</a></div>');
    const r = await assemble(html, { dir: d, files: [] });
    assert.equal(r.ok, true, String(r.faults));
    fs.writeFileSync(path.join(d, 'index.html'), r.html);
    const f = await siteQaFaults(path.join(d, 'index.html'));
    assert.deepEqual(f.filter((x) => /covered/.test(x)), []);
  });

// ---- item 5: targets ----------------------------------------------------
test('targets: 44 px and 8 px apart; the media page\'s 20 px links are '
  + 'mended', { skip, timeout: 120000 }, async () => {
  const dir = site(SHELL('<p><a href="#top">Or begin with a tasting evening'
    + '</a></p><p><a href="#top">Ask for a tasting place</a></p><div '
    + 'id="top"></div><nav><a href="#top" style="display:inline-block;'
    + 'padding:12px 14px">One</a><a href="#top" style="display:inline-block;'
    + 'padding:12px 14px">Two</a></nav>'));
  const file = path.join(dir, 'index.html');
  const before = await siteQaFaults(file, { widths: [390] });
  assert.ok(before.some((x) => /control too small.*tasting evenin/.test(x)),
    before.join('\n'));
  assert.ok(before.some((x) => /targets too close/.test(x)), before.join());
  await hardenSite(dir, { name: 'Test Co', typeface: FACES });
  assert.deepEqual(await siteQaFaults(file, { widths: [390] }), []);
});

test('targets: the gap rule', () => {
  const c = { what: '<a> "x"', gap: 3, inline: false };
  assert.equal(gapFaults([c]).length, 1);
  assert.equal(gapFaults([{ ...c, gap: 8 }]).length, 0);
  assert.equal(gapFaults([{ ...c, inline: true }]).length, 0);
});

// ---- item 6: pictures --------------------------------------------------
test('pictures: AVIF and WebP with a PNG fallback; fetchpriority on the '
  + 'first, lazy only below the fold', { skip, timeout: 120000 },
async () => {
  const dir = site(SHELL('<img src="/hero.png" alt="A hero" width="800" '
    + 'height="400"><div style="height:2400px"></div><img src="/low.png" '
    + 'alt="A lower one" width="400" height="200">'));
  for (const n of ['hero', 'low']) await sharp({ create: { width: 1200,
    height: 600, channels: 3, background: '#884422' } }).png()
    .toFile(path.join(dir, `${n}.png`));
  await hardenSite(dir, { name: 'Test Co', typeface: FACES });
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
    .replace(/\s+/g, ' ');
  const pics = [...html.matchAll(/<picture>.*?<\/picture>/g)].map((m) => m[0]);
  assert.equal(pics.length, 2);
  for (const p of pics) {
    assert.match(p, /<source type="image\/avif" srcset="[^"]*\.avif \d+w/);
    assert.match(p, /<source type="image\/webp" srcset="[^"]*\.webp \d+w/);
    assert.match(p, /sizes="/);
    assert.match(p, /<img [^>]*src="\/(hero|low)\.png"/);
  }
  assert.match(pics[0], /fetchpriority="high"/);
  assert.doesNotMatch(pics[0], /loading="lazy"/);
  assert.match(pics[1], /loading="lazy"/);
  assert.doesNotMatch(pics[1], /fetchpriority/);
  assert.deepEqual(await siteQaFaults(path.join(dir, 'index.html'),
    { widths: [1440] }), []);
});

test('pictures: the rules', () => {
  const p = { src: '/a.png', top: 10, fold: 900, lazy: false, prio: null,
    picture: false, srcset: false, sizes: false, mount: false };
  assert.match(pictureFaults([p]).join(), /no WebP or AVIF source/);
  assert.match(pictureFaults([p]).join(), /fetchpriority=high/);
  assert.match(pictureFaults([{ ...p, lazy: true }]).join(),
    /lazy but sits above the fold/);
  assert.match(pictureFaults([{ ...p, top: 3000 }]).join(),
    /below the fold and loads at once/);
  // the opening's pictures share the first screen on a desk and stand in
  // a column on a phone: they load at once on both
  assert.doesNotMatch(pictureFaults([{ ...p, top: 3000, opening: true }])
    .join(), /loads at once/);
  // a picture inside a block is the block's: no source set is asked of it
  assert.deepEqual(pictureFaults([{ ...p, mount: true }]), []);
  assert.match(pictureFaults([{ ...p, mount: true, lazy: true }]).join(),
    /lazy but sits above the fold/);
  const good = { ...p, picture: true, srcset: true, sizes: true,
    prio: 'high' };
  assert.deepEqual(pictureFaults([good, { ...good, top: 3000, prio: null,
    lazy: true }]), []);
});

// ---- item 7: pause control, reduced motion ------------------------------
test('motion: the rules', () => {
  const base = { reduced: false, canvases: 1, pause: { w: 80, h: 44 },
    liveFrames: 20, heldFrames: 0, resumed: true };
  assert.deepEqual(motionFaults(base), []);
  assert.match(motionFaults({ ...base, pause: null }).join(),
    /no visible pause control/);
  assert.match(motionFaults({ ...base, pause: { w: 30, h: 30 } }).join(),
    /least 44/);
  assert.match(motionFaults({ ...base, heldFrames: 30 }).join(),
    /kept drawing/);
  assert.match(motionFaults({ ...base, resumed: false }).join(),
    /let the held frames go/);
  assert.match(motionFaults({ reduced: true, frames: 30,
    pause: false }).join(), /reduced motion/);
  assert.deepEqual(motionFaults({ reduced: true, frames: 0,
    pause: false }), []);
});

test('motion: a canvas gets a pause control that holds and releases '
  + 'its frames, and none under reduced motion', { skip, timeout: 120000 },
async () => {
  const d = tmp();
  const r = await assemble(SHELL('<div data-mf-block="particle-form" '
    + 'data-mf-props=\'{}\' style="min-height:300px"><p>Words, readable '
    + 'without script.</p></div>'), { dir: d, files: [] });
  fs.writeFileSync(path.join(d, 'index.html'), r.html);
  await hardenSite(d, { name: 'Test Co', typeface: FACES });
  const f = await siteQaFaults(path.join(d, 'index.html'),
    { widths: [1440] });
  assert.deepEqual(f.filter((x) => /motion/.test(x)), []);
});

// ---- item 8: contrast ----------------------------------------------------
const row = (fg, bg, o = {}) => ({ sel: 'p', what: '<p> "t"', size: 16,
  bold: false, meta: false, fg: [...fg, 1], bg: [...bg, 1], ...o });
test('contrast: body 4.5:1; small text 55% (dark) and 60% (light)', () => {
  const dark = [16, 16, 16], light = [255, 255, 255];
  const ok = row([240, 240, 240], dark);
  // 240 -> 120 is 50% of the text brightness: too dim for a dark site
  const dim = row([120, 120, 120], dark, { meta: true, size: 13 });
  const fine = row([140, 140, 140], dark, { meta: true, size: 13 });
  assert.deepEqual(contrastFaults({ items: [ok, fine] }), []);
  assert.match(contrastFaults({ items: [ok, dim] }).join(),
    /50% of the text colour's brightness \(least 55% on a dark/);
  const text = row([20, 20, 20], light);
  // a grey 60% as dark as the text on white
  assert.match(contrastFaults({ items: [text, row([190, 190, 190], light,
    { meta: true, size: 13 })] }).join(), /least 60% on a light/);
  assert.deepEqual(contrastFaults({ items: [text, row([100, 100, 100],
    light, { meta: true, size: 13 })] }), []);
  assert.match(contrastFaults({ items: [row([150, 150, 150], light)] })
    .join(), /contrast: .* 3\.\d:1.*least 4\.5:1/);
  assert.equal(contrastMends({ items: [ok, dim] }).length, 1);
});

test('contrast: a low-contrast small line is refused, then mended by '
  + 'the build', { skip, timeout: 120000 }, async () => {
  const dir = site(SHELL('<p>The main words of the page, in the main '
    + 'colour.</p><small class="meta" style="color:#4a4a4a">Opening hours '
    + '9 to 5, Sunday to Thursday.</small>'));
  const file = path.join(dir, 'index.html');
  const before = await siteQaFaults(file, { widths: [390] });
  assert.ok(before.some((x) => /contrast/.test(x)), before.join('\n'));
  await hardenSite(dir, { name: 'Test Co', typeface: FACES });
  assert.deepEqual(await siteQaFaults(file, { widths: [390] }), []);
});

// ---- item 9: no preloader -------------------------------------------------
test('no loader: the rule and the gate', { skip, timeout: 120000 },
async () => {
  assert.match(loaderFaults(['div.preloader'])[0], /no preloader/);
  assert.deepEqual(loaderFaults([]), []);
  const dir = site(SHELL('<div class="preloader" style="position:fixed;'
    + 'inset:0;z-index:9999;background:#000;color:#fff">Loading</div>'
    + '<p>Content under it.</p>'));
  const f = await siteQaFaults(path.join(dir, 'index.html'),
    { widths: [1440] });
  assert.ok(f.some((x) => /loading screen: div\.preloader/.test(x)), f);
});

// ---- item 10: fonts --------------------------------------------------------
test('fonts: Inter (and Plex Arabic for an Arabic page) as WOFF2, '
  + 'nothing else shipped, SF only through the system stack', async () => {
  const dir = site(SHELL('<p>Hello there.</p>', 'h1{font-family:"Roboto '
    + 'Slab",serif}'));
  await hardenSite(dir, { name: 'Test Co', typeface: FACES });
  const files = fs.readdirSync(path.join(dir, 'fonts'));
  // Latin only on an English site; one face preloaded, at weight 400
  assert.equal(files.filter((f) => /\.woff2$/.test(f)).length, 3);
  assert.ok(files.some((f) => /^OFL-Inter/.test(f)));
  assert.ok(!files.some((f) => /plex|OFL-IBM/i.test(f)));
  assert.ok(!files.some((f) => /sf|san-?francisco/i.test(f)));
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /SF Pro|Roboto Slab/);
  assert.match(html, /-apple-system,\s*system-ui/);
  assert.match(html, /@font-face\{font-family:Inter;/);
  assert.deepEqual(fontFaults(dir, ['index.html']), []);
  assert.equal((html.match(/rel="preload"/g) ?? []).length, 1);
  assert.match(html, /preload" href="\/fonts\/inter-latin-400\./);
  const ar = site(SHELL('<p>مرحبا بكم</p>').replace('lang="en"',
    'lang="ar"'));
  await hardenSite(ar, { name: 'Test Co', typeface: FACES });
  assert.equal(fs.readdirSync(path.join(ar, 'fonts')).filter((f) =>
    /\.woff2$/.test(f)).length, 6);
  assert.deepEqual(fontFaults(ar, ['index.html']), []);
});

test('fonts: the gate refuses an SF file, a third family, a fourth '
  + 'weight, a font from elsewhere', () => {
  const dir = site(SHELL('<p>x</p>'));
  fs.mkdirSync(path.join(dir, 'fonts'));
  fs.writeFileSync(path.join(dir, 'fonts', 'SF-Pro-Display.woff2'), 'x');
  fs.writeFileSync(path.join(dir, 'index.html'), SHELL('<p>x</p>',
    ['Inter', 'IBM Plex Sans Arabic', 'Other'].map((n, i) => `@font-face{`
      + `font-family:${n};font-weight:${400 + i * 100};src:url(/fonts/a.`
      + 'woff2)}').join('') + '@font-face{font-family:Inter;font-weight:'
      + '700;src:url(https://x.test/a.woff2)}p{font-family:"SF Arabic",'
      + 'Inter}'));
  const f = fontFaults(dir, ['index.html']).join('\n');
  for (const re of [/SF-Pro-Display.*not an allowed font file/,
    /family "other" is not Inter/, /4 weights|weights \(at most 3\)/,
    /loads https:\/\/x\.test/, /names "sf arabic"/]) assert.match(f, re);
});
