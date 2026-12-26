// `approve <order> <subject>` of tools/visual-flow.mjs (LEDGER 4rd): the
// seat the approval matrix names for an artefact or a decision reviews
// it, may send it back, consult or escalate, and every decision is filed
// on the order. No person approves; a name on the command is refused.
import fs from 'node:fs';
import { decideOnOrder, documentMark, documentOf, seatNameProblems,
  signedAlready } from './approval-gate.mjs';
import { loadApprovals, matterOf } from './approvals.mjs';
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

/** Who signed off these very words of a decision this round, else
 * nothing. */
function decidedAlready(order, subject, about) {
  const was = (order.decisions ?? []).findLast((d) => d.subject === subject);
  return was?.status === 'signed-off' && was.about === String(about)
    && was.round === roundOf(order) ? was.by : undefined;
}

export async function approveCommand(file, subject, opts, deps) {
  const order = deps.read(file);
  const matrix = loadApprovals(root);
  const bad = problems(order, subject, opts, matrix, deps);
  if (bad.length > 0) return refuse(bad);
  // the verdict on this very text is on file: it is not bought again
  const by = matrix.decisions?.[subject]
    ? decidedAlready(order, subject, opts.about)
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
    // read after the run: the maker may have changed the text in it
    docMark: () => documentMark(order, subject),
    stopOnReturn: true, prior: priorOf(order, subject),
    save: () => deps.write(file, order),
    now: () => new Date().toISOString() });
  if (matrix.decisions?.[subject]) {
    order.decisions = [...(order.decisions ?? []), { subject,
      status: r.status, by: r.by, about: String(opts.about),
      round: roundOf(order) }];
  }
  deps.write(file, order);
  for (const x of r.records) {
    console.log(`FILED ${x.kind} ${subject} by ${x.seat}`
      + `${x.verdict ? ` (${x.verdict})` : ''}`);
    if (x.kind === 'held') console.error(x.why);
  }
  console.log(`${r.status.toUpperCase()} ${subject} by ${r.by}`);
  if (r.status !== 'signed-off') process.exitCode = 1;
}

export { seatNameProblems };
