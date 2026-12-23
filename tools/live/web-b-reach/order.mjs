// A scripted order for the three web-b blocks that need a build step
// (W-GAP-WEB-REACH, LEDGER 4vy): msdf-text, ar-viewer, audio-bed. No
// model call and no spend: the page is written here, the way the maker
// is told to write mounts, and the real assembler builds it. Fictional
// client: Marsa Roasters, Dubai.
// With a compression (meshopt or draco) the model goes in compressed,
// to prove the build unpacks it.
//   node --import tsx tools/live/web-b-reach/order.mjs <out-dir> [how]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assemble } from '../../lib/web-assemble.mjs';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', '..', '..');
const sharp = createRequire(path.join(root,
  'packages/asset-pipe/package.json'))('sharp');
const mount = (id, props, inner, style = '') => `<div data-mf-block="${id}" `
  + `data-mf-props='${JSON.stringify(props)}'${style ? ` style="${style}"`
    : ''}>${inner}</div>`;

export const EN = 'Marsa Roasters 2026';
export const AR = 'محمصة مرسى ٢٠٢٦';
const TEXT = 'min-height:150px;background:#161412;border-radius:12px';

export const BODY = [
  '<main>',
  '<h1>Marsa Roasters, Dubai</h1>',
  mount('msdf-text', { text: EN, size: 1, maxWidth: 14, align: 'center',
    colour: '#f4ead8' }, `<p>${EN}</p>`, TEXT),
  mount('msdf-text', { text: AR, size: 1, maxWidth: 14, align: 'center',
    colour: '#f4ead8' }, `<p lang="ar" dir="rtl">${AR}</p>`, TEXT),
  '<section><h2>Thursday roast</h2><p>Ethiopia Guji, medium, ships '
    + 'Saturday.</p></section>',
  mount('ar-viewer', { src: 'bottle.glb', poster: 'poster.png',
    alt: 'A copper coffee bottle', lang: 'en' },
  '<img src="poster.png" width="640" height="640" '
    + 'alt="A copper coffee bottle" style="max-width:100%;height:auto">'
    + '<p>The Marsa bottle, 500 ml</p>', 'min-height:360px'),
  mount('audio-bed', { lang: 'en', bed: 'pad', volume: 0.6,
    cues: [
      { id: 'press', voice: 'tick', on: 'click', selector: '#roast' },
      { id: 'warm', voice: 'chime', on: 'hover', selector: '.card' },
      { id: 'arrive', voice: 'rise', on: 'enter', chapter: 'middle' }],
    chapters: [{ id: 'middle', from: 0.3, to: 0.7 }] },
  '<div class="card"><h3>Order a bag</h3><button id="roast">Roast mine'
    + '</button></div>', 'min-height:200px'),
  '<section style="min-height:900px"><h2>Every Thursday</h2></section>',
  '</main>'].join('\n');

const page = () => `<!doctype html>\n<html lang="en" dir="ltr"><head>`
  + `<meta charset="utf-8"><title>Marsa Roasters</title>`
  + `<meta name="viewport" content="width=device-width, initial-scale=1">`
  + `<style>body{margin:0;font:16px system-ui;background:#fbf7f0;`
  + `color:#1d1a17}main{max-width:720px;margin:0 auto;padding:24px}`
  + `.card{padding:16px;border:1px solid #cdbfa8}</style></head>`
  + `<body>${BODY}</body></html>`;

export async function buildOrder(dir, compression) {
  fs.mkdirSync(dir, { recursive: true });
  const ap = await import(path.join(root,
    'packages/asset-pipe/src/index.ts'));
  const plain = await ap.exportGlb(ap.makeBottle());
  fs.writeFileSync(path.join(dir, 'bottle.glb'), compression
    ? (await ap.optimise(plain, { compression, textures: 'none' })).glb
    : plain);
  await sharp({ create: { width: 640, height: 640, channels: 3,
    background: '#b8743c' } }).png().toFile(path.join(dir, 'poster.png'));
  const files = ['bottle.glb', 'poster.png'];
  const r = await assemble(page(), { dir, files });
  if (!r.ok) throw new Error(`the order was refused: ${r.faults.join(' | ')}`);
  fs.writeFileSync(path.join(dir, 'index.html'), r.html);
  return { dir, runtime: r.runtime, blocks: r.blocks };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const out = path.resolve(process.argv[2] ?? 'lab/reach/web-b-reach/build');
  const b = await buildOrder(out, process.argv[3]);
  console.log(JSON.stringify({ build: out, blocks: b.blocks,
    runtimeGzip: b.runtime.gzip, hash: b.runtime.hash,
    files: fs.readdirSync(out) }));
}
