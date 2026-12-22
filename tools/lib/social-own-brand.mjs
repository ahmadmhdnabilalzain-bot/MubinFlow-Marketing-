// Our own brand files for the designed pieces: the signed wordmark and
// the filed product screens (made-up data, always labelled).
import fs from 'node:fs';
import path from 'node:path';
import { fullName, SETS } from './social-own-products.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const SITE = 'docs/briefs/site-v3-client';
const LABEL_AR = 'مثال: عرض ببيانات افتراضية';

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

export const ownWordmark = () => ({
  onDark: read(`${SITE}/brand/mubinflow-wordmark-paper.svg`),
  onLight: read(`${SITE}/brand/mubinflow-wordmark-ink.svg`) });

/** The filed screens that exist in both languages: a piece is made in
 * English and in Arabic, and an English screen never sits in an Arabic
 * frame. */
export function ownScreens(product) {
  const { shots } = SETS[product];
  const rows = JSON.parse(read(`${shots}/screens.json`));
  // paths from the repository's root: the record travels with the order
  const file = (n) => `${shots}/${n}`;
  return rows.flatMap((r) => {
    const ar = rows.find((x) => x.id === `${r.id}-ar`);
    return ar ? [{ id: r.id, file: file(r.file), fileAr: file(ar.file),
      shows: r.shows, label: { en: r.label, ar: LABEL_AR } }] : [];
  });
}

export const ownBrand = (product) => ({ name: fullName(product),
  product, wordmark: ownWordmark(), screens: ownScreens(product),
  colours: { ground: '#10151c', ink: '#f4f6f8', accent: '#f7c948' } });
