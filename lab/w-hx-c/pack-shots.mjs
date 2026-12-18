#!/usr/bin/env node
// Shrinks each finished capture folder: drops sections/ and assets/ and
// turns the PNG pictures into WebP. Safe to run again while captures go.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(`${process.cwd()}/packages/asset-pipe/`);
const sharp = require('sharp');
sharp.concurrency(1);
const root = 'lab/w-hx-c/shots';
// Every folder that holds a capture, finished or refused part way.
const done = new Set();
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === 'sections' || e.name === 'assets') {
      continue;
    }
    const p = path.join(d, e.name);
    if (fs.readdirSync(p).some((f) => f === 'sections' || f.endsWith('.png'))) {
      done.add(p);
    }
    walk(p);
  }
}(root));
let n = 0;
for (const dir of done) {
  if (!fs.existsSync(dir)) continue;
  for (const x of fs.readdirSync(dir).filter((f) => /^page@.*\.webm$/.test(f))) {
    fs.rmSync(path.join(dir, x));
  }
  for (const d of ['sections', 'assets']) {
    fs.rmSync(path.join(dir, d), { recursive: true, force: true });
  }
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.png'))) {
    const src = path.join(dir, f);
    const dst = src.replace(/\.png$/, '.webp');
    const tall = /full/.test(f);
    try {
      await sharp(src, { limitInputPixels: false })
        .resize({ width: tall ? 1200 : 1440, withoutEnlargement: true })
        .webp({ quality: 78 }).toFile(dst);
      fs.rmSync(src);
      n += 1;
    } catch (e) {
      console.error(`${src}: ${e.message}`);
    }
  }
}
console.log(`converted ${n}, folders ${done.size}, root ${root}`);
