// The words the client approved, held by code against the built home page
// as a visitor sees it: where it does not show them, whole words and whole
// figures, the difference is no matter of taste, whatever a seat calls it.
// Case, spaces and punctuation do not count. A page that cannot be read
// is no answer.
import fs from 'node:fs';
import path from 'node:path';
import { buildOf } from './build-folder.mjs';
import { approvedPictures } from './build-match.mjs';
import { cardFiles } from './card-pick.mjs';
import { pickedIdOf } from './concept-set.mjs';
import { readOrderFile } from './hand-edit.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { ownerJudges } from './judge-by.mjs';
import { headlinesOf, previewOf } from './preview-flow.mjs';
import { unseenIn } from './seen-text.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
/** The picked card's headlines: the pick names the card, the card file
 * holds its words. A card with none to be had is no answer. */
function cardWords(file, id) {
  let card;
  try {
    card = JSON.parse(fs.readFileSync(cardFiles(file, id).cards, 'utf8'))
      .kept.find((k) => k.id === id)?.filled;
  } catch (e) {
    throw new Error(`the headline of ${id} cannot be read: ${e.message}`);
  }
  if (!card?.headline) throw new Error(`no headline is on file for ${id}`);
  return [card.headline, card.headlineAr].filter(Boolean);
}

/** The headlines approved for `concept`: the picked card's, else those of
 * its preview, English and Arabic apart. */
export function approvedWords(order, concept, file) {
  const card = pickedIdOf(order);
  if (card) return cardWords(file, card);
  const row = list(previewOf(order)?.doc?.body?.previews)
    .find((p) => p.concept === concept);
  const { english, arabic } = headlinesOf({ headline: row?.headline });
  return [english, ...arabic].filter(Boolean);
}

/** No approved design: no pick on file, no kept picture and no preview
 * that passed. Only such an order has no words to hold the page to. */
const approved = (order) => list(order.picks).length > 0
  || approvedPictures(order).length > 0;

const ARABIC = /\p{Script=Arabic}/u;

/** The first headline approved for `concept` that its home page (Arabic
 * words: the Arabic one, where the build has it) does not show at both
 * widths; undefined where all show, or no design is approved. Throws where
 * no page can be read, or an approved design has no words on file: that is
 * no answer, and never a pass. */
export async function missingWords(order, file,
  { concept = list(order.buildMatch).at(-1)?.concept,
    read = unseenIn } = {}) {
  const words = approvedWords(order, concept, file);
  if (!words.length) {
    if (!approved(order)) return undefined;
    throw new Error('no approved headline is on file for the approved design');
  }
  const build = buildOf(order, file);
  if (!build) throw new Error('the order has no built page');
  const dir = path.resolve(path.dirname(file), build.dir);
  const home = (lang, else_) =>
    (fs.existsSync(path.join(dir, lang, 'index.html')) ? `${lang}/` : else_);
  const english = home('en', '');
  const arabic = home('ar', english);
  const wanted = {};
  for (const w of words) {
    (wanted[ARABIC.test(w) ? arabic : english] ??= []).push(w);
  }
  const unseen = await read(dir, wanted);
  return words.find((w) => unseen.includes(w));
}

/** Why the approved design's headline cannot be told before any page is
 * read; null where it is on file, or the comparison names no design. */
function notOnFile(order, file) {
  const [only, more] = approvedPictures(order);
  if (!only || more) return null;
  try {
    return approvedWords(order, only.concept, file).length ? null
      : 'no approved headline is on file for the approved design';
  } catch (e) { return e.message; }
}

const ROW = 'build-match/words';

/** Headline not on file: cannot say, one row at once, nothing asked or
 * counted until it is. Returns why, or null and takes the row away. An
 * owner who judges looks for themselves. */
export function holdUnsaid(file, jobNumber) {
  const order = readOrderFile(file);
  const none = ownerJudges(order) ? null : notOnFile(order, file);
  if (!none) {
    rowGone(file, ROW);
    return null;
  }
  const why = `cannot say whether the approved words are on the page: ${none}`;
  fileHeld(file, { order: jobNumber, matter: ROW, seat: 'account-manager',
    why: `build-match is held: ${why}` });
  return why;
}
