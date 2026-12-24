#!/usr/bin/env node
// Records the opening's still on its order, as
// `order.openingStill.file`: a live-3d concept with real screens is
// pictured by its own opening.
//   node tools/record-opening-still.mjs <order.json> <still.png>
import { access, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export async function recordOpeningStill(orderFile, still, root) {
  const file = path.relative(root, path.resolve(still));
  if (file.startsWith('..') || path.isAbsolute(file)) {
    throw new Error(`opening still: ${still} is outside the repository`);
  }
  await access(still).catch((error) => {
    throw new Error(`opening still: no still at ${still}`, { cause: error });
  });
  const order = JSON.parse(await readFile(orderFile, 'utf8'));
  order.openingStill = { file: file.split(path.sep).join('/') };
  await writeFile(orderFile, `${JSON.stringify(order, null, 2)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [order, still] = process.argv.slice(2);
  if (!order || !still) {
    throw new Error('usage: record-opening-still <order.json> <still.png>');
  }
  const root = fileURLToPath(new URL('..', import.meta.url));
  await recordOpeningStill(order, still, root);
}
