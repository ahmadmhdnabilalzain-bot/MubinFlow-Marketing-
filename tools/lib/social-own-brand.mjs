// Our own brand files for the designed pieces: the signed wordmark and
// the filed product screens (made-up data, always labelled).
import fs from 'node:fs';
import path from 'node:path';
import { fullName, SETS } from './social-own-products.mjs';
import { languagesOf } from './social-languages.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const SITE = 'docs/briefs/site-v3-client';
const LABEL_AR = 'مثال: عرض ببيانات افتراضية';

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

export const ownWordmark = () => ({
  onDark: read(`${SITE}/brand/mubinflow-wordmark-paper.svg`),
  onLight: read(`${SITE}/brand/mubinflow-wordmark-ink.svg`) });

/** The filed screens for the order's languages: every one for English;
 * with Arabic, only those with an Arabic twin, because an English screen
 * never sits in an Arabic frame. */
export function ownScreens(product, languages = languagesOf()) {
  const { shots } = SETS[product];
  const rows = JSON.parse(read(`${shots}/screens.json`));
  // paths from the repository's root: the record travels with the order
  const file = (n) => `${shots}/${n}`;
  const twins = rows.map((r) => r.id);
  return rows.filter((r) => !(r.id.endsWith('-ar')
    && twins.includes(r.id.slice(0, -3)))).flatMap((r) => {
    const ar = rows.find((x) => x.id === `${r.id}-ar`);
    if (!ar && languages.includes('ar')) return [];
    return [{ id: r.id, file: file(r.file), shows: r.shows,
      ...(ar ? { fileAr: file(ar.file) } : {}),
      label: { en: r.label, ...(ar ? { ar: LABEL_AR } : {}) } }];
  });
}

export const ownBrand = (product) => ({ name: fullName(product),
  product, wordmark: ownWordmark(), screens: ownScreens(product),
  colours: { ground: '#10151c', ink: '#f4f6f8', accent: '#f7c948' } });
