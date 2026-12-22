// The pictures of a website's tiles, made by the order's paid picture step
// (website-visuals). What is wanted is the builder's own shot list, or,
// before a first build, the block sections of the filed copy. One picture
// per tile's words; a few per run; a held review leaves the tile as type.
import fs from 'node:fs';
import path from 'node:path';
import { docOf, sitePlanOf } from './site-build/inputs.mjs';
import { audienceOf, bySectionShape, shotList }
  from './site-build/blocks/shots.mjs';

export const PER_RUN = 6;

function fromCopy(order, read) {
  const brief = docOf(order, 'website-brief', read);
  const copy = docOf(order, 'website-copy', read);
  if (!brief || !copy) return [];
  const pages = sitePlanOf(brief, copy.body ? copy : { body: copy }).pages
    // the order's own screens stage its home page: no tiles there
    .filter((p) => p.key !== 'home' || !order.screenAssets?.length);
  return shotList(pages.flatMap(bySectionShape), {}, audienceOf(brief));
}

/** The tiles still without a picture. `dir`: the step's folder; `have`:
 * the files already filed for this order. */
export function wantedTiles(order, dir, { read, have = [] } = {}) {
  const list = path.join(dir, 'shot-list.json');
  const all = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, 'utf8'))
    : fromCopy(order, read);
  const made = new Set(have.map((f) => path.basename(f).replace(/\..*$/, '')));
  return all.filter((s) => !made.has(s.id)).slice(0, PER_RUN);
}
