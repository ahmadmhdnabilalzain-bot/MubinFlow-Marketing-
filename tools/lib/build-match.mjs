// A concept binds the build (LEDGER 4qh). The owner's go keeps the
// picture approved (its file and fingerprint); the built page is
// captured and compared with that picture. `buildMatchProblems` is the
// one decision on whether a version may be approved: the flow tool's
// approve command and the app's approve button both call it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  approvalStands, buildOf, buildRecordOf, fileSha, folderSha, versionFaults,
} from './build-folder.mjs';
import { pageReviewDue } from './page-review.mjs';
import { ruledOn } from './build-ruled.mjs';
import { cardPickOf } from './concept-set.mjs';
import { barCompareProblems } from './sector-bar-compare.mjs';
import { previewOf } from './preview-flow.mjs';
import { talkProblems } from './talks.mjs';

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
 * owner's go kept, else the previews the judge passed; once a concept is
 * picked, that concept's alone. */
export function approvedPictures(order) {
  const card = cardPickOf(order);
  if (card) {
    return [{ concept: card.id, image: card.pictureFile,
      sha256: card.picture }];
  }
  const last = list(order.picks).at(-1);
  if (last?.print) return [pickedPicture(order, last)];
  const picked = last?.pick;
  const only = (all) => (picked
    ? all.filter((p) => p.concept === picked) : all);
  if (list(order.keptPreviews).length > 0) return only(order.keptPreviews);
  const doc = previewOf(order)?.doc;
  return only(keptFrom(doc, list(doc?.body?.previews)
    .filter((r) => r.outcome === 'passed').map((r) => r.concept)));
}

/** The picture the client picked, by its print: a file on record that
 * still holds those bytes, else one that fails as gone or changed. */
function pickedPicture(order, { pick, print }) {
  const on = [...list(order.keptPreviews),
    ...list(previewOf(order)?.doc?.body?.previews)]
    .filter((p) => p.concept === pick && p.image)
    .map((p) => ({ concept: pick, image: p.image, sha256: print }));
  return on.find((p) => pictureFaults(p).length === 0) ?? on[0]
    ?? { concept: pick, image: '', sha256: print };
}

/** The print of the one preview ever made of a concept; null where
 * another was made, or none is on file. */
function onlyPreview(order, orderFile, concept) {
  const older = path.join(path.dirname(path.resolve(orderFile)),
    'superseded');
  const made = list(order.records).filter((r) =>
    r.artifact === 'concept-preview');
  if (made.length !== 1 || (fs.existsSync(older)
    && fs.readdirSync(older).some((f) =>
      f.endsWith('-concept-preview.records.json')))) return null;
  const rows = list(previewOf(order)?.doc?.body?.previews)
    .filter((p) => p.concept === concept && p.image);
  return rows.length === 1 && fs.existsSync(at(rows[0].image))
    ? fileSha(at(rows[0].image)) : null;
}

/** Why the picture the client picked is not known or not on file. A
 * pick from before prints takes the only preview's, and says so on the
 * order; else it is held. */
export function pickedFaults(order, orderFile) {
  const last = list(order.picks).at(-1);
  if (!last || cardPickOf(order)) return [];
  if (!last.print) {
    if (list(order.keptPreviews).some((p) => p.concept === last.pick)) {
      return [];
    }
    const only = onlyPreview(order, orderFile, last.pick);
    if (!only) {
      return [`build match: the pick of ${last.pick} carries no print of `
        + 'its picture, and not one preview alone was made: it is held'];
    }
    Object.assign(last, { print: only, printFrom: 'the only preview made' });
  }
  return approvedPictures(order).flatMap(pictureFaults);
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
  if (m.verdict !== 'match' && !ruledOn(order, 'build-match', m.record,
    m.build?.sha256)) {
    out.push(`build match: version ${m.version} differs from the `
      + `approved picture: ${m.note}`);
  }
  if (m.record !== undefined && m.record !== buildRecordOf(order)?.stamp) {
    out.push(`build match: version ${m.version} was compared with another `
      + 'build record; run build-match again (4qh)');
  }
  out.push(...versionFaults(order, m.version));
  const now = buildOf(order, orderFile);
  if (!now || now.sha256 !== m.build?.sha256) {
    out.push(`build match: the build of version ${m.version} changed or `
      + 'is gone since it was compared; run build-match again (4qh)');
  }
  return out;
}

/** The comparison of `version`: its own, else the one made of the very
 * bytes that stand now, which a same-page repair filed as a new version. */
function comparisonOf(order, version, orderFile) {
  const all = list(order.buildMatch);
  const own = all.findLast((m) => m.version === version);
  const rec = buildRecordOf(order);
  // only the newest build's own number: no other version was ever built
  if (own || !rec || version !== (rec.rec.version ?? rec.n)) return own;
  const now = buildOf(order, orderFile)?.sha256;
  const same = now && all.findLast((m) => m.build?.sha256 === now);
  return same ? { ...same, version, record: rec.stamp } : undefined;
}

/** True while the newest build of a pictured order has no comparison
 * that matches: the order's own step before approval (4qh, 4lc). */
export function matchDue(order, orderFile) {
  // without the folder a yes cannot be held to its bytes
  if (!orderFile) throw new Error('match due: the order file is needed');
  const rec = buildRecordOf(order);
  try {
    if (!rec || approvedPictures(order).length === 0) return false;
  } catch { return true; /* a lost picture is the step's to report */ }
  // the folder as it stands now: a yes counts for its bytes only
  const now = buildOf(order, orderFile)?.sha256;
  return !list(order.buildMatch).some((m) => m.verdict === 'match'
    && m.record === rec.stamp && (!now || m.build?.sha256 === now))
    && !ruledOn(order, 'build-match', rec.stamp, now);
}

/** The order with one comparison filed on it. */
export const fileMatch = (order, entry) => ({ ...order,
  buildMatch: [...list(order.buildMatch), entry] });

/** The folder a job's delivered files are read from, when the host
 * keeps one (`MARKETING_BUILDS_DIR/<job>`); else null. */
export function deliveredCopy(job, root = process.env.MARKETING_BUILDS_DIR) {
  return root && job ? path.join(root, String(job).toLowerCase()) : null;
}

/** Why the delivered copy is not the compared build; [] when it is. */
function copyFaults(entry, version, copy) {
  if (!copy || !fs.existsSync(copy)
    || folderSha(copy) === entry.build?.sha256) return [];
  return [`build match: the delivered copy of version ${version} differs `
    + 'from the compared build (4qh)'];
}

/** A comparison not yet confirmed by the seat that made it holds the
 * build back (org/talk-channels.json, build-compare). */
const talked = (order) => talkProblems(list(order.talks)
  .filter((t) => t.channel === 'build-compare'));

/** Why `version` of the build may not be approved; [] when it may.
 * `pictured` says the caller's own records hold concept documents;
 * `copy` is the folder delivered to the client, when there is one. */
export function buildMatchProblems(order, version, orderFile,
  { pictured = false, copy = null } = {}) {
  const approved = approvedPictures(order);
  if (approved.length === 0) {
    return [...talked(order), ...(pictured || wentThroughPictures(order)
      ? ['build match: the order went through concept pictures but holds '
        + 'no approved one (4qh)'] : [])];
  }
  const bad = [...talked(order), ...approved.flatMap(pictureFaults)];
  const last = comparisonOf(order, version, orderFile);
  if (!last) {
    return [...bad, `build match: version ${version} was not compared `
      + 'with the approved picture; run build-match (4qh)'];
  }
  return [...bad, ...entryFaults(order, last, approved, orderFile),
    ...barCompareProblems(order, version, orderFile),
    ...copyFaults(last, version, copy)];
}

/** A build nobody reviewed, or the client never approved, stays here. */
function unseen(order) {
  if (pageReviewDue(order)) {
    return ['the page review of the newest build is due or failed (4qh)'];
  }
  return order.approved && !approvalStands(order) ? ['the approval is not '
    + 'of the newest build: it goes to the client again (4qh)'] : [];
}

/** Why the build may not leave us (zip, download, go-live): the folder
 * must still be the one the approval was given for; [] when it is, and
 * for an order that had no pictures to match. */
export function releaseProblems(order, orderFile,
  { pictured = false, copy = null, version } = {}) {
  const held = unseen(order);
  if (held.length) return held;
  if (!pictured && !wentThroughPictures(order)
    && approvedPictures(order).length === 0) return talked(order);
  const v = version ?? order.approved?.version;
  if (!Number.isInteger(v)) {
    return ['build match: there is no approved version to release (4qh)'];
  }
  return buildMatchProblems(order, v, orderFile, { pictured, copy });
}
