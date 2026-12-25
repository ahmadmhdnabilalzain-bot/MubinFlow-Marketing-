// What proves the site's claims: the client's uploaded screens, the
// agency's own captures (only with their record on file) and the licence.
import { usableUploads } from './client-pictures.mjs';
import fs from 'node:fs';
import path from 'node:path';

const list = (v) => (Array.isArray(v) ? v : []);
const day = (v) => String(v ?? '').slice(0, 10);
const json = (file) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);
export const screensItem = (product) => `Demo screens of ${product} `
  + '(fictional data)';

const uploadRow = (p, uploads) => (p.screens
  .some((n) => uploads.some((u) => u.name === n)) ? { item:
    `${screensItem(p.name)}: ${p.screens.length} files on file`,
  bringer: 'client', arrives: day(uploads
    .find((u) => p.screens.includes(u.name))?.at) } : null);

/** A row only when the folder's record says who made the captures and
 * when, and its screens list labels each one as fictional data. */
function captureRow(product, assets) {
  const own = list(assets).filter((a) => a.product === product);
  if (own.length === 0) return null;
  const dir = path.dirname(own[0].file);
  const record = json(path.join(dir, 'record.json'));
  const listed = new Map(list(json(path.join(dir, 'screens.json')))
    .map((s) => [s.file, s.label]));
  const labelled = own.every((a) => path.dirname(a.file) === dir
    && /fictional data/i.test(listed.get(path.basename(a.file)) ?? ''));
  if (!record || !labelled) return null;
  // the client reads no role id and no folder: the hand-off has those
  const maker = /\s/.test(record.madeBy ?? '') ? record.madeBy : 'the agency';
  return { item: `${screensItem(product)}: ${own.length} screen captures `
    + `made by ${maker} on ${record.on}`,
  bringer: record.bringer, arrives: day(record.on) };
}

/** Where each product's own captures are filed, for the builder. */
export const captureFolders = (assets) => [...new Set(list(assets)
  .filter((a) => a.product).map((a) => path.dirname(a.file)))];

export function proofOf(products, intake, assets) {
  const uploads = usableUploads(intake?.uploads);
  const licence = intake?.floor?.licence?.value;
  return [...products.map((p) => uploadRow(p, uploads)
    ?? captureRow(p.name, assets)),
  licence ? { item: licence, bringer: 'client',
    arrives: day(intake.clientConfirmedAt) } : null]
    .filter((r) => r && /^\d{4}-\d\d-\d\d$/.test(r.arrives));
}
