// Draws the sample documents through the real renderer, English and
// Arabic. Usage: node --import tsx render-samples.mjs [out] [face]
import fs from 'node:fs';
import path from 'node:path';
import { CAROUSEL, COPY, SLIDES, STATIC } from './sample-docs.mjs';
import { ownScreens, ownBrand } from
  '../../tools/lib/social-own-brand.mjs';
const t = await import(
  '../../packages/social-templates/src/index.ts');

const here = import.meta.dirname;
const out = path.resolve(process.argv[2] ?? path.join(here, 'samples'));
const face = process.argv[3];
const photo = path.join(here, '../cap-map/social-static/cm-ss-trend/'
  + 'pictures/glass.png');
fs.mkdirSync(out, { recursive: true });
const browser = await t.marketingLaunch();
let bad = 0;
for (const [set, docs] of [['static', STATIC], ['carousel', CAROUSEL]]) {
  for (const [name, doc] of Object.entries(docs)) {
    const want = { frames: doc.frames.length, height: 1350,
      screens: ownScreens(), photo: true };
    const why = t.marketingCheckDoc(doc, want);
    if (why.length) { console.log(name, why); bad++; continue; }
    for (const lang of ['en', 'ar']) {
      for (const [i, frame] of doc.frames.entries()) {
        const copy = i === 0 ? COPY[lang] : SLIDES[i - 1][lang];
        const file = `${set}-${name}-${lang}-${i + 1}.png`;
        const r = await t.marketingRenderFrame({ frame, lang, copy,
          brand: ownBrand(), height: 1350, face, photo, index: i + 1,
          screens: ownScreens() }, path.join(out, file), browser);
        if (r.faults.length) { console.log(file, r.faults); bad++; }
      }
    }
  }
}
await browser.close();
console.log(bad ? `${bad} with faults` : 'all drawn with no fault');
