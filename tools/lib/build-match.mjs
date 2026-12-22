// A concept binds the build (LEDGER 4qh). The owner's go keeps the
// picture approved (its file and fingerprint); the built page is
// captured and compared with that picture. `buildMatchProblems` is the
// one decision on whether a version may be approved: the flow tool's
// approve command and the app's approve button both call it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildOf, fileSha } from './build-folder.mjs';
import { cardPickOf } from './concept-set.mjs';
import { previewOf } from './preview-flow.mjs';

export { fileSha };

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const list = (v) => (Array.isArray(v) ? v : []);
/** The documents only an order with concept pictures files. */
export const PICTURE_DOCS = ['concept-cards', 'concept-preview',
  'website-concept', 'website-concept-pictures'];

const at = (image) => path.resolve(ROOT, image);

/** What the go records of each preview the owner picks. */
export function keptFrom(doc, concepts) {
  return list(doc?.body?.previews)
    .filter((r) => concepts.includes(r.concept) && r.image)
    .map((r) => ({ concept: r.concept, image: r.image,
      sha256: fileSha(at(r.image)), fingerprint: doc.body.fingerprint,
      ...(r.prompt ? { prompt: r.prompt } : {}) }));
}

/** The approved pictures of an order: the picked card's, else what the
 * owner's go kept, else the previews the judge passed. */
export function approvedPictures(order) {
  const card = cardPickOf(order);
  if (card) {
    return [{ concept: card.id, image: card.pictureFile,
      sha256: card.picture }];
  }
  if (list(order.keptPreviews).length > 0) return order.keptPreviews;
  const doc = previewOf(order)?.doc;
  return keptFrom(doc, list(doc?.body?.previews)
    .filter((r) => r.outcome === 'passed').map((r) => r.concept));
}

/** Whether the order shows it went through concept pictures or cards. */
export const wentThroughPictures = (order) => Boolean(order.ownerPick
  || order.conceptPath || list(order.picks).length
  || list(order.keptPreviews).length || list(order.buildMatch).length
  || list(order.records).some((r) => PICTURE_DOCS.includes(r.artifact)));

/** Why the approved picture no longer stands on disk; [] when it does. */
export function pictureFaults(p) {
  const file = p.image ? at(p.image) : '';
  return file && fs.existsSync(file) && fileSha(file) === p.sha256 ? []
    : [`build match: the approved picture of ${p.concept} is gone or `
      + 'changed (4qh)'];
}

/** Why the comparison `m` of this version does not let it through. */
function entryFaults(order, m, approved, orderFile) {
  const out = [];
  if (!approved.some((p) => p.sha256 === m.picture)) {
    out.push('build match: the compared picture is not the approved one');
  }
  if (m.verdict !== 'match') {
    out.push(`build match: version ${m.version} differs from the `
      + `approved picture: ${m.note}`);
  }
  const now = buildOf(order, orderFile);
  if (!now || now.sha256 !== m.build?.sha256) {
    out.push(`build match: the build of version ${m.version} changed or `
      + 'is gone since it was compared; run build-match again (4qh)');
  }
  return out;
}

/** Why `version` of the build may not be approved; [] when it may.
 * `pictured` says the caller's own records hold concept documents. */
export function buildMatchProblems(order, version, orderFile,
  { pictured = false } = {}) {
  const approved = approvedPictures(order);
  if (approved.length === 0) {
    return pictured || wentThroughPictures(order)
      ? ['build match: the order went through concept pictures but holds '
        + 'no approved one (4qh)'] : [];
  }
  const bad = approved.flatMap(pictureFaults);
  const last = list(order.buildMatch).findLast((m) =>
    m.version === version);
  if (!last) {
    return [...bad, `build match: version ${version} was not compared `
      + 'with the approved picture; run build-match (4qh)'];
  }
  return [...bad, ...entryFaults(order, last, approved, orderFile)];
}
