// LEDGER 4sv, 4sw: the product-name check. Scans client- and public-
// facing text (the globs in org/product-names.json) for any form of a
// product's name other than "MubinFlow - <Name>", for a sign-up, price
// or self-serve start on a product other than Marketing, and shipped
// assets for a per-product logo or icon. `pending` globs are
// superseded flow outputs: reported, not failed, until the flow
// remakes them. Usage: node tools/check-product-names.mjs [--root dir]
//   [--json] [--list-pending]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  arabicNameFaults, listOf, logoFaults, marketingFaults, nameFaults,
  selfServeFaults,
} from './lib/product-names.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const here = path.resolve(HERE, '..');
const BINARY = /\.(?:jpe?g|png|webp|gif|ico|woff2?|ttf|otf|mp4|webm|glb|pdf)$/i;
const files = (root, globs) => [...new Set(globs.flatMap((g) =>
  fs.globSync(g, { cwd: root })))].filter((f) => fs.statSync(
  path.join(root, f)).isFile());
const textFiles = (root, globs) => files(root, globs).filter((f) =>
  !BINARY.test(f));

/** Every fault of the files the config names, and the pending hits. */
export function scan(root = here, cfg) {
  const conf = cfg ?? JSON.parse(fs.readFileSync(path.join(root, 'org',
    'product-names.json'), 'utf8'));
  const list = listOf(conf);
  const pending = new Set(files(root, conf.pending.map((p) => p.glob)));
  const hits = [];
  for (const f of textFiles(root, conf.scan)) {
    if (pending.has(f)) continue;
    const t = fs.readFileSync(path.join(root, f), 'utf8');
    for (const x of [...nameFaults(t, list), ...selfServeFaults(t, list),
      ...marketingFaults(t, list), ...arabicNameFaults(t, list)]) {
      hits.push({ file: f, ...x });
    }
  }
  const assets = files(root, conf.assetDirs.map((d) => `${d}/**/*`));
  for (const x of logoFaults(assets, list)) {
    hits.push({ file: x.hit, ...x });
  }
  const left = [...pending].filter((f) => !BINARY.test(f))
    .filter((f) => nameFaults(fs.readFileSync(path.join(root, f), 'utf8'),
      list).length > 0);
  return { hits, pending: left };
}

function main(argv) {
  const at = argv.indexOf('--root');
  const root = at >= 0 ? path.resolve(argv[at + 1]) : here;
  const r = scan(root);
  for (const h of r.hits) {
    console.log(`${h.file}:${h.line}: ${h.rule}: ${h.hit}`);
  }
  if (argv.includes('--list-pending')) {
    for (const f of r.pending) console.log(`pending remake: ${f}`);
  }
  console.log(r.hits.length === 0 ? 'product names ok' : `${
    r.hits.length} product-name fault(s)`);
  console.log(`(${r.pending.length} superseded flow output(s) still to be`
    + ' remade, not failed)');
  process.exitCode = r.hits.length === 0 ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
