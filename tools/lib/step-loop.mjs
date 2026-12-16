// The review loop of a website step (LEDGER 4kf): a step is done only
// when every blocking point is closed by a reviewer, with an answer,
// and its record names the order file version it read (LEDGER 4kh).
import { businessReadProblems, ownerQuestionProblems }
  from './business-read.mjs';
const list = (v) => (Array.isArray(v) ? v : []);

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

/** Who decides once the work has gone back `returns` times. */
export function decider(returns, limit = 2) {
  if (returns < limit) return null;
  return ['signer', 'signer-lead', 'owner'][Math.min(returns - limit, 2)];
}

// The picture steps (LEDGER 4kp, 4kq, 4ku): concepts, then the set,
// then motion. Each is approved by the creative director alone; the
// owner and the client are never an approver here, whatever the loop's
// escalation says elsewhere.
export const PICTURE_STEPS = [
  'website-concept-pictures', 'website-visuals', 'website-motion',
];
export const PICTURE_APPROVER = 'creative-director';
export const CONCEPT_COUNT = 5;
const NOT_APPROVERS = ['owner', 'client'];

/** Why a step cannot start: a step it needs is not signed off. */
export function startProblems(step, signed, needs) {
  const have = new Set(signed);
  return needs.filter((n) => !have.has(n))
    .map((n) => `${step}: ${n} is not signed off`);
}

/** Why a record is not an approval of a picture step; [] otherwise. */
export function approvalProblems(rec) {
  if (!PICTURE_STEPS.includes(rec.artifact)) return [];
  const out = [];
  if (rec.kind === 'sign-off' && rec.role !== PICTURE_APPROVER) {
    out.push(`${rec.artifact}: approved by ${rec.role}, ` +
      `not ${PICTURE_APPROVER}`);
  }
  if (NOT_APPROVERS.includes(rec.role) ||
    NOT_APPROVERS.includes(rec.decidedBy)) {
    out.push(`${rec.artifact}: the owner or the client is not ` +
      'an approver');
  }
  return out;
}

const norm = (v) => String(v).toLowerCase().replace(/\s+/g, ' ').trim();

/** Why a list is not distinct: no two share an id, an idea, a device or
 * a composition. A medium or a world may repeat (LEDGER 4kz). */
export function distinctProblems(list) {
  const out = [];
  for (const k of ['id', 'centralIdea', 'device', 'composition']) {
    const seen = new Set();
    for (const c of list) {
      const v = norm(c[k] ?? '');
      if (v === '') out.push(`concept ${c.id}: no ${k}`);
      else if (seen.has(v)) out.push(`concept ${c.id}: ${k} is shared`);
      seen.add(v);
    }
  }
  return out;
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

export const WRITTEN_MIN = 8;
export const PRODUCT_LED_MIN = 3;

function approvedProblems(c, comments) {
  const at = `concept ${c.id}`;
  const out = [];
  if (c.fit !== 'fit') out.push(`${at}: approved but not fit`);
  if (!c.sectorFile || c.sectorCheck?.passed !== true) {
    out.push(`${at}: approved with no passed sector check`);
  }
  for (const m of comments.filter((x) => x.concept === c.id)) {
    if (m.status === 'open') out.push(`${at}: a comment is unanswered`);
    else if (!m.answer) out.push(`${at}: a comment has no answer`);
  }
  return out;
}

/** The concept loop (LEDGER 4kz): eight written, five approved, each
 * fit and checked for its sector, no comment unanswered, distinct, and
 * for software the real product in three. [] when it holds. */
export function conceptLoopProblems(body) {
  const all = list(body?.landingConcepts);
  const comments = list(body?.conceptComments);
  const approved = all.filter((c) => c.status === 'approved');
  const out = [];
  if (all.length < WRITTEN_MIN) {
    out.push(`concepts: ${all.length} written, at least ${WRITTEN_MIN}`);
  }
  if (approved.length !== CONCEPT_COUNT) {
    out.push(`concepts: ${approved.length} approved, ${CONCEPT_COUNT} needed`);
  }
  for (const c of approved) out.push(...approvedProblems(c, comments));
  out.push(...distinctProblems(approved));
  const led = approved.filter((c) => c.product?.led).length;
  if (body?.business?.software && led < PRODUCT_LED_MIN) {
    out.push(`concepts: software shows the product in ${led} of five, ` +
      `at least ${PRODUCT_LED_MIN}`);
  }
  return out;
}

export const CHAIN = ['client-brief', 'research-dossier',
  'marketing-strategy', 'brand-guidelines', 'creative-direction',
  'assessment-website', 'website-brief'];
export const CITED = ['marketing-strategy', 'creative-direction',
  'product-screen-inventory'];

/** No concept and no picture without the signed chain, ours included. */
export function chainProblems(step, signed) {
  const have = new Set(signed);
  return CHAIN.filter((c) => !have.has(c))
    .map((c) => `${step}: the signed chain lacks ${c}`);
}

/** A concept that cites none of the three, or only some, is refused. */
export function citeProblems(body) {
  const have = new Set(list(body?.sourcesRead).map((r) => r.source));
  return CITED.filter((c) => !have.has(c))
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
 * approved. Our own site's pictures are exempt. */
export function sendProblems({ to, marked, ownSite, paid, approved }) {
  if (ownSite || to !== 'client' || marked) return [];
  const out = [];
  if (!paid) out.push('send: the order is not paid');
  if (!approved) out.push('send: the picture is not approved');
  if (out.length > 0) {
    out.unshift('send: a clean original is not sent to a client; ' +
      'only the watermarked preview');
  }
  return out;
}

/** The fingerprint of the approved set, the same as the contract's
 * (cyrb53 over the five as shown): a changed concept changes it. */
export function conceptFingerprint(list) {
  const text = [...list].filter((c) => c.status === 'approved')
    .sort((a, b) => a.id.localeCompare(b.id)).map((c) => [c.id,
      c.centralIdea, c.device, c.composition, c.world, c.promptData]
      .join('|')).join('\n');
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
export function conceptReviewProblems(body, job) {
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

/** The client's selection among the five pictures (LEDGER 4ld): a client
 * job only, and only once all five pictures exist. */
export function pickProblems(pick, job, pictures) {
  const out = [];
  if (job !== 'client') {
    out.push('pick: only a client job has a client selection');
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

/** 4kh: a step starts only with the order file version in its record,
 * and not an older one than the order is at. */
export function orderFileProblems(step, rec, current) {
  const v = rec?.orderFileVersion;
  if (!Number.isInteger(v) || v < 1) {
    return [`${step}: no order file version in its record; it does not ` +
      'start'];
  }
  return Number.isInteger(current) && v < current
    ? [`${step}: read order file v${v}, the order is at v${current}; it ` +
      'does not start'] : [];
}

const NOT_RECOMMENDERS = ['lead', 'owner', 'client'];

/** 4ka: a recommendation names the agent that gave it, never the lead. */
export function recommendProblems(rec, agents) {
  if (!rec?.recommendation) return [];
  const by = rec.recommendedBy;
  const at = `${rec.artifact}: the recommendation`;
  if (!by) return [`${at} names no agent`];
  if (NOT_RECOMMENDERS.includes(by) || !agents.includes(by)) {
    return [`${at} is by ${by}, not an agent of the roster`];
  }
  return [];
}

export const PATCH_LIMIT = 2;

/** 4it: patch rounds are logged; past two the step must be flagged
 * (the agent is trained, the page is not patched again). */
export function patchProblems(rec) {
  const out = [];
  const patches = list(rec?.patches);
  patches.forEach((p, i) => {
    if (!Number.isInteger(p?.round) || !p?.what) {
      out.push(`${rec.artifact}: patch ${i + 1} is not logged`);
    }
  });
  if (patches.length > PATCH_LIMIT && rec.patchFlagged !== true) {
    out.push(`${rec.artifact}: patch ${patches.length} is past ` +
      `${PATCH_LIMIT} and the step is not flagged`);
  }
  return out;
}

/** Every start gate of a step record (4kh, 4jz, 4ka, 4it, 4ik); the
 * judgement gate (4kc) is in tools/gemini-review.mjs. [] when it holds.
 * ctx: { orderVersion, businessRead, businessVersion, agents }. */
export function gateProblems(rec, ctx) {
  return [...orderFileProblems(rec.artifact, rec, ctx.orderVersion),
    ...businessReadProblems(rec.artifact, ctx.businessRead,
      ctx.businessVersion),
    ...recommendProblems(rec, ctx.agents), ...patchProblems(rec),
    ...list(rec.ownerQuestions).flatMap((q) =>
      ownerQuestionProblems({ to: 'owner', ...q }))];
}
