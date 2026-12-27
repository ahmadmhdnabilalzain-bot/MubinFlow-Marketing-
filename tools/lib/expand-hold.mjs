// The owner's review hold (LEDGER 4ua) as it applies to the expansion:
// the creative director's review and sign-off run only under an owner
// lift for that one step (4ym). Never opens the hold.
import fs from 'node:fs';
import path from 'node:path';
import { loopConfig, reviewHeld } from './gen-loop-config.mjs';
import { passedReview, scoreOf, verdictOf }
  from './make-rules.mjs';
import { liftFor } from './review-lift.mjs';

/** The sign-off step a lift must name, at its version. */
export const signStep = (order, runsDir, version) => ({ kind: 'sign-off',
  jobNumber: `INT-${order.orderId}`, artifact: 'website-concept',
  version, agent: 'creative-director', runsDir });

const LOOP_FILE = 'website-concept-creative-director-sign-off.loop.json';

/** The owner's blanket entry (`artifacts`, ledger 5bl: every version,
 * one filed use a review) as the one-step entry for `version`, so it is
 * checked and spent exactly as a one-step lift is. */
const forVersion = (e, version) => (Array.isArray(e.artifacts)
  && e.artifacts.includes('website-concept')
  ? { ...e, artifact: 'website-concept', version,
    agent: 'creative-director' } : e);

/** The unspent lift for this order, or null; `version`: only one that
 * names that version. */
function lifted(cfg, order, runsDir, version) {
  const lifts = (cfg.reviewHold?.lifts ?? [])
    .map((e) => forVersion(e, version));
  const asCfg = { ...cfg, reviewHold: { ...cfg.reviewHold, lifts } };
  return lifts.filter((e) => e.artifact === 'website-concept'
    && (version === undefined || e.version === version))
    .map((e) => liftFor(asCfg, signStep(order, runsDir, e.version)))
    .find(Boolean) ?? null;
}

/** Marks the lift for `version` spent: one lift, one review. */
export function spendLift(order, runsDir, version, cfg = loopConfig(),
  reviews = []) {
  const lift = lifted(cfg, order, runsDir, version);
  if (!lift) return;
  fs.mkdirSync(runsDir, { recursive: true });
  fs.writeFileSync(path.join(runsDir, LOOP_FILE), JSON.stringify({
    ownerLift: lift, docVersion: version, reviews }, null, 1));
}

/** Keeps the reviews read so far for a run that stops; a lift spent on
 * this version stays on the record. */
export function keepReviews(runsDir, version, reviews, print) {
  const file = path.join(runsDir, LOOP_FILE);
  let was = {};
  try { was = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  fs.mkdirSync(runsDir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify({
    ...(was.docVersion === version ? { ownerLift: was.ownerLift } : {}),
    docVersion: version, print, reviews }, null, 1));
}

/** The reviews already paid for up to this version of the document
 * (`print`: the fingerprint of its text).
 * `reviews`: [{ text, abs, costUsd }]; `of`: the version the last one
 * read; `sentBack`: it asked for changes on this very version, so the
 * maker is next; `approved`: it approved this very version. A run carries
 * on from them and never pays for the same review again. */
export function reviewsOf(runsDir, version, first, print) {
  const none = { reviews: [], sentBack: false, approved: false };
  let rec;
  try {
    rec = JSON.parse(fs.readFileSync(path.join(runsDir, LOOP_FILE),
      'utf8'));
  } catch { return none; }
  // that version's number on another text is not the text reviewed
  if (!(rec.docVersion <= version) || (rec.docVersion === version
    && rec.print && print && rec.print !== print)) return none;
  // a record of 21 December names no file: it was the first review
  const files = rec.reviews?.length ? rec.reviews : [first];
  if (!files.every((f) => fs.existsSync(f))) return none;
  const reviews = files.map((f) => ({ abs: f, costUsd: 0, text:
    fs.readFileSync(f, 'utf8').split('\n---\n\nFiles sent')[0].trim() }));
  const verdict = verdictOf(reviews.at(-1).text);
  const same = rec.docVersion === version;
  const last = reviews.at(-1).text;
  // under 90 is sent back; an approval with no number is reviewed again
  const asked = verdict === 'changes-asked'
    || (verdict === 'approved' && scoreOf(last) !== null
      && !passedReview(last));
  const approved = same && passedReview(last);
  const known = asked || (same && verdict === 'approved');
  return known ? { reviews, of: rec.docVersion,
    sentBack: same && asked, approved } : none;
}

/** Why a paid expansion may not run, or null. */
export function reviewBlock(order, runsDir, cfg = loopConfig(), version) {
  if (!reviewHeld(cfg) || lifted(cfg, order, runsDir, version)) return null;
  return 'held (4ua): the creative director\'s review of the expanded '
    + 'concept needs the owner\'s one-step lift (as 4ym): an entry in '
    + `org/gen-loop.json reviewHold.lifts for order ${order.orderId}, `
    + 'website-concept (its filed version), creative-director';
}
