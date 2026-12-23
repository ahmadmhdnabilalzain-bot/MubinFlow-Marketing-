// A whole bilingual site built while the client's domain was "not yet"
// (LEDGER 4tc, 4lc): it is handed over once the domain is named, with
// every page linked to its other language.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { handoverSite } from './lib/site-handover.mjs';
import { bundleQaFaults } from './lib/site-bundle-qa.mjs';
import { ORIGIN_GATES } from './lib/seo-geo-gates.mjs';
import { named } from './lib/site-build/step.mjs';
import { madeOf } from '../packages/host-prod/src/site-assets.ts';
import { labOf } from './lib/build-lab.mjs';

const page = (lang, title, body) => `<!doctype html>\n<html lang="${lang}"${
  lang === 'ar' ? ' dir="rtl"' : ''}>\n<head>\n<meta charset="utf-8">\n`
  + `<title>${title}</title>\n<meta name="description" content="${title}">\n`
  + `</head>\n<body><h1>${title}</h1><p>${body} <bdi>Demo</bdi></p>\n`
  + `<img src="/assets/demo-oven-picture.png" alt="Demo"></body>\n</html>\n`;
const DOOR = '<!doctype html>\n<html lang="en">\n<head>\n<meta '
  + 'charset="utf-8">\n<meta http-equiv="refresh" content="0; url=/en/">\n'
  + '<title>Demo</title>\n</head>\n<body><a href="/en/">Demo</a></body>\n'
  + '</html>\n';
const SITE = [['index.html', DOOR],
  ['en/index.html', page('en', 'Demo cakes', 'Cakes in the UAE.')],
  ['ar/index.html', page('ar', 'كعك العرض', 'كعك في الإمارات.')],
  ['en/about.html', page('en', 'About the ovens', 'We bake in the UAE.')],
  ['ar/about.html', page('ar', 'عن الأفران', 'نخبز في الإمارات.')]];
const files = () => [...SITE, ['assets/demo-oven-picture.png', 'x']]
  .map(([p, t]) => ({ path: p,
    bytes: new Uint8Array(Buffer.from(t)) }));

test('a whole site with no domain yet is handed over once it is named',
  () => {
    const r = handoverSite({ files: files(), domain: 'demo.ae',
      now: '2026-12-22' });
    assert.deepEqual(r.problems, []);
    const at = (p) => Buffer.from(r.files.find((f) => f.path === p).bytes)
      .toString();
    assert.match(at('index.html'), /canonical" href="https:\/\/demo.ae\/en\//);
    assert.match(at('ar/about.html'),
      /hreflang="en" href="https:\/\/demo.ae\/en\/about.html"/);
    assert.match(at('en/about.html'), /BreadcrumbList/);
    assert.ok(ORIGIN_GATES.includes('breadcrumbs'));
  });

test('the root page that only sends on is not judged as a page', async () => {
  const seen = [];
  await bundleQaFaults(files(), { qa: async (f, o) => {
    seen.push(path.relative(o.root, f));
    return [];
  } });
  assert.deepEqual(seen.sort(), ['ar/about.html', 'ar/index.html',
    'en/about.html', 'en/index.html']);
});

test('a client\'s logo.svg is named for the business (SEO gate 76)', () => {
  assert.equal(named('logo.svg', 'Demo Bakery'), 'demo-bakery-logo.svg');
  assert.equal(named('logo.svg', 'مخبز'), 'business-logo.svg');
  assert.equal(named('shop-window.png', 'Demo Bakery'), 'shop-window.png');
});

test('a picture the order made carries its model and route', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'made-'));
  fs.mkdirSync(path.join(dir, 'pictures'));
  fs.writeFileSync(path.join(dir, 'pictures', 'v.png'), 'picture');
  fs.writeFileSync(path.join(dir, 'order.json'), JSON.stringify({ records: [
    { files: ['elsewhere/v.png'], loop: { job: 'J:website-visuals',
      render: { model: 'm', route: 'r' } } }] }));
  assert.deepEqual([...madeOf(dir).values()],
    [{ model: 'm', route: 'r', loop: 'J:website-visuals' }]);
});

test('the lab reads the home page a whole site sends to', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-'));
  fs.mkdirSync(path.join(dir, 'en'));
  fs.writeFileSync(path.join(dir, 'index.html'), DOOR);
  fs.writeFileSync(path.join(dir, 'en', 'index.html'), SITE[1][1]);
  assert.ok((await labOf(dir, '/en/')).lcpMs > 0);
});

test('the lab weighs the page as opened, with its own files', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>t'
    + '</title><link rel="stylesheet" href="/assets/a.css"><h1>Demo</h1>');
  const css = `/*${'a'.repeat(50 * 1024)}*/`;
  fs.writeFileSync(path.join(dir, 'assets', 'a.css'), css);
  fs.writeFileSync(path.join(dir, 'assets', 'never-asked.png'),
    Buffer.alloc(900 * 1024));
  const { weightKb } = await labOf(dir, '/');
  assert.ok(weightKb >= 50 && weightKb < 60, `${weightKb} KB`);
});

test('audit-finish-door: a page that only reloads itself is still read',
  async () => {
    const seen = [];
    const later = '<meta http-equiv="refresh" content="300">';
    await bundleQaFaults([{ path: 'index.html', bytes: new Uint8Array(Buffer
      .from(page('en', 'Demo', 'Words.').replace('</head>',
        `${later}</head>`))) }], { qa: async (f) => {
      seen.push(path.basename(f));
      return [];
    } });
    assert.deepEqual(seen, ['index.html']);
  });
