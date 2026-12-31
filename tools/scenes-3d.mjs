// The real-time scene library (LEDGER 4oa, unit env-3d): twenty three.js
// scenes with their source (tools/lib/scenes). This tool takes a cover
// of each, writes lab/w-gap-props/scenes/catalogue.json and an index.
//   node tools/scenes-3d.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENE_IDS } from './lib/scenes/presets.mjs';
import { shootScenes } from './lib/scenes/shoot.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const MARKETING_SCENE_DIR = path.join(ROOT, 'lab', 'w-gap-props',
  'scenes');
export const SOURCE = ['tools/lib/scenes/engine.mjs',
  'tools/lib/scenes/layers.mjs', 'tools/lib/scenes/heroes.mjs',
  'tools/lib/scenes/presets.mjs', 'tools/lib/scenes/player.html'];

const title = (id) => id.replace(/-/g, ' ').replace(/^./, (c) =>
  c.toUpperCase());

export function sceneRow(id) {
  return { id, name: title(id), cover: `${id}.jpg`, source: SOURCE,
    demo: `tools/lib/scenes/player.html?scene=${id}`,
    licence: 'CC0 1.0 style, ours' };
}

async function main() {
  fs.mkdirSync(MARKETING_SCENE_DIR, { recursive: true });
  const tmp = path.join(MARKETING_SCENE_DIR, '.tmp');
  const done = await shootScenes(ROOT, SCENE_IDS, [2.4], tmp);
  for (const id of SCENE_IDS) {
    fs.renameSync(done[id][0], path.join(MARKETING_SCENE_DIR, `${id}.jpg`));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const items = SCENE_IDS.map(sceneRow);
  fs.writeFileSync(path.join(MARKETING_SCENE_DIR, 'catalogue.json'),
    `${JSON.stringify({ items }, null, 1)}\n`);
  const cards = items.map((i) => `<a class="c" href="../../../${i.demo}">`
    + `<img alt="${i.name}" src="${i.cover}"><b>${i.name}</b></a>`).join('');
  fs.writeFileSync(path.join(MARKETING_SCENE_DIR, 'index.html'),
    `<!doctype html><html lang="en-GB"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Scene library</title>
<style>:root{--ink:#14181f;--paper:#f6f6f3}
@media (prefers-color-scheme:dark){:root{--ink:#eef0f3;--paper:#14181f}}
body{margin:0;background:var(--paper);color:var(--ink);
font:16px/1.5 system-ui,sans-serif}main{max-width:1200px;margin:0 auto;
padding:24px 16px}.g{display:grid;gap:12px;
grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.c{color:inherit;text-decoration:none}.c img{width:100%;display:block;
border-radius:12px}</style>
<main><h1>Scene library</h1><p>${items.length} real-time three.js scenes
with their source. Serve the repository root to see them move.</p>
<div class="g">${cards}</div></main></html>
`);
  console.log(`scenes: ${items.length} covers`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
