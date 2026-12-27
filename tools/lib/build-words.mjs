// The words the client approved, held by code against the built home page
// as a visitor sees it: where it does not show them, whole words and whole
// figures, the difference is no matter of taste, whatever a seat calls it.
// Case, spaces and punctuation do not count. A page that cannot be read
// is no answer.
import fs from 'node:fs';
import path from 'node:path';
import { buildOf } from './build-folder.mjs';
import { cardPickOf } from './concept-set.mjs';
import { headlinesOf, previewOf } from './preview-flow.mjs';
import { MARK } from './really-changed.mjs';
import { seenText } from './seen-text.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
// quotes and brackets beside a figure are no part of it
const ROUND = /[\p{Pi}\p{Pf}\p{Ps}\p{Pe}"']/gu;
const spaced = (text) => ` ${String(text).normalize('NFC').toLowerCase()
  .replace(/\p{Cf}/gu, '').replace(ROUND, ' ').replace(MARK, ' ')
  .replace(/\s+/g, ' ').trim()} `;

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

const ARABIC = /\p{Script=Arabic}/u;

/** The first headline approved for `concept` that its home page (Arabic
 * words: the Arabic one, where the build has it) does not show at both
 * widths; undefined where all show, or none is approved. Throws where no
 * page can be read: that is no answer, and never a pass. */
export async function missingWords(order, file,
  { concept = list(order.buildMatch).at(-1)?.concept,
    read = seenText } = {}) {
  const words = approvedWords(order, concept);
  if (!words.length) return undefined;
  const build = buildOf(order, file);
  if (!build) throw new Error('the order has no built page');
  const dir = path.resolve(path.dirname(file), build.dir);
  const home = (lang, else_) =>
    (fs.existsSync(path.join(dir, lang, 'index.html')) ? `${lang}/` : else_);
  const english = home('en', '');
  const arabic = home('ar', english);
  const pageOf = (w) => (ARABIC.test(w) ? arabic : english);
  const seen = await read(dir, [...new Set(words.map(pageOf))]);
  return words.find((w) => !(seen[pageOf(w)]?.length
    && seen[pageOf(w)].every((t) => spaced(t).includes(spaced(w)))));
}
