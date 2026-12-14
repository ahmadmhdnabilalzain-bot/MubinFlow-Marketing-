import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

// Load a region as raw RGB.
export async function loadRaw(file, crop, w, h) {
  let img = sharp(file);
  if (crop) img = img.extract(crop);
  const { data, info } = await img.resize(w, h, { fit: 'cover' })
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { px: Float32Array.from(data), w: info.width, h: info.height };
}

export const toSharp = ({ px, w, h }) =>
  sharp(Buffer.from(Uint8ClampedArray.from(px)),
    { raw: { width: w, height: h, channels: 3 } });

// Write responsive AVIF + WebP + a JPEG fallback; return a manifest row.
export async function emit(img, outDir, name, widths = [480, 960, 1600],
  alpha = false) {
  fs.mkdirSync(outDir, { recursive: true });
  let buf = await img.png().toBuffer();
  if (alpha) buf = await blackenClear(buf);
  const meta = await sharp(buf).metadata();
  const files = [];
  for (const w of widths.filter((x) => x <= meta.width)) {
    const base = sharp(buf).resize({ width: w });
    for (const [ext, fn] of [['avif', (s) => s.avif({ quality: 52,
      effort: 4 })], ['webp', (s) => s.webp({ quality: 78 })]]) {
      const f = path.join(outDir, `${name}-${w}.${ext}`);
      await fn(base.clone()).toFile(f);
      files.push({ f, bytes: fs.statSync(f).size });
    }
  }
  const jf = path.join(outDir, `${name}.${alpha ? 'png' : 'jpg'}`);
  const fb = sharp(buf).resize({ width: Math.min(1600, meta.width) });
  await (alpha ? fb.png({ palette: true, quality: 80 })
    : fb.jpeg({ quality: 80, mozjpeg: true })).toFile(jf);
  files.push({ f: jf, bytes: fs.statSync(jf).size });
  return { name, w: meta.width, h: meta.height, files };
}

// Lossy encoders bleed the colour of fully clear pixels into soft edges.
// Zero it so the halo around a cut-out stays neutral black.
async function blackenClear(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) data[i] = data[i + 1] = data[i + 2] = 0;
  }
  return sharp(data, { raw: info }).png().toBuffer();
}
