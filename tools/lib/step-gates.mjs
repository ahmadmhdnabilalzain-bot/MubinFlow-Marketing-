// The start and record gates of a website step (LEDGER 4kh, 4jz, 4ka,
// 4it, 4ik). Gates only: code never holds what an agent writes (4le).
import { businessReadProblems, ownerQuestionProblems }
  from './business-read.mjs';
const list = (v) => (Array.isArray(v) ? v : []);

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
 * judgement gate (4kc) is in tools/media-review.mjs. [] when it holds.
 * ctx: { orderVersion, businessRead, businessVersion, agents,
 * cardPicked }. */
export function gateProblems(rec, ctx) {
  return [...orderFileProblems(rec.artifact, rec, ctx.orderVersion),
    // a picked card is written from its card and brief, with no read
    ...(ctx.cardPicked && rec.artifact === 'website-concept' ? []
      : businessReadProblems(rec.artifact, ctx.businessRead,
        ctx.businessVersion)),
    ...recommendProblems(rec, ctx.agents), ...patchProblems(rec),
    ...list(rec.ownerQuestions).flatMap((q) =>
      ownerQuestionProblems({ to: 'owner', ...q }))];
}
