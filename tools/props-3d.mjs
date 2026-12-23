// The prop library tool (LEDGER 4oa): builds every prop of
// tools/lib/asset-3d/props to glb, renders views and contact sheets.
//   node tools/props-3d.mjs build [id ...]
//   node tools/props-3d.mjs sheet <name> [id ...]   (contact sheet)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  familyOf,
  MARKETING_PROP_SPECS,
  pickProps,
} from './lib/asset-3d/props/index.mjs';
import { buildItem } from './lib/asset-3d/pipeline.mjs';
import { propRow, writeProp } from './lib/asset-3d/props/docs.mjs';
import { libraryPage } from './lib/asset-3d/props/library-page.mjs';
import { openViewer, shoot, toWebp, encodeLoop } from
  './lib/asset-3d/render.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
export const MARKETING_PROPS_DIR = path.join(ROOT, 'lab', 'w-gap-props');
const HELD = path.join(MARKETING_PROPS_DIR, 'held');
const held = (id, f) => path.join(HELD, id, f);

export async function buildProps(items) {
  const out = [];
  for (const item of items) {
    const b = await buildItem(item);
    fs.mkdirSync(path.join(HELD, item.id), { recursive: true });
    fs.writeFileSync(held(item.id, `${item.id}.glb`), b.glb);
    out.push({ item, ...b });
    const note = b.problems.length ? ` PROBLEMS ${b.problems}` : '';
    console.log(`built ${item.id}: ${b.stats.triangles} tris, `
      + `${b.glb.length} B${note}`);
  }
  return out;
}

/** The ffmpeg call that lays `files` out in a grid; one picture alone
 * is copied, since the grid filter needs two. */
export function sheetArgs(files, cols, px, out) {
  const list = files.flatMap((f) => ['-i', f]);
  const layout = files.map((_, k) =>
    `${(k % cols) * px}_${Math.floor(k / cols) * px}`).join('|');
  const grid = files.length < 2 ? [] : ['-filter_complex',
    `xstack=inputs=${files.length}:layout=${layout}`];
  return ['-y', '-v', 'error', ...list, ...grid, '-frames:v', '1', out];
}

/** How many props a sheet holds, as typed: a whole number above zero. */
export function sheetSize(word) {
  const n = Number(word);
  if (!(Number.isInteger(n) && n > 0)) {
    throw new Error('sheets needs how many props a sheet holds');
  }
  return n;
}

async function sheet(name, items, az = 35, cols = 5, px = 360) {
  const v = await openViewer(ROOT, HELD);
  const dir = path.join(HELD, '_sheets', name);
  fs.mkdirSync(dir, { recursive: true });
  try {
    for (const it of items) {
      await v.page.evaluate(([u]) => window.mfLoad(u, false, null),
        [`/held/${it.id}/${it.id}.glb`]);
      fs.writeFileSync(path.join(dir, `${it.id}.jpg`),
        await shoot(v.page, az, px));
    }
    if (v.errors.length) throw new Error(v.errors.join('\n'));
  } finally { await v.close(); }
  cols = Math.min(cols, items.length);
  const rows = Math.ceil(items.length / cols);
  const r = spawnSync('ffmpeg', sheetArgs(items.map((i) =>
    path.join(dir, `${i.id}.jpg`)), cols, px, path.join(dir, '_sheet.jpg')));
  if (r.status !== 0) throw new Error(String(r.stderr));
  console.log(`sheet ${path.join(dir, '_sheet.jpg')} (${rows} rows)`);
}

const specOf = (id) => MARKETING_PROP_SPECS.find((s) => s.id === id);

/** Front, side and back stills and a cover of each prop. */
async function renderStills(items, loops = false) {
  const v = await openViewer(ROOT, HELD);
  fs.mkdirSync(path.join(MARKETING_PROPS_DIR, 'covers'), { recursive: true });
  try {
    for (const it of items) {
      await v.page.evaluate(([u]) => window.mfLoad(u, false, null),
        [`/held/${it.id}/${it.id}.glb`]);
      for (const [n, az] of [['front', 0], ['side', 90], ['back', 180]]) {
        fs.writeFileSync(held(it.id, `${n}.jpg`), await shoot(v.page, az, 768));
      }
      await toWebp(held(it.id, 'front.jpg'),
        path.join(MARKETING_PROPS_DIR, 'covers', `prop-${it.id}.webp`));
      if (loops) {
        await encodeLoop(held(it.id, 'loop.mp4'), 12, 48, (az) =>
          shoot(v.page, az, 480));
      }
    }
    if (v.errors.length) throw new Error(v.errors.join('\n'));
  } finally { await v.close(); }
}

/** The picture the judge sees: a three-quarter view, 768 px. */
async function judgeShots(items) {
  const v = await openViewer(ROOT, HELD);
  await v.page.evaluate(() => { window.mfLook = 'light'; });
  try {
    for (const it of items) {
      await v.page.evaluate(([u]) => window.mfLoad(u, false, null),
        [`/held/${it.id}/${it.id}.glb`]);
      fs.writeFileSync(held(it.id, 'judge.jpg'),
        await shoot(v.page, 35, 768));
    }
  } finally { await v.close(); }
}

/** catalogue.json, sha256.json and the documents of every item. */
export async function writeCatalogue(items) {
  const rows = [];
  for (const b of await buildProps(items)) {
    const spec = specOf(b.item.id);
    const [family] = familyOf(spec);
    const row = propRow(b.item, b, spec, family, HELD);
    writeProp(MARKETING_PROPS_DIR, spec, family, row);
    rows.push(row);
  }
  rows.sort((a, b) => a.id.localeCompare(b.id));
  const sums = Object.fromEntries(rows.map((r) =>
    [r.id, { glb: r.glb, fbx: r.fbx, blend: r.blend }]));
  const put = (f, o) => fs.writeFileSync(path.join(MARKETING_PROPS_DIR, f),
    `${JSON.stringify(o, null, 1)}\n`);
  put('catalogue.json', { generated: new Date().toISOString().slice(0, 10),
    items: rows });
  put('sha256.json', sums);
  fs.writeFileSync(path.join(MARKETING_PROPS_DIR, 'index.html'),
    libraryPage(rows));
  return rows;
}

async function main(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === 'build') await buildProps(pickProps(rest));
  else if (cmd === 'render') await renderStills(pickProps(rest));
  else if (cmd === 'judge-shots') await judgeShots(pickProps(rest));
  else if (cmd === 'loop') await renderStills(pickProps(rest), true);
  else if (cmd === 'catalogue') await writeCatalogue(pickProps(rest));
  else if (cmd === 'sheets') {
    const all = pickProps(rest.slice(1));
    const n = sheetSize(rest[0]);
    for (let i = 0; i * n < all.length; i++) {
      const part = all.slice(i * n, (i + 1) * n);
      console.log(`sheet ${i}: ${part.map((p) => p.id).join(' ')}`);
      await sheet(`all${i}`, part, 35, 6, 300);
    }
  } else if (cmd === 'sheet') {
    const [name, ...ids] = rest;
    const items = pickProps(ids);
    await buildProps(items);
    await sheet(name, items);
  } else throw new Error(`unknown command: ${cmd}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.stack ?? e.message);
    process.exit(1);
  });
}
