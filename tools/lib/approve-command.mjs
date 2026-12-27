// `approve <order> <subject>` of tools/visual-flow.mjs (LEDGER 4rd): the
// seat the approval matrix names for an artefact or a decision reviews
// it, may send it back, consult or escalate, and every decision is filed
// on the order. No person approves; a name on the command is refused.
import fs from 'node:fs';
import path from 'node:path';
import { decideOnOrder, documentMark, documentOf, seatNameProblems,
  signedAlready } from './approval-gate.mjs';
import { chainOf, loadApprovals, matterOf, seatFor }
  from './approvals.mjs';
import { printOf } from './ask-print.mjs';
import { orderContext } from './order-context.mjs';
import { modelOfSeat } from './talk-say.mjs';
import { startProblems } from './step-loop.mjs';
import { seatAsk } from './approval-seats.mjs';
import { isVisual } from './seat-eyes.mjs';
import { decidedElsewhere, makerOnRecord, namingStep,
  remaker } from './approve-remake.mjs';
import { refuse } from './make-util.mjs';
import { orderLook } from './order-look.mjs';

const root = new URL('../../', import.meta.url).pathname;

/** The text a seat is shown: the filed document of an artefact, or the
 * words given with `--about` for a decision. */
function docText(order, subject, opts) {
  const rec = documentOf(order, subject);
  if (rec) return fs.readFileSync(rec.files[0], 'utf8');
  return String(opts.about ?? '');
}

function problems(order, subject, opts, matrix, deps) {
  const elsewhere = decidedElsewhere(subject);
  if (elsewhere) return [`approve: ${elsewhere}`];
  const art = matterOf(matrix, subject) !== undefined;
  if (!art && !matrix.decisions?.[subject]) {
    return [`approve: ${subject} is neither a matrix artefact nor a `
      + 'decision (org/approvals.json)'];
  }
  const bad = [];
  for (const k of ['by', 'seat', 'owner']) {
    if (opts[k] !== undefined) {
      bad.push(`approve: no --${k}: the matrix names the seat (4rd)`);
    }
  }
  if (art) {
    const { needs } = deps.needsOf(subject, order);
    bad.push(...startProblems(subject, order.signed ?? [], needs)
      .map(namingStep));
    // a ruling on the piece must reach the one who does it
    if (!makerOnRecord(order, subject)) {
      bad.push(`approve: no record of ${subject} names the seat that made `
        + 'it, so a ruling on it would reach nobody');
    }
    // a seat decides on what it is shown, never on an empty page; a
    // visual artefact is shown its pictures (seat-eyes refuses none)
    if (!isVisual(subject) && !docText(order, subject, opts).trim()) {
      bad.push(`approve: ${subject} has no filed document to show the seat`);
    }
  } else if (!String(opts.about ?? '').trim()) {
    bad.push(`approve: ${subject} needs --about "<what is decided>"`);
  }
  return bad;
}

/** The returns an order already holds against a seat on a subject. */
const priorOf = (order, subject) => (seat) => (order.approvals ?? [])
  .filter((a) => a.kind === 'return' && a.artifact === subject
    && a.seat === seat).length;

/** The round the order stands in: what the client has changed so far. */
const roundOf = (order) => (order.amendments?.length ?? 0)
  + (order.adjustments?.length ?? 0);

/** Everything a decision is taken on: its words, the round, the order's
 * context the seats are given and the models they run on. */
const decisionPrint = (order, matrix, subject, about) => printOf(subject,
  String(about), roundOf(order), orderContext(order),
  chainOf(matrix, seatFor(matrix, subject)).map((seat) =>
    modelOfSeat(seat, path.join(root, 'org', 'runtime.json'))));

/** Who signed off a decision on that very print, else nothing. */
function decidedAlready(order, subject, print) {
  const was = (order.decisions ?? []).findLast((d) => d.subject === subject);
  return was?.status === 'signed-off' && was.print === print
    ? was.by : undefined;
}

export async function approveCommand(file, subject, opts, deps) {
  const order = deps.read(file);
  const matrix = loadApprovals(root);
  const bad = problems(order, subject, opts, matrix, deps);
  if (bad.length > 0) return refuse(bad);
  // the verdict on this very text is on file: it is not bought again
  const print = matrix.decisions?.[subject]
    ? decisionPrint(order, matrix, subject, opts.about) : null;
  const by = print
    ? decidedAlready(order, subject, print)
    : signedAlready(order, subject, matrix);
  if (by) return console.log(`SIGNED-OFF ${subject} by ${by} (on file)`);
  // a signature is for one text: a changed one is no longer signed
  if (matterOf(matrix, subject) !== undefined) {
    order.signed = (order.signed ?? []).filter((x) => x !== subject);
  }
  const ask = deps.ask ?? seatAsk({ root, order: file, call: deps.call,
    docOf: () => docText(order, subject, opts),
    look: (artifact) => orderLook(order, artifact) });
  const remake = remaker({ order, subject, ask,
    text: () => docText(order, subject, opts) });
  const r = await decideOnOrder(order, subject, { root, matrix, ask,
    ...remake,
    // the seats are handed the filed document itself
    filed: true,
    stopOnReturn: true, prior: priorOf(order, subject),
    save: () => deps.write(file, order),
    now: () => new Date().toISOString() });
  if (matrix.decisions?.[subject]) {
    order.decisions = [...(order.decisions ?? []), { subject,
      status: r.status, by: r.by, about: String(opts.about), print }];
  }
  deps.write(file, order);
  for (const x of r.records) {
    console.log(`FILED ${x.kind} ${subject} by ${x.seat}`
      + `${x.verdict ? ` (${x.verdict})` : ''}`);
    if (x.kind === 'held') console.error(x.why);
  }
  if (r.why) console.error(r.why);
  console.log(`${r.status.toUpperCase()} ${subject} by ${r.by}`);
  if (r.status !== 'signed-off') process.exitCode = 1;
}

export { seatNameProblems };
