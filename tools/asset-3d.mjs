// 3D asset pipeline (LEDGER 4oa): procedural models and environments,
// glb with PBR maps, front/side/back views, 12 second turntable loop,
// budgets, catalogue. Usage:
//   node tools/asset-3d.mjs build|render|catalogue|check|all [id ...]
import { CLASSES } from './lib/frame-rate.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertPremake } from './lib/pre-make.mjs';
import {
  MARKETING_ITEMS,
  buildItem,
  pickItems,
  catalogueRow,
  writeItemDocs,
  sha256,
} from './lib/asset-3d/pipeline.mjs';
import {
  openViewer,
  shoot,
  encodeLoop,
  toWebp,
} from './lib/asset-3d/render.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MARKETING_ASSET_DIR = path.join(ROOT, 'lab', 'w-3d-assets');
const HELD = path.join(MARKETING_ASSET_DIR, 'held');
const LOOP = { seconds: 12, fps: CLASSES.animation.deliver, size: 480 };

const heldPath = (id, f) => path.join(HELD, id, f);

async function buildAll(items) {
  const rows = [];
  for (const item of items) {
    const built = await buildItem(item);
    if (built.problems.length) throw new Error(built.problems.join('\n'));
    for (const note of built.notes) console.warn(note);
    fs.mkdirSync(path.join(HELD, item.id), { recursive: true });
    fs.writeFileSync(heldPath(item.id, `${item.id}.glb`), built.glb);
    const row = catalogueRow(item, built);
    writeItemDocs(MARKETING_ASSET_DIR, item, row);
    rows.push(row);
    console.log(`built ${item.id}: ${row.triangles} tris, ${row.bytes} B`);
  }
  return rows;
}

async function renderItem(v, item) {
  const isEnv = item.family === 'environment';
  await v.page.evaluate(
    ([u, e, w]) => window.mfLoad(u, e, w),
    [`/held/${item.id}/${item.id}.glb`, isEnv, item.view ?? null],
  );
  for (const [name, az] of [
    ['front', 0],
    ['side', 90],
    ['back', 180],
  ]) {
    fs.writeFileSync(
      heldPath(item.id, `${name}.jpg`),
      await shoot(v.page, az, 768),
    );
  }
  const frames = LOOP.seconds * LOOP.fps;
  await encodeLoop(heldPath(item.id, 'loop.mp4'), LOOP.fps, frames, (az) =>
    shoot(v.page, az, LOOP.size),
  );
  fs.mkdirSync(path.join(MARKETING_ASSET_DIR, 'covers'), { recursive: true });
  await toWebp(
    heldPath(item.id, 'front.jpg'),
    path.join(MARKETING_ASSET_DIR, 'covers', `${item.id}.webp`),
  );
  console.log(`rendered ${item.id}`);
}

async function renderAll(items) {
  const v = await openViewer(ROOT, HELD);
  try {
    for (const item of items) await renderItem(v, item);
    if (v.errors.length) throw new Error(v.errors.join('\n'));
  } finally {
    await v.close();
  }
}

export function writeCatalogue(rows) {
  const sorted = [...rows].sort((a, b) => a.id.localeCompare(b.id));
  const sums = {};
  for (const r of sorted) {
    const loop = heldPath(r.id, 'loop.mp4');
    r.loop = fs.existsSync(loop) ? sha256(fs.readFileSync(loop)) : null;
    sums[r.id] = { glb: r.glb, loop: r.loop };
  }
  const put = (f, o) =>
    fs.writeFileSync(
      path.join(MARKETING_ASSET_DIR, f),
      JSON.stringify(o, null, 1) + '\n',
    );
  put('catalogue.json', {
    generated: new Date().toISOString().slice(0, 10),
    items: sorted,
  });
  put('sha256.json', sums);
}

async function main(argv) {
  const [cmd = 'all', ...ids] = argv;
  // the library mode no longer offers the procedural builders (4tn, 4tp)
  assertPremake({ kind: 'models-3d', madeBy: 'procedural-shapes' });
  const items = pickItems(ids);
  let rows = null;
  if (['build', 'all', 'catalogue'].includes(cmd)) rows = await buildAll(items);
  if (['render', 'all'].includes(cmd)) await renderAll(items);
  if (cmd === 'catalogue' || cmd === 'all') {
    if (ids.length) throw new Error('catalogue needs every item: give no ids');
    writeCatalogue(rows);
  }
  if (!rows && cmd !== 'render') throw new Error(`unknown command: ${cmd}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
export { MARKETING_ITEMS };
