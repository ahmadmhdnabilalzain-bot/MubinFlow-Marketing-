// The review loop of a website step (LEDGER 4kf): a step is done only
// when every blocking point is closed by a reviewer, with an answer,
// and its record names the order file version it read (LEDGER 4kh).
import { designProblems } from './concept-breadth.mjs';
import { internalOf, split } from './client-lines.mjs';
import { PERSON_WORDS, chainOf, deciderOf, loadApprovals, matterOf,
  seatFor }
  from './approvals.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
const MATRIX = loadApprovals(ROOT);
export { conceptLoopProblems, WRITTEN_MIN } from './concept-loop.mjs';
const list = (v) => (Array.isArray(v) ? v : []);
const list_ = list;

/** Why a step record cannot be marked done; empty when it can. */
export function doneProblems(rec) {
  const out = [];
  if (!Number.isInteger(rec.orderFileVersion) || rec.orderFileVersion < 1) {
    out.push('orderFileVersion: the order file was not read');
  }
  const ids = new Set();
  for (const p of list(rec.points)) {
    const at = `point ${p.id}`;
    if (ids.has(p.id)) out.push(`${at}: duplicate id`);
    ids.add(p.id);
    if (p.kind !== 'blocking') continue;
    if (p.status !== 'closed') out.push(`${at}: blocking and ${p.status}`);
    else if (!p.answer) out.push(`${at}: closed with no answer`);
    else if (!p.closedBy || p.closedBy === rec.role) {
      out.push(`${at}: not closed by a reviewer`);
    }
  }
  return out;
}

/** Who decides once the work has gone back `returns` times (LEDGER
 * 4rd): the seat the approval matrix names, then the seat above it. Never
 * a person: the final seat is the managing director. */
export function decider(artifact, returns, matrix = loadApprovals(ROOT)) {
  return deciderOf(matrix, artifact, returns);
}

// The picture steps (LEDGER 4kp, 4kq, 4ku): concepts, then the set,
// then motion. Each is approved by the creative director alone; the
// owner and the client are never an approver here, whatever the loop's
// escalation says elsewhere.
export const PICTURE_STEPS = [
  'website-concept-pictures', 'website-visuals', 'website-design',
  'website-motion',
];
export const PICTURE_APPROVER = seatFor(MATRIX, 'website-design');
export const CONCEPT_COUNT = 5;
const NOT_APPROVERS = [...PERSON_WORDS];

/** Why a step cannot start: a step it needs is not signed off. */
export function startProblems(step, signed, needs) {
  const have = new Set(signed);
  return needs.filter((n) => !have.has(n))
    .map((n) => `${step}: ${n} is not signed off`);
}

/** Why a record is not an approval by the seat the matrix names for its
 * matter, or one above it (LEDGER 4rd, 4qp); [] otherwise. */
export function approvalProblems(rec, matrix = MATRIX) {
  const out = [];
  const person = (v) => NOT_APPROVERS.includes(v);
  if (rec.kind === 'sign-off' && rec.typed !== undefined) return out;
  if (rec.kind === 'sign-off' && (person(rec.role)
    || person(rec.decidedBy))) {
    out.push(`${rec.artifact}: the owner or the client is not an approver`);
  }
  if (rec.kind !== 'sign-off' || !matterOf(matrix, rec.artifact)
    || person(rec.role)) return out;
  if (!chainOf(matrix, seatFor(matrix, rec.artifact)).includes(rec.role)) {
    out.push(`${rec.artifact}: approved by ${rec.role}, not ` +
      seatFor(matrix, rec.artifact));
  }
  return out;
}

const norm = (v) => String(v).toLowerCase().replace(/\s+/g, ' ').trim();

/** Why a list is not distinct: no two share an id, a headline or an
 * idea, and none the same layout with the same palette (LEDGER 4lj). */
export function distinctProblems(list) {
  const out = [];
  for (const k of ['id', 'headline', 'centralIdea']) {
    const seen = new Set();
    for (const c of list) {
      const v = norm(c[k] ?? '');
      if (v === '') out.push(`concept ${c.id}: no ${k}`);
      else if (seen.has(v)) out.push(`concept ${c.id}: ${k} is shared`);
      seen.add(v);
    }
  }
  return [...out, ...designProblems(list)];
}

/** Why a set of concepts is not five distinct ones; [] otherwise. */
export function conceptProblems(concepts) {
  const items = list(concepts);
  const out = [];
  if (items.length !== CONCEPT_COUNT) {
    out.push(`concepts: ${items.length}, a landing page has ` +
      `${CONCEPT_COUNT}`);
  }
  return [...out, ...distinctProblems(items)];
}

// The concept is written from the signed intake and the council's record
// (LEDGER 4lm), with the website study too when the job upgrades a site
// (LEDGER 4ls). Strategy, brand and brief are cited when they exist, never
// required. Each input that is signed is cited.
export const CHAIN = ['client-brief', 'council-record'];
export const UPGRADE_CHAIN = [...CHAIN, 'assessment-website'];
export const CITED = ['client-brief', 'assessment-website',
  'marketing-strategy', 'brand-guidelines', 'website-brief',
  'product-screen-inventory'];

/** No concept and no picture without the signed chain, ours included. */
export function chainProblems(step, signed, scenario = 'new') {
  const have = new Set(signed);
  return (scenario === 'upgrade' ? UPGRADE_CHAIN : CHAIN)
    .filter((c) => !have.has(c))
    .map((c) => `${step}: the signed chain lacks ${c}`);
}

/** A concept cites each input that is signed, and is refused when it
 * leaves one out. An input that does not exist is not asked for. With no
 * list of what is signed, every input is asked for. */
export function citeProblems(body, signed) {
  const have = new Set(list(body?.sourcesRead).map((r) => r.source));
  const there = signed ? new Set(signed) : null;
  return CITED.filter((c) => (!there || there.has(c)) && !have.has(c))
    .map((c) => `website-concept: it does not cite ${c}`);
}

/** The creative director's points not yet answered (LEDGER 4kz): the
 * newest record of each step counts. An open one blocks the next step. */
export function openPoints(records) {
  const last = new Map();
  for (const r of list(records)) last.set(r.artifact, r);
  return [...last.values()].flatMap((r) => list(r.points)
    .filter((p) => p.raisedBy === PICTURE_APPROVER && p.status !== 'closed'
      && !p.answer)
    .map((p) => `${r.artifact}: point ${p.id} of the creative director ` +
      'is unanswered'));
}

/** The producer never signs its own picture step. */
export function selfSignProblems(rec, producer) {
  if (!PICTURE_STEPS.includes(rec.artifact)) return [];
  return rec.kind === 'sign-off' && rec.role === producer
    ? [`${rec.artifact}: ${producer} made it and does not sign it`] : [];
}

/** Why the concept pictures name no choice the director may approve. */
export function chosenProblems(body) {
  const win = list(body?.ranking).find((r) => r.concept ===
    body?.choice?.winner);
  const out = [];
  if (!win) return ['choice: the winner is not a ranked concept'];
  if (win.rank !== 1) out.push('choice: the winner is not rank 1');
  if (body.choice.heroCheck?.passed !== true) {
    out.push('choice: the chosen design has not passed the hero '
      + 'judgement of its sector file (the build-stage check)');
  }
  if (win.bar !== 'premium') {
    out.push('choice: not premium returns; it cannot be chosen');
  }
  if (body.choice.approvedBy !== PICTURE_APPROVER) {
    out.push(`choice: approved by ${body.choice.approvedBy}, ` +
      `not ${PICTURE_APPROVER}`);
  }
  return out;
}

/** Why a picture may not be sent (LEDGER 4kv): to a client, only a
 * watermarked preview goes until the order is paid and the picture
 * approved. Our own site's pictures are exempt. Each problem comes in
 * two voices: `internal` for the record, `client` for the client. */
export function sendProblemLines({ to, marked, ownSite, paid, approved }) {
  if (ownSite || to !== 'client' || marked) return [];
  const out = [];
  if (!paid) {
    out.push(split('send', 'not-paid', 'send: the order is not paid'));
  }
  if (!approved) {
    out.push(split('send', 'not-approved',
      'send: the picture is not approved'));
  }
  if (out.length > 0) {
    out.unshift(split('send', 'clean-original', 'send: a clean original ' +
      'is not sent to a client; only the watermarked preview'));
  }
  return out;
}

/** The same problems as the precise sentences. */
export const sendProblems = (o) => internalOf(sendProblemLines(o));

/** The fingerprint of the approved set, the same as the contract's
 * (cyrb53 over the five as shown): a changed concept changes it. */
export function conceptFingerprint(list) {
  const text = [...list].filter((c) => c.status === 'approved')
    .sort((a, b) => a.id.localeCompare(b.id)).map((c) => [c.id,
      c.centralIdea, c.headline, c.message, c.leadBelief, c.statement,
      c.lookAndFeel, list_(c.layout).join('>'), list_(c.palette).join(','),
      c.heroTreatment, c.pagePicture?.prompt].join('|')).join('\n');
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

/** Who sees the five concepts (LEDGER 4ld). Our own site (agency-only):
 * the owner sees them and gives a go on the five approved, with no concept
 * changed after it. A client job: the client never sees or approves a
 * concept; the creative director's approval is final. No go, no picture
 * call on our own site. */
export function conceptReviewProblems(body, job, awaiting = false) {
  const rv = body?.conceptReview;
  if (!rv) return ['website-concept: no concept review (who sees the five)'];
  if (rv.job !== job) {
    return [`website-concept: reviewed as ${rv.job}, the job is ${job}`];
  }
  if (job === 'client') {
    return rv.shownToClient === false ? []
      : ['website-concept: a client job shows no concept to the client'];
  }
  const go = rv.ownerGo;
  if (!go && awaiting) return [];
  if (!go) return ['website-concept: no owner go on the five concepts'];
  const all = list(body.landingConcepts);
  const ids = all.filter((c) => c.status === 'approved').map((c) => c.id)
    .sort().join();
  const out = [];
  if (ids !== [...list(go.set)].sort().join()) {
    out.push('website-concept: the go is on a set other than the five ' +
      'approved');
  }
  if (go.fingerprint !== conceptFingerprint(all)) {
    out.push('website-concept: a concept changed after the go; the ' +
      'owner sees the set again and gives a new go');
  }
  if (go.by?.role !== 'owner') {
    out.push('website-concept: the go is given by the owner');
  }
  return out;
}

/** The selection among the five pictures (LEDGER 4ld, 4lo): binding. The
 * client picks on a client job and the owner on our own site, among the
 * pictures the creative director let through, and only once all five
 * pictures exist. */
export function pickProblems(pick, job, pictures, shortlist) {
  const out = [];
  const who = job === 'client' ? 'client' : 'owner';
  if (pick?.by?.role !== who) {
    out.push(`pick: on ${job === 'client' ? 'a client job' : 'our own '
      + 'site'} the ${who} picks`);
  }
  if (shortlist && !shortlist.includes(pick?.pick)) {
    out.push('pick: it is not on the creative director\'s shortlist');
  }
  if (!(pictures >= CONCEPT_COUNT)) {
    out.push(`pick: the five pictures do not exist yet (${pictures ?? 0})`);
  }
  const order = list(pick?.order);
  if (order.length !== CONCEPT_COUNT || pick?.pick !== order[0]) {
    out.push('pick: the client puts the five in order, the pick first');
  }
  return out;
}

/** Why the concept pictures are not page pictures (LEDGER 4lj): one for
 * each concept, each the full landing page, as tall as a long page. A
 * hero-only picture is refused. */
export const PAGE_TALL = 1.5;
export function pagePictureProblems(pictures) {
  const out = [];
  for (const p of list(pictures)) {
    const at = `picture ${p.concept}`;
    if (p.target !== 'full landing page') {
      out.push(`${at}: it is "${p.target}", not the full landing page`);
    }
    const { width: w, height: h } = p.page ?? {};
    if (!(w > 0 && h >= w * PAGE_TALL)) {
      out.push(`${at}: ${w}x${h} is not a long page; a hero-only `
        + `picture is refused`);
    }
  }
  return out;
}
