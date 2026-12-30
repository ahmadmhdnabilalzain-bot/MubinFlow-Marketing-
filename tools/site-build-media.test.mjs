// The whole-site composer places the order's made media (desk and phone
// film, scroll frame set, live 3D model) on the home page and the pages
// the design names, under the page's own words; a made medium on no
// page, and a medium the order did not make, fail by name.
import './lib/own-site-live.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { buildSite } from './lib/site-build/maker.mjs';
import { siteFiles } from './lib/site-build/step.mjs';
import { mediaFaults, siteMedia } from './lib/site-build/media.mjs';
import { writePlan } from './lib/rich-media-record.mjs';
import { setup } from './lib/site-build-setup.mjs';
import { orderWithMedia } from './lib/site-build-media-testkit.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'media-'));

async function built(kinds) {
  const dir = tmp();
  const d = setup(dir);
  const order = await orderWithMedia(dir, d.order, kinds, sharp);
  const r = await buildSite({ ...d, order, media: siteMedia(order) });
  assert.deepEqual(r.faults ?? [], []);
  const html = (f) => fs.readFileSync(path.join(d.out, f), 'utf8');
  return { d, order, html };
}

test('films: desk and phone, still poster, nothing preloaded, page words '
  + 'over them, on the home page and the named page only', async () => {
  const { d, order, html } = await built(['film']);
  const home = html('en/index.html');
  assert.match(home, /data-mf-block="site-film"/);
  assert.match(home, /preload="none"[^>]*controls/);
  assert.match(home, /poster="\/assets\/site-still\.webp"/);
  assert.match(home,
    /max-width: 767px\)" data-src="\/assets\/site-phone\.mp4"/);
  assert.match(home, /data-src="\/assets\/site-desktop\.mp4"/);
  assert.match(home, /class="mf-words">\n?<section/);
  assert.match(html('ar/index.html'), /site-film/);
  assert.match(html('en/marketing.html'), /site-film/);
  assert.doesNotMatch(html('en/about.html'), /site-film|<video/);
  assert.deepEqual(writePlan(order, d.out), []);
  assert.deepEqual(mediaFaults(d.out, siteMedia(order), order), []);
});

test('frames: one scroll-film over the copied folder, the record taken '
  + 'as made 3D', async () => {
  const { d, order, html } = await built(['made-3d']);
  const home = html('en/index.html');
  assert.match(home, /data-mf-block="scroll-film"/);
  assert.match(home,
    /<img loading="lazy" src="[^"]+still\.webp"\s+width="\d+"\s+height="\d+"/);
  assert.match(home, /src="\/assets\/product-turning-still\.webp"/);
  assert.ok(fs.existsSync(path.join(d.out, 'assets/seq/set.json')));
  assert.deepEqual(writePlan(order, d.out), []);
});

test('live 3D: the order\'s model in the ktx2 block, loaded near', async () => {
  const { html } = await built(['live-3d']);
  assert.match(html('en/index.html'),
    /class="mf-media[\s\S]*?<img\s+loading="lazy"[^>]*?width="\d+"\s+height=/);
  assert.match(html('en/index.html'),
    /data-mf-block="ktx2-model" data-mf-near[^>]*product\.glb/);
});

test('a medium on no page and a foreign one fail by name', async () => {
  const { d, order } = await built(['film']);
  const media = siteMedia(order);
  for (const f of ['en/index.html', 'ar/index.html', 'en/marketing.html',
    'ar/marketing.html']) {
    fs.writeFileSync(path.join(d.out, f), '<html><p>nothing</p></html>');
  }
  assert.match(mediaFaults(d.out, media, order).join('; '),
    /site-desktop\.mp4 .*on no page/);
  fs.writeFileSync(path.join(d.out, 'en/about.html'),
    '<video src="/assets/borrowed.mp4"></video>');
  assert.match(mediaFaults(d.out, media, order).join('; '),
    /borrowed\.mp4.*did not make/);
});

test('the step no longer hands motion files to the renamer', () => {
  const dir = tmp();
  const film = path.join(dir, 'f.mp4');
  fs.writeFileSync(film, 'x');
  const order = { records: [{ kind: 'make', artifact: 'website-motion',
    files: [film] }] };
  assert.ok(!siteFiles(order, {}, {}).includes(film));
});
