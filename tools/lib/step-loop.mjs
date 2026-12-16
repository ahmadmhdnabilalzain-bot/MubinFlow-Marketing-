// The review loop of a website step (LEDGER 4kf): a step is done only
// when every blocking point is closed by a reviewer, with an answer,
// and its record names the order file version it read (LEDGER 4kh).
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

/** Why a set of concepts is not five distinct ones; [] otherwise. */
export function conceptProblems(concepts) {
  const items = list(concepts);
  const out = [];
  if (items.length !== CONCEPT_COUNT) {
    out.push(`concepts: ${items.length}, a landing page has ` +
      `${CONCEPT_COUNT}`);
  }
  for (const k of ['centralIdea', 'device', 'world']) {
    const seen = new Set();
    for (const c of items) {
      const v = norm(c[k] ?? '');
      if (v === '') out.push(`concept ${c.id}: no ${k}`);
      else if (seen.has(v)) out.push(`concept ${c.id}: ${k} is shared`);
      seen.add(v);
    }
  }
  return out;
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
