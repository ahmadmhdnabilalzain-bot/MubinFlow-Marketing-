// Compress each baked GLB (meshopt + webp) and log sizes to sizes.json.
// node tools/compress.mjs [bottle lantern phone]
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('sharp');

const dir = 'public/models';
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : ['bottle', 'lantern', 'phone'];
const cli = 'node_modules/.bin/gltf-transform';
const size = (f) => fs.statSync(f).size;
const rows = [];

for (const n of names) {
  const raw = `${dir}/${n}.raw.glb`;
  const baked = `${dir}/${n}.baked.glb`;
  const row = { name: n, raw: size(raw), baked: size(baked) };
  for (const [tag, flags] of [['meshopt', ['--compress', 'meshopt']],
    ['draco', ['--compress', 'draco']]]) {
    const out = `${dir}/${n}.${tag}.glb`;
    execFileSync(cli, ['optimize', baked, out, ...flags,
      '--texture-compress', 'webp', '--texture-size', '1024'],
    { stdio: 'pipe' });
    row[tag] = size(out);
  }
  fs.copyFileSync(`${dir}/${n}.meshopt.glb`, `${dir}/${n}.glb`);
  for (const k of ['light']) {
    const src = `${dir}/${n}.${k}.png`;
    await sharp(src).webp({ quality: 82 }).toFile(`${dir}/${n}.${k}.webp`);
    row[k] = { png: size(src), webp: size(`${dir}/${n}.${k}.webp`) };
  }
  rows.push(row);
  console.log(JSON.stringify(row));
}
// merge: a run for one product keeps the other rows (and ktx2 sizes)
const file = 'public/sizes.json';
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : [];
const merged = [...old.filter((o) => !rows.some((r) => r.name === o.name)),
  ...rows].sort((a, b) => a.name.localeCompare(b.name));
fs.writeFileSync(file, JSON.stringify(merged, null, 1));
