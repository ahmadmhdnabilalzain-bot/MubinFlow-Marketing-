#!/usr/bin/env node
// Writes the web block catalogue (R1): org/web-blocks.json and the
// generated skill skills/web-blocks, from the WEB_BLOCKS that each
// package lists. `--check` writes nothing and exits 1 when a file on
// disk differs, is missing or is stray.
// Run with the tsx loader: node --import tsx tools/gen-web-blocks.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildJson, buildPages, entry } from './lib/web-blocks-gen.mjs';
import { UNPLACEABLE } from './lib/web-runtime/registry.mjs';
import { scanText } from './check-ui-bans.mjs';
import { segmentText } from './lib/web-pool-summary.mjs';
import { blockLine, placeable } from './lib/web-assemble.mjs';
import { measureBlockList } from './lib/web-measure.mjs';
import { enumsText } from './lib/web-enums.mjs';
import { DRAWN_BLOCKS, WHY } from './lib/drawn-objects.mjs';

const DIR = 'skills/web-blocks';
const JSON_FILE = 'org/web-blocks.json';
const check = process.argv.includes('--check');

// Packages that list blocks. site-runtime lists its web-b and fx folders.
export async function collect() {
  const blocks = [];
  const mod = await import('../packages/site-runtime/src/web-b/catalogue.ts');
  blocks.push(...mod.WEB_B_BLOCKS);
  const fx = await import('../packages/site-runtime/src/fx/catalogue.ts');
  blocks.push(...fx.FX_BLOCKS);
  const sc = await import('../packages/site-runtime/src/scroll/catalogue.ts');
  blocks.push(...sc.SCROLL_BLOCKS);
  const sec = await import('./lib/web-sections.mjs');
  blocks.push(...sec.SECTION_BLOCKS);
  for (const p of fs.readdirSync('packages').sort()) {
    if (p === 'site-runtime') continue;
    if (!fs.existsSync(`packages/${p}/src/web-blocks.ts`)) continue;
    const m = await import(`../packages/${p}/src/index.ts`);
    // a package whose exports all carry a prefix lists MARKETING_WEB_BLOCKS
    blocks.push(...(m.WEB_BLOCKS ?? m.MARKETING_WEB_BLOCKS));
  }
  return blocks;
}

// The pool runs this as `node tools/gen-web-blocks.mjs`; the package
// lists are TypeScript, so it starts itself again under tsx.
const bare = !process.execArgv.some((a) => a.includes('tsx'))
  && !(process.env.NODE_OPTIONS ?? '').includes('tsx');
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href && bare) {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    fileURLToPath(import.meta.url), ...process.argv.slice(2)],
  { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}

/** Why the bans (docs/standards/ui-bans-*.md) keep a block off client
 * pages, from the same scan the assembler's list uses; or null. */
export function banOf(d) {
  if (DRAWN_BLOCKS[d.id]) return `${DRAWN_BLOCKS[d.id]}; ${WHY}`;
  if (UNPLACEABLE[d.id]) return UNPLACEABLE[d.id];
  const hit = scanText('index.html', `<div data-mf-block="${d.id}" `
    + `data-x='${JSON.stringify(entry(d).props)}'>`)[0];
  return hit ? `${hit.why} (${hit.rule}, docs/standards/ui-bans-2.md)` : null;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const blocks = await collect();
  const files = { [JSON_FILE]: buildJson(blocks) };
  for (const [name, text] of Object.entries(buildPages(blocks, banOf,
    (d) => Object.hasOwn(DRAWN_BLOCKS, d.id)))) {
    files[path.join(DIR, name)] = text;
  }
  // the website pool's block segment, from the catalogue just built
  const cat = new Map(JSON.parse(files[JSON_FILE]).blocks.map((b) =>
    [b.id, b]));
  files[path.join(DIR, 'placeable.md')] = segmentText(cat);
  measureBlockList(files[path.join(DIR, 'placeable.md')],
    placeable(cat).map((d) => [d.id, blockLine(d)]));
  // the long enums of the placeable blocks, one section a block
  files[path.join(DIR, 'enums.md')] = enumsText(placeable(cat));
  const stale = [];
  for (const [file, text] of Object.entries(files)) {
    const have = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (have === text) continue;
    stale.push(file);
    if (!check) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    }
  }
  const have = fs.existsSync(DIR) ? fs.readdirSync(DIR) : [];
  for (const f of have) {
    const file = path.join(DIR, f);
    if (files[file]) continue;
    stale.push(file);
    if (!check) fs.rmSync(file, { recursive: true });
  }
  if (check && stale.length) {
    console.error(`web block catalogue is stale: ${stale.join(', ')}\n`
      + 'run: npm run gen');
    process.exit(1);
  }
  console.log(stale.length ? `wrote ${stale.length} file(s)` : 'up to date');
}
