// Our own brand files for the designed pieces: the signed wordmark and
// the filed product screens (made-up data, always labelled).
import fs from 'node:fs';
import path from 'node:path';
import { fullName, SETS } from './social-own-products.mjs';
import { languagesOf } from './social-languages.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const SITE = 'docs/briefs/site-v3-client';

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/** The Arabic label of an example screen: a line of the client store
 * whose group passed the Arabic gate (4me), or undefined. */
export function arabicLabel() {
  const json = (f) => JSON.parse(read(`org/client-arabic/${f}`));
  if (!json('gated.json').gated.includes('social')) return undefined;
  const line = json('groups/social.json').ar?.['screens.example'];
  return line === undefined ? undefined : [line].flat().join('');
}

export const ownWordmark = () => ({
  onDark: read(`${SITE}/brand/mubinflow-wordmark-paper.svg`),
  onLight: read(`${SITE}/brand/mubinflow-wordmark-ink.svg`) });

/** The filed screens for the order's languages: every one for English;
 * with Arabic, only those with an Arabic twin and a gated label, because
 * nothing English and no ungated Arabic sits in an Arabic frame. */
export function ownScreens(product, languages = languagesOf()) {
  const { shots } = SETS[product];
  const rows = JSON.parse(read(`${shots}/screens.json`));
  // paths from the repository's root: the record travels with the order
  const file = (n) => `${shots}/${n}`;
  const twins = rows.map((r) => r.id);
  const said = arabicLabel();
  return rows.filter((r) => !(r.id.endsWith('-ar')
    && twins.includes(r.id.slice(0, -3)))).flatMap((r) => {
    const ar = rows.find((x) => x.id === `${r.id}-ar`);
    if (!(ar && said) && languages.includes('ar')) return [];
    return [{ id: r.id, file: file(r.file), shows: r.shows,
      ...(r.name ? { name: r.name } : {}), ...(r.card ? { card: r.card }
        : {}),
      ...(ar && said ? { fileAr: file(ar.file) } : {}),
      label: { en: r.label, ...(ar && said ? { ar: said } : {}) } }];
  });
}

/** Desktop captures filed with the order, for photographed monitors:
 * each with where it was captured; none when the order has none. */
export function ownDesktop(order) {
  const at = `jobs/${order}/desktop`;
  if (!fs.existsSync(path.join(root, at, 'screens.json'))) return [];
  return JSON.parse(read(`${at}/screens.json`)).map((r) => ({ id: r.id,
    file: `${at}/${r.file}`, shows: r.shows, label: r.label,
    source: r.source, ...(r.phone ? { phone: true } : {}) }));
}

export const ownBrand = (product, languages) => ({ name: fullName(product),
  product, wordmark: ownWordmark(),
  screens: ownScreens(product, languages),
  colours: { ground: '#10151c', ink: '#f4f6f8', accent: '#f7c948' } });
