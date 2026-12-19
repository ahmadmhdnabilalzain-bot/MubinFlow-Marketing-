// The family names a concept's type line gives (LEDGER 4qe). Names are
// not guessed from word shapes: they are looked up in a list of known
// families, the repository's catalogue and Google Fonts' own list
// (https://fonts.google.com/metadata/fonts, answer: { axisRegistry,
// familyMetadataList: [{ family, ... }], promotedScript }), fetched
// once through `fetchFont` and kept in the cache folder.
import fs from 'node:fs';
import path from 'node:path';
import { FONTS } from './preview-fonts.mjs';

export const FAMILY_LIST_URL = 'https://fonts.google.com/metadata/fonts';
const FILE = 'google-families.json';

/** Google's family names, from the cache or one fetch; throws a plain
 * reason. `fetchFont_`: (url) => { status, body: Buffer }. */
export async function googleFamilyList(cache, fetchFont_) {
  const at = path.join(cache, FILE);
  if (fs.existsSync(at)) return JSON.parse(fs.readFileSync(at, 'utf8'));
  let names;
  try {
    const r = await fetchFont_(FAMILY_LIST_URL);
    if (r.status !== 200) throw new Error(`answer ${r.status}`);
    const body = r.body.toString('utf8').replace(/^[^{[]*/, '');
    names = JSON.parse(body).familyMetadataList.map((f) => f.family);
    if (!names.every((n) => typeof n === 'string') || names.length === 0) {
      throw new Error('no family names in the answer');
    }
  } catch (e) {
    throw new Error('the Google Fonts family list could not be fetched '
      + `(${e.message}), so the fonts of this concept are not checked`);
  }
  fs.mkdirSync(cache, { recursive: true });
  fs.writeFileSync(at, JSON.stringify(names));
  return names;
}

const alnum = /[a-z0-9]/;

/** The known families named in `text`, in the order they appear: whole
 * words, any case, longest names first so a longer family keeps its
 * words ("IBM Plex Sans Arabic" over "IBM Plex Sans"). */
export function familiesIn(text, known) {
  const names = [...new Set([...FONTS.map((f) => f.family), ...known])]
    .sort((a, b) => b.length - a.length);
  let rest = String(text ?? '').toLowerCase();
  const hits = [];
  for (const name of names) {
    const low = name.toLowerCase();
    for (let at = rest.indexOf(low); at >= 0;
      at = rest.indexOf(low, at + 1)) {
      const end = at + low.length;
      if (alnum.test(rest[at - 1] ?? ' ') || alnum.test(rest[end] ?? ' ')) {
        continue;
      }
      hits.push({ name, at });
      rest = rest.slice(0, at) + ' '.repeat(low.length) + rest.slice(end);
    }
  }
  return [...new Map(hits.sort((a, b) => a.at - b.at)
    .map((h) => [h.name, h.name])).values()];
}
