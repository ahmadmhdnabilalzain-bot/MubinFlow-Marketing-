// The words the client approved, held by code against the built pages: where
// a page does not carry them, the difference is no matter of taste, whatever
// a seat calls it. Case and white space do not count.
import fs from 'node:fs';
import path from 'node:path';
import { buildOf } from './build-folder.mjs';
import { cardPickOf } from './concept-set.mjs';
import { visibleText } from './owner-terms-gate.mjs';
import { headlinesOf, previewOf } from './preview-flow.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ENTITIES = { '&amp;': '&', '&#39;': '\'', '&#x27;': '\'',
  '&apos;': '\'', '&quot;': '"', '&lt;': '<', '&gt;': '>' };
const said = (text) => String(text).normalize('NFC')
  .replace(/&(?:amp|#39|#x27|apos|quot|lt|gt);/g, (e) => ENTITIES[e])
  .replace(/’/g, '\'').replace(/\s+/g, ' ').trim().toLowerCase();

/** The headlines approved for `concept`: the picked card's, else those of
 * its preview, English and Arabic apart. None on file: none. */
export function approvedWords(order, concept) {
  const card = cardPickOf(order);
  if (card) return [card.headline, card.headlineAr].filter(Boolean);
  const row = list(previewOf(order)?.doc?.body?.previews)
    .find((p) => p.concept === concept);
  const { english, arabic } = headlinesOf({ headline: row?.headline });
  return [english, ...arabic].filter(Boolean);
}

const pages = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => {
    const at = path.join(dir, e.name);
    if (e.isDirectory()) return pages(at);
    return e.name.endsWith('.html') ? [fs.readFileSync(at, 'utf8')] : [];
  });

/** The first approved headline no built page shows; undefined where all
 * show, or there is nothing to hold them against. */
export function missingWords(order, file) {
  const concept = list(order.buildMatch).at(-1)?.concept;
  const words = approvedWords(order, concept);
  const build = words.length ? buildOf(order, file) : null;
  if (!build) return undefined;
  const shown = pages(path.resolve(path.dirname(file), build.dir))
    .map((html) => said(visibleText(html)));
  return words.find((w) => !shown.some((page) => page.includes(said(w))));
}
