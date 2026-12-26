// A built site does not leave with a picture that is refused, in doubt or
// without the door's mark: its files are matched by print and by name.
// An early help only, on the order's own store: NOT the last word. That
// is `marketingOrderPicturesShut` at the outward door, on the app's.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { refusedIds } from './client-pictures.mjs';
import { realClock } from './make-host.mjs';

const pkg = (p) => new URL(`../../packages/${p}`, import.meta.url).href;
const stem = (p) => path.basename(p).replace(/\.[a-z0-9]+$/i, '')
  .toLowerCase();
const PICTURE = /\.(png|jpe?g|webp)$/i;

/** What the order's own store holds against a picture. */
async function storedMarks(file, client) {
  const dir = `${path.resolve(file)}.store`;
  if (!fs.existsSync(dir)) return new Map();
  const h = await import(pkg('host-file/src/index.ts'));
  const r = await h.openFileHost(dir,
    { clock: realClock(), allowInsideRepository: true });
  if (!r.ok) throw new Error(`product store: ${r.code}: ${r.message}`);
  try {
    const m = await import(pkg('marketing/src/marketing/index.ts'));
    return await m.marketingHeldMarks(r.host.ports.store, client);
  } finally { await r.host.close(); }
}

/** The pictures of the built files that may not leave, by file. */
export async function heldInBuild(file, order, files) {
  const marks = await storedMarks(file, order.client);
  const unmarked = new Set(refusedIds(order));
  return files.filter((f) => {
    const print = crypto.createHash('sha256').update(f.bytes).digest('hex');
    return marks.has(print) || (PICTURE.test(f.path)
      && (marks.has(stem(f.path)) || unmarked.has(stem(f.path))));
  }).map((f) => f.path);
}
