// The order of a website job in code (LEDGER 4lm, 4lo, 4lc): the intake
// and the council before the concept, the client's pick that is binding,
// the client's choice of motion, payment before the build. Each rule
// returns the reasons a move is refused; [] when it stands.
import { brandConditions } from './brand-source.mjs';
import { cardNeeds, onCardPath } from './card-path.mjs';
const list = (v) => (Array.isArray(v) ? v : []);
export const COUNCIL_LIMIT_SECONDS = 300;
// 5bb: the client picks one of three; "static" is no longer a choice
export const MOTIONS = ['live-3d', 'film', 'made-3d'];

/** The choice on the order, when it is still one of the three; a stored
 * "static" reads as not chosen, so the client is asked again. */
export const motionOf = (order) => (MOTIONS.includes(order?.motion?.motion)
  ? order.motion.motion : undefined);
/** The motion the client chose in the talk, before payment (5dq). */
export function motionFromIntake(signed, job) {
  const said = String(signed?.floor?.motion?.value ?? '').toLowerCase()
    .replace(/\s+/g, '-');
  const chosen = MOTIONS.filter((m) => said.includes(m));
  return chosen.length === 1 ? { motion: { motion: chosen[0],
    by: { role: job === 'client' ? 'client' : 'owner' } } } : {};
}
export const BUILT_ON_PICK = ['website-visuals', 'website-design',
  'website-motion'];

/** The conditions of a job that the lifecycle's `whenId`s read. */
export function jobConditions(order) {
  return [...brandConditions(order),
    ...(order?.scenario === 'upgrade' ? ['site-is-upgrade'] : []),
    ...(['film', 'made-3d'].includes(order?.motion?.motion)
      ? ['motion-is-moving'] : [])];
}

/** The needs of a lifecycle row that hold for this job. */
export function heldNeeds(row, order) {
  const held = jobConditions(order);
  const needs = [...list(row.needs), ...list(row.needsWhen)
    .filter((n) => held.includes(n.whenId))].map((n) => n.artifact);
  return onCardPath(order) ? cardNeeds(needs) : needs;
}

/** Why a step is skipped by rule (live 3D is made in the build). */
export function onlyWhenProblems(step, row, order) {
  const w = row?.onlyWhen;
  if (!w || jobConditions(order).includes(w.whenId)) return [];
  return [`${step}: skipped by rule, made only when ${w.when}`];
}

/** Why a council record is refused: three members on two models, five
 * distinct concepts each backed by another member, and a run of at most
 * five minutes. */
export function councilProblems(body) {
  const out = [];
  const members = list(body?.members);
  const ids = members.map((m) => m.id);
  if (members.length < 3) out.push('council: fewer than three members');
  if (new Set(members.map((m) => m.model)).size < 2) {
    out.push('council: the members sit on one model');
  }
  const secs = body?.timing?.seconds;
  if (!(secs > 0 && secs <= COUNCIL_LIMIT_SECONDS)) {
    out.push(`council: ${secs}s is not within ${COUNCIL_LIMIT_SECONDS}s`);
  }
  const five = list(body?.five);
  if (five.length !== 5 || new Set(five).size !== 5) {
    out.push('council: it does not return five distinct concepts');
  }
  for (const c of five) {
    const d = list(body?.drafts).find((x) => x.concept === c);
    const backers = list(d?.backedBy).filter((m) => m !== d?.draftedBy);
    if (!d || !ids.includes(d.draftedBy) || backers.length === 0) {
      out.push(`council: ${c} has no drafter and backer among the members`);
    }
  }
  return out;
}

/** The pictures the creative director lets the client see: the shortlist,
 * else every picture she passed as premium. */
export function shortlistOf(body) {
  const given = list(body?.shortlist);
  if (given.length > 0) return given;
  return list(body?.ranking).filter((r) => r.bar === 'premium')
    .map((r) => r.concept);
}

/** Why a step is built on something other than the picked design. */
export function designBuildProblems(step, rec, order) {
  if (!BUILT_ON_PICK.includes(step)) return [];
  const pick = list(order?.picks).at(-1)?.pick;
  if (!pick) return [`${step}: no pick is recorded; the pick chooses the `
    + 'design every later step builds'];
  return rec?.design === pick ? []
    : [`${step}: it builds ${rec?.design ?? 'no design'}, the pick is `
      + `${pick}`];
}

/** Why a recorded motion choice is refused. */
export function motionChoiceProblems(choice, order) {
  const out = [];
  if (!list(order?.picks).length) {
    out.push('motion: the pick comes before the choice of motion');
  }
  if (!MOTIONS.includes(choice?.motion)) {
    out.push(`motion: "${choice?.motion}" is not live-3d, film or made-3d`);
  }
  const who = order?.job === 'client' ? 'client' : 'owner';
  if (choice?.by?.role !== who) {
    out.push(`motion: on ${who === 'client' ? 'a client job' : 'our own '
      + 'site'} the ${who} chooses`);
  }
  return out;
}

/** Whether the job's own order is paid (LEDGER 4lt): payment is by
 * order, so only a payment recorded for this job's order id counts; the
 * payment of another order does not. */
export function orderIsPaid(order) {
  const id = order?.orderId;
  return typeof id === 'string' && id !== ''
    && list(order?.payments).some((p) => p.order === id && p.paid === true);
}

/** Why the build is refused for payment: the job's own order is paid,
 * or the job is our own site with its stand-in recorded. */
export function payProblems(row, order) {
  if (row?.needsPaid !== true) return [];
  const exempt = order?.ownSite === true && Boolean(order?.standIn?.file);
  if (orderIsPaid(order) || exempt) return [];
  return [order?.orderId
    ? `website-build: order ${order.orderId} is not paid; the build waits `
      + 'for its payment'
    : 'website-build: the job has no order; the build waits for an order '
      + 'and its payment'];
}
