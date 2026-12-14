// Build every image set: AVIF, WebP and JPEG at fixed widths.
//   node tools/make-media.mjs   (reads .scratch/hero-*.png from poster.mjs)
import fs from 'node:fs';
import sharp from 'sharp';
import { ART } from './art.mjs';

const OUT = 'public/media';
const Q = { avif: { quality: 48, effort: 5 }, webp: { quality: 72 },
  jpg: { quality: 76, mozjpeg: true } };
fs.mkdirSync(OUT, { recursive: true });

async function set(name, input, widths, density = 1) {
  const src = sharp(input, { density: 72 * density });
  const meta = await sharp(input).metadata();
  for (const w of widths) {
    const h = Math.round((meta.height / meta.width) * w);
    const base = src.clone().resize(w, h);
    await base.clone().avif(Q.avif).toFile(`${OUT}/${name}-${w}.avif`);
    await base.clone().webp(Q.webp).toFile(`${OUT}/${name}-${w}.webp`);
    await base.clone().jpeg(Q.jpg).toFile(`${OUT}/${name}-${w}.jpg`);
  }
}

for (const [name, svg] of Object.entries(ART)) {
  await set(name, Buffer.from(svg), [480, 800, 1200]);
}
await set('hero', '.scratch/hero-wide.png', [800, 1200]);
await set('hero-sq', '.scratch/hero-square.png', [480, 750]);

const rows = fs.readdirSync(OUT).sort().map((f) =>
  `${f}\t${fs.statSync(`${OUT}/${f}`).size}`);
fs.writeFileSync('reports/media-files.tsv', rows.join('\n') + '\n');
console.log(rows.join('\n'));
