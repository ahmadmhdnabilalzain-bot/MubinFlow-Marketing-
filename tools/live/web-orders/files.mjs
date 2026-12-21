// The order's own files of a stand-in order: drawn pictures (headless
// Chromium) and models made from code (tools/live/web-blocks/fixtures).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { buildFixtures } from '../web-blocks/fixtures.mjs';

const sharp = createRequire(new URL(
  '../../../packages/asset-pipe/package.json', import.meta.url))('sharp');

const HUES = ['#c9803a', '#3e9c8f', '#b5472e', '#6b5b95', '#d9a441'];

/** n drawn 1200x630 cards, named for what they show. */
export async function pictures(dir, slug, n) {
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../../../packages/site-look/src/chromium.ts');
  const b = await chromium.launch({ executablePath: await findChromium() });
  const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const c = HUES[i % HUES.length];
    await page.setContent(`<body style="margin:0;background:#1f1a17;display:`
      + `grid;place-items:center;height:630px"><div style="width:${380 + i
      * 20}px;height:${380 + i * 20}px;border-radius:50%;background:radial-`
      + `gradient(circle at 35% 30%,#fff3,${c} 55%,#2a1a12)"></div></body>`);
    const f = path.join(dir, `${slug}-studio-card-${i + 1}.png`);
    await page.screenshot({ path: f });
    out.push(f);
  }
  await b.close();
  return out;
}

/** The named models and the loop, copied from the made fixtures. */
export async function media(dir, models = [], loop = false) {
  const out = [];
  // a Meshopt-compressed model, made by the asset pipe (needs wasm)
  if (models.includes('meshopt')) {
    const pipe = await import('../../../packages/asset-pipe/src/index.ts');
    const block = pipe.SAMPLES.find((x) => x.name === 'architectural-block');
    const tmp = fs.mkdtempSync(path.join(dir, 'pipe-'));
    await pipe.buildSample({ ...block, name: 'tin' }, { outDir: tmp,
      textures: 'webp' });
    fs.copyFileSync(path.join(tmp, 'tin.glb'), path.join(dir,
      'tin-meshopt-model.glb'));
    fs.rmSync(tmp, { recursive: true, force: true });
    out.push(path.join(dir, 'tin-meshopt-model.glb'));
  }
  const fx = await buildFixtures();
  const put = (from, to) => {
    fs.copyFileSync(path.join(fx.dir, from), path.join(dir, to));
    out.push(path.join(dir, to));
  };
  for (const m of models.filter((x) => x !== 'meshopt')) {
    put(`${m}.glb`, `${m}-model.glb`);
  }
  if (loop) {
    put('loop.webm', 'saffron-loop.webm');
    // the stand-in client's poster is a picture file, not hand-coded
    // SVG art (4sf): the made poster is kept as a PNG
    const to = path.join(dir, 'saffron-poster.png');
    await sharp(path.join(fx.dir, 'poster.svg')).resize(1280, 720)
      .png().toFile(to);
    out.push(to);
  }
  return out;
}
