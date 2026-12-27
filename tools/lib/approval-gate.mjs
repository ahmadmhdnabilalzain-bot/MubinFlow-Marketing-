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
import { markOf } from './make-util.mjs';
import { printOf } from './ask-print.mjs';
import { talkProblems } from './talks.mjs';
import { rowsOff } from './held-file.mjs';
import { movedUnderAsk, movedWhy } from './handed-print.mjs';
import { keptPaid } from './needed-file.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;

export function agentsOf(root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, 'org', 'org.json'),
    'utf8')).agents.map((a) => a.id);
}

/** The record that holds the document of `artifact`: the newest one
 * made with a file on disk (a sign-off's file only when no other). */
export function documentOf(order, artifact) {
  const recs = [...(order.records ?? [])].reverse().filter((r) =>
    r.artifact === artifact && r.files?.[0] && fs.existsSync(r.files[0]));
  return recs.find((r) => r.kind !== 'sign-off') ?? recs[0];
}

/** The version of that document, as an approval keeps it. */
export function documentMark(order, artifact) {
  const rec = documentOf(order, artifact);
  if (!rec) return undefined;
  const first = markOf(fs.readFileSync(rec.files[0], 'utf8'));
  // one file, not made on a ruling, keeps the mark its signatures hold
  if (rec.files.length === 1 && !rec.reworked) return first;
  return printOf(first, rec.reworked, rec.round, rec.files.slice(1).map((f) =>
    [path.basename(f), keptPaid(f, 'filed paper', null)]));
}

/** The approvals of `seat` filed since the last return of `artifact`. */
export function standing(order, artifact, seat) {
  const trail = order.approvals ?? [];
  const back = trail.findLastIndex((a) => a.kind === 'return'
    && a.artifact === artifact);
  return trail.slice(back + 1).filter((a) => a.kind === 'approval'
    && a.artifact === artifact && a.seat === seat);
}

/** Why a sign-off record has no approval of a seat behind it. A client's
 * own typed word is the client's step and needs none. */
export function trailProblems(order, rec, matrix = loadApprovals(ROOT)) {
  if (rec.kind !== 'sign-off' || rec.typed !== undefined
    || !matterOf(matrix, rec.artifact)) return [];
  if (!chainOf(matrix, seatFor(matrix, rec.artifact)).includes(rec.role)) {
    return [];
  }
  // a talk not confirmed, or ruled and not acted on, holds the sign-off,
  // whatever else is filed
  const open = talkProblems((order.talks ?? [])
    .filter((t) => t.id.split(':')[1] === rec.artifact));
  const held = standing(order, rec.artifact, rec.role);
  const now = documentMark(order, rec.artifact);
  if (held.some((a) => !a.docMark || !now || a.docMark === now)) {
    return open;
  }
  const any = (order.approvals ?? []).some((a) => a.kind === 'approval'
    && a.artifact === rec.artifact && a.seat === rec.role);
  const why = held.length > 0 ? 'is for another version of the document'
    : any ? 'was filed before the document was sent back' : '';
  return [...open,
    `${rec.artifact}: ${why ? `the approval by ${rec.role} ${why}`
    : `no approval by ${rec.role} is filed on the order`} `
    + '(org/approvals.json, LEDGER 4rd); a sign-off is made by the seat, '
    + 'not written by hand'];
}

/** The seat whose approval already stands for the text now filed, where
 * `artifact` is signed off and nothing waits on it; else undefined. A
 * changed text has another mark, so it is asked again. */
export function signedAlready(order, artifact, matrix) {
  if (!(order.signed ?? []).includes(artifact)
    || !matterOf(matrix, artifact)) return undefined;
  if (talkProblems((order.talks ?? [])
    .filter((t) => t.id.split(':')[1] === artifact)).length) return undefined;
  const now = documentMark(order, artifact);
  return now && chainOf(matrix, seatFor(matrix, artifact)).find((seat) =>
    standing(order, artifact, seat).some((a) => a.docMark === now));
}

/** The trail entry of an approval a make loop filed. */
export const trailOf = (artifact, seat, at, docMark) => ({ kind: 'approval',
  artifact, seat, decidedBy: seat, via: 'make', at,
  ...(docMark ? { docMark } : {}) });

/** A stand-in seat reports no print: the filed one, before the ask. */
const printed = (order, subject, ask) => async (i) => {
  const before = documentMark(order, subject);
  return { handed: before, ...await ask(i) };
};

/** The records as filed, and the run's end: where the seats are handed the
 * filed document itself, an approval carries the print of what was read,
 * and none stands for a file that has moved since. */
function byPrint(order, subject, r, filed) {
  const records = r.records.map(({ handed, ...x }) => (filed && handed
    && x.kind === 'approval' ? { ...x, docMark: handed } : x));
  const read = r.records.findLast((x) => x.kind === 'approval')?.handed;
  if (!filed || r.status !== 'signed-off' || !documentOf(order, subject)
    || !movedUnderAsk(order, subject, { seat: r.by, before: read,
      after: documentMark(order, subject) })) return { ...r, records };
  return { ...r, status: 'held', why: movedWhy(subject, r.by),
    records: records.filter((x) => x.kind !== 'approval') };
}

/** Runs the approval of `subject` (an artefact id or a decision) and
 * files every decision on `order.approvals`. { status, by, records }. */
export async function decideOnOrder(order, subject, opts) {
  const matrix = opts.matrix ?? loadApprovals(opts.root ?? ROOT);
  order.talks ??= [];
  const run = await approve({ artifact: subject, matrix,
    ask: opts.filed ? printed(order, subject, opts.ask) : opts.ask,
    talks: order.talks, save: opts.save,
    rework: opts.rework, maker: opts.maker, now: opts.now,
    files: () => documentOf(order, subject)?.files ?? [],
    work: opts.work
      ?? (() => documentMark(order, subject)), stopOnReturn: opts.stopOnReturn,
    prior: opts.prior, order: order.jobNumber ?? order.orderId,
    heldAt: { on: order },
    agents: opts.agents ?? agentsOf(opts.root ?? ROOT) });
  const r = byPrint(order, subject, run, opts.filed);
  // the Account Manager is told of one held matter once
  const told = (x) => x.kind === 'held' && (order.approvals ?? []).some((o) =>
    o.kind === 'held' && o.matter === x.matter && o.seat === x.seat);
  order.approvals = [...(order.approvals ?? []),
    ...r.records.filter((x) => !told(x))];
  if (r.status === 'signed-off') rowsOff(order, [subject]);
  // a ruling met takes its row with it
  rowsOff(order, order.talks.filter((t) => t.acted).map((t) => t.id));
  if (r.status === 'signed-off' && matterOf(matrix, subject)) {
    order.signed = [...new Set([...(order.signed ?? []), subject])];
  }
  return r;
}

/** Why a name given on a command is not a seat. */
export const seatNameProblems = (seat, agents = agentsOf()) =>
  PERSON_WORDS.includes(seat) || !agents.includes(seat)
    ? [`${seat}: not an agent seat (4qp)`] : [];
