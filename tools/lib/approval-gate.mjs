// Where an order meets the approval engine (LEDGER 4rd, 4qp): the
// decisions the engine filed on the order's `approvals` list, the trail a
// sign-off needs, and one call that runs a seat's approval of an artefact
// or a decision (concept-go, support-entry, issue-reply, launch-live...).
// No sign-off of a matrix artefact is taken without that trail.
import fs from 'node:fs';
import path from 'node:path';
import { approve } from './approval-run.mjs';
import { PERSON_WORDS, chainOf, loadApprovals, matterOf, seatFor }
  from './approvals.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;

export function agentsOf(root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, 'org', 'org.json'),
    'utf8')).agents.map((a) => a.id);
}

/** Why a sign-off record has no approval of a seat behind it. A client's
 * own typed word is the client's step and needs none. */
export function trailProblems(order, rec, matrix = loadApprovals(ROOT)) {
  if (rec.kind !== 'sign-off' || rec.typed !== undefined
    || !matterOf(matrix, rec.artifact)) return [];
  if (!chainOf(matrix, seatFor(matrix, rec.artifact)).includes(rec.role)) {
    return [];
  }
  const ok = (order.approvals ?? []).some((a) => a.kind === 'approval'
    && a.artifact === rec.artifact && a.seat === rec.role);
  return ok ? [] : [`${rec.artifact}: no approval by ${rec.role} is filed `
    + 'on the order (org/approvals.json, LEDGER 4rd); a sign-off is made '
    + 'by the seat, not written by hand'];
}

/** The trail entry of an approval a make loop filed. */
export const trailOf = (artifact, seat, at) => ({ kind: 'approval',
  artifact, seat, decidedBy: seat, via: 'make', at });

/** Runs the approval of `subject` (an artefact id or a decision) and
 * files every decision on `order.approvals`. { status, by, records }. */
export async function decideOnOrder(order, subject, opts) {
  const matrix = opts.matrix ?? loadApprovals(opts.root ?? ROOT);
  const r = await approve({ artifact: subject, matrix, ask: opts.ask,
    rework: opts.rework, now: opts.now, stopOnReturn: opts.stopOnReturn,
    prior: opts.prior,
    agents: opts.agents ?? agentsOf(opts.root ?? ROOT) });
  order.approvals = [...(order.approvals ?? []), ...r.records];
  if (r.status === 'signed-off' && matterOf(matrix, subject)) {
    order.signed = [...new Set([...(order.signed ?? []), subject])];
  }
  return r;
}

/** Why a name given on a command is not a seat. */
export const seatNameProblems = (seat, agents = agentsOf()) =>
  PERSON_WORDS.includes(seat) || !agents.includes(seat)
    ? [`${seat}: not an agent seat (4qp)`] : [];
