#!/usr/bin/env node
// Procedural PBR texture pack (LEDGER 4oa): tileable maps at 1K and
// 2K for every material in tools/lib/texture/recipes*.mjs, an edge
// seam check, a sphere and plane preview, a 12 second loop, and one
// zip per material and size with a licence and README.
//
//   node tools/texture-pack.mjs [--out dir] [--only id,id]
//     [--sizes 1024,2048] [--jobs 4] [--no-previews] [--list]
//
// The maps stay out of git (default: the system temp directory). The
// previews and the sha256 manifest go to lab/w-texture-pack/.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { RECIPES } from './lib/texture/recipes.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LAB = path.join(HERE, '..', 'lab', 'w-texture-pack');
const WORKER = path.join(HERE, 'lib', 'texture', 'worker.mjs');
// the recipes stay for their tests; the command line makes no pack
export const REFUSED = 'texture pack refused: it draws textures in code; '
  + 'use a generated picture or the client\'s own material (5bc)';

export function parseArgs(argv) {
  const o = { out: path.join(os.tmpdir(), 'mubinflow-texture-pack'),
    only: null, sizes: [1024, 2048], jobs: 4, previews: true, list: false,
    lab: LAB };
  const need = (i) => {
    if (argv[i + 1] === undefined) throw new Error(`${argv[i]} needs a value`);
    return argv[i + 1];
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') o.out = path.resolve(need(i++));
    else if (a === '--lab') o.lab = path.resolve(need(i++));
    else if (a === '--only') o.only = need(i++).split(',');
    else if (a === '--sizes') o.sizes = need(i++).split(',').map(Number);
    else if (a === '--jobs') o.jobs = Number(need(i++));
    else if (a === '--no-previews') o.previews = false;
    else if (a === '--list') o.list = true;
    else throw new Error(`unknown option ${a}`);
  }
  if (!Number.isInteger(o.jobs) || o.jobs < 1) {
    throw new Error('--jobs must be a whole number, 1 or more');
  }
  for (const s of o.sizes) {
    if (!Number.isInteger(s) || s < 64 || (s & (s - 1)) !== 0) {
      throw new Error(`size ${s} must be a power of two, 64 or more`);
    }
  }
  return o;
}

function run(ids, opts) {
  return new Promise((resolve, reject) => {
    const w = new Worker(WORKER, { workerData: { ids, opts: {
      outDir: opts.out, labDir: opts.lab, sizes: opts.sizes,
      previews: opts.previews } } });
    w.on('message', (m) => {
      if (m.progress) console.log(`done ${m.progress}`);
      if (m.rows) resolve(m.rows);
    });
    w.on('error', reject);
    w.on('exit', (c) => c !== 0 && reject(new Error(`worker exit ${c}`)));
  });
}

export function writeManifest(rows, opts) {
  rows.sort((a, b) => a.id.localeCompare(b.id));
  fs.mkdirSync(opts.lab, { recursive: true });
  const doc = { note: 'Maps and zips are held outside git; sha256 here.',
    sizes: opts.sizes, count: rows.length, materials: rows };
  fs.writeFileSync(path.join(opts.lab, 'manifest.json'),
    JSON.stringify(doc, null, 1) + '\n');
  const lines = [];
  for (const r of rows) {
    for (const s of Object.values(r.sizes)) {
      for (const m of s.maps) lines.push(`${m.sha256}  ${m.path}`);
      lines.push(`${s.zip.sha256}  ${s.zip.path}`);
    }
  }
  fs.writeFileSync(path.join(opts.lab, 'maps-sha256.txt'), lines.join('\n')
    + '\n');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const all = RECIPES.map((r) => r.id);
  if (opts.list) {
    for (const r of RECIPES) console.log(`${r.id}\t${r.family}\t${r.name}`);
    return;
  }
  // a texture drawn by code is a picture: no pack is made (5bc)
  if (REFUSED) throw new Error(REFUSED);
  const ids = opts.only ?? all;
  for (const id of ids) if (!all.includes(id)) throw new Error(`no ${id}`);
  const groups = Array.from({ length: Math.min(opts.jobs, ids.length) },
    () => []);
  ids.forEach((id, i) => groups[i % groups.length].push(id));
  const rows = (await Promise.all(groups.map((g) => run(g, opts)))).flat();
  if (!opts.only) writeManifest(rows, opts);
  const bad = rows.filter((r) => Object.values(r.sizes).some((s) =>
    !s.seamOk));
  console.log(`${rows.length} materials, out: ${opts.out}`);
  if (bad.length) {
    console.error(`seam check failed: ${bad.map((r) => r.id).join(', ')}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
