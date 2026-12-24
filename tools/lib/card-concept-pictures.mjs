// The concept pictures of a card order (LEDGER 4yg, 4lc), filled by
// code at USD 0: the picked card's concept, and the picture of that card
// the client already saw, with the fixes the pick named beside it. No
// picture is made, nothing is picked again, and the document carries no
// review, ranking or hero judgement, because none was held.
import fs from 'node:fs';
import path from 'node:path';
import { cardPictureProblems, pictureFingerprint } from './card-pick.mjs';
import { STILL_WAITS, stillOnly } from './still-only.mjs';
import { fileDoc, fileStep, readOrder } from './card-record.mjs';
import { pickedIdOf, withCardPick } from './concept-set.mjs';
import { conceptOf } from './website-makers.mjs';
import { uae } from './make-util.mjs';
import { payHolds } from './pay-first.mjs';

const ART = 'website-concept-pictures';
const ROLE = 'generation-specialist';
// the fields of the contract's MarketingLandingConcept
const FIELDS = ['id', 'centralIdea', 'headline', 'layout', 'palette',
  'logo'];
const list = (v) => (Array.isArray(v) ? v : []);
const fail = (message) => ({ ok: false, code: 'failed', message });

/** Why the step may not be filled yet; [] when it may. */
function problems(order) {
  const id = pickedIdOf(order);
  if (!order.ownerPick?.card) return [`${ART}: no card pick is on file`];
  if (!list(order.signed).includes('website-concept')) {
    return [`${ART}: the concept of ${id} is not signed off yet`];
  }
  return cardPictureProblems(order);
}

/** The document: the one concept and the picture it was picked from. */
function documentOf(order, concept) {
  const { card } = order.ownerPick;
  const still = stillOnly(concept, order) ? order.openingStill.file : null;
  const picture = still ? { file: still,
    sha256: pictureFingerprint(path.resolve(still)),
    readerOutcome: 'opening still', fixes: card.fixes ?? {} }
    : { file: card.pictureFile, sha256: card.picture,
      readerOutcome: card.readerOutcome, fixes: card.fixes ?? {} };
  const made = list(order.records).findLast((r) => r.artifact
    === 'website-concept');
  return { envelope: { artifact: ART, client: order.client, version: 1,
    date: uae(Date.now()).slice(0, 10), author: ROLE, status: 'draft',
    builtFrom: [{ artifact: 'website-concept',
      version: made?.orderFileVersion ?? 1 }],
    reviews: [], openItems: [], handOff: [] },
  body: { concepts: [Object.fromEntries(FIELDS.filter((k) => concept[k]
    !== undefined).map((k) => [k, concept[k]]))],
  cardPick: { id: card.id, picture } } };
}

/** Files the step on the order; refused with the reasons. The one code
 * path of the command line, the engine and the app. */
export async function fillCardPictures(file) {
  const order = readOrder(file);
  if (list(order.signed).includes(ART)) return { ok: true };
  const bad = [...payHolds(order, ART), ...problems(order)];
  const concept = bad.length === 0 ? conceptOf(order) : null;
  if (!concept) {
    return fail(bad.join('; ') || `${ART}: the order holds no concept of `
      + 'the picked card');
  }
  const file3d = order.openingStill?.file;
  if (stillOnly(concept, order)
    && !(file3d && fs.existsSync(path.resolve(file3d)))) {
    return fail(`${ART}: ${STILL_WAITS}`);
  }
  const rule = await import('../../packages/contract/src/index.ts');
  const doc = documentOf(order, concept);
  const checked = rule.MarketingWebsiteConceptPictures.safeParse(doc);
  if (!checked.success) {
    return fail(`${ART}: ${checked.error.issues.slice(0, 3).map((i) =>
      `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }
  const filed = path.resolve(fileDoc(file, ART, doc));
  const { picks, shown } = withCardPick(order);
  const id = pickedIdOf(order);
  fileStep(file, ART, { role: ROLE, files: [path.relative(process.cwd(),
    filed)], costUsd: 0, design: id }, { pictures: 1, shortlist: [id],
    picks, ...(shown ? { shown } : {}) });
  return { ok: true, doc };
}

export const cardConceptPicturesStep = ({ file }) => fillCardPictures(file);
