// Files one website document: submits it to the product store through
// `artifact_check` and `artifact_submit` (the same gates a seat meets),
// and holds its reviews under 4ua until the owner's recorded lift names
// the sign-off step. Nothing here writes a lift or opens the hold.
import { loopConfig, reviewHeld } from './gen-loop-config.mjs';
import { liftFor } from './review-lift.mjs';
import { docOf, runStep, specOf } from './make-util.mjs';
import { PRODUCER, REVIEWERS, SIGNER } from './site-doc-frame.mjs';
import { ownOf } from './make-text.mjs';
import { taskOf } from './make-host.mjs';
import { usedRows } from './site-used.mjs';

export async function submitBuilt(w, artifact, document, base,
  returned = null, after = 0, ctx = {}) {
  const agent = PRODUCER[artifact];
  // a returned version is answered: the store's `submit` step
  const at = { kind: returned ? 'submit' : 'start',
    version: returned ?? after + 1 };
  const step = { ...at, artifact, by: agent };
  const task = await taskOf(w, specOf(w, base, { agent, artifact, ...at,
    builtFrom: document.envelope.builtFrom }), step);
  const tools = w.tools.forRun({ client: w.client, agent, task, step });
  const input = { as: 'for-review', document };
  const hand = async (given) => {
    const checked = await tools.call('artifact_check', given);
    const faults = checked.output?.faults ?? (checked.ok ? []
      : [checked.message]);
    if (faults.length > 0) return { faults };
    const sent = await tools.call('artifact_submit', given);
    return { faults: sent.ok ? [] : [sent.message ?? 'the submit failed'] };
  };
  // the host names the documents still unsaid: the producer speaks
  const first = await hand(input);
  const got = await usedRows(ctx, w, artifact, agent, first.faults,
    document);
  if (got.hold) return { faults: [got.hold] };
  return got.rows.length > 0 ? hand({ ...input, used: got.rows }) : first;
}

/** Why the reviews of this document wait, naming the entry the lead
 * writes; null when they may run. */
export function holdReason(order, artifact, version, base, deps) {
  const cfg = deps.loop ?? loopConfig();
  if (!reviewHeld(cfg)) return null;
  const step = { kind: 'sign-off', jobNumber: base.job, artifact, version,
    agent: SIGNER[artifact], runsDir: base.runsDir };
  if (liftFor(cfg, step)) return null;
  return `held (4ua): the review and sign-off of ${artifact} v${version} `
    + 'waits for an entry in org/gen-loop.json reviewHold.lifts: '
    + JSON.stringify({ lifted_by: 'owner', order: base.job.replace(
      /^INT-/, ''), artifact, version, agent: SIGNER[artifact] })
    + ' with `ledger`, `words` and `date` quoting the owner';
}

/** The listed reviewers' reviews, those not yet on the document. */
export async function reviewRuns(w, artifact, base, deps) {
  for (const agent of REVIEWERS[artifact] ?? []) {
    const doc = await docOf(w, artifact);
    const e = doc.record.envelope;
    if (e.status !== 'in-review'
      || e.reviews.some((r) => r.by === agent)) continue;
    const r = await runStep(w, specOf(w, base, { agent, kind: 'review',
      artifact, version: e.version, returned: ownOf(e, agent),
      builtFrom: [{ artifact,
        version: e.version }] }), deps);
    if (!r.ok) return `make-run-failed: ${agent}: ${r.why}`;
  }
  return null;
}
