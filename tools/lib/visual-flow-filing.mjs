// Files a made document and its records on the order, with the job
// history; an earlier unsigned one is kept aside (LEDGER 4lc).
import { reportBarFaults } from './client-memory-hooks.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { jobDir } from './usage.mjs';
import { receiptFaults } from './social-receipt.mjs';
import { dirOf, json, logEvent, markOf, refuse, rel, uae }
  from './make-util.mjs';
import { trailOf } from './approval-gate.mjs';
import {
  recordProblems, recordsOf,
} from './visual-flow-records.mjs';
import { writeAtomic } from './atomic-write.mjs';

/** Puts the made document and its records on the order; the client's
 * approval, where the row asks for it, leaves the artifact awaiting. */
function filed(order, artifact, made, life, recs, docFile, text) {
  order.records.push(...recs);
  const at = uae(Date.now());
  order.approvals = [...(order.approvals ?? []), ...(made.escalations ?? [])
    .map((e) => ({ ...e, at })), ...recs.filter((r) => r.kind === 'sign-off'
    && r.verdict === 'approved').map((r) => trailOf(artifact, r.role, at,
      markOf(text)))];
  if (life.row.clientApproval === 'none') {
    order.signed.push(artifact);
    return 'signed';
  }
  order.awaiting = [...(order.awaiting ?? []), { artifact,
    version: made.doc.record.envelope.version, since: uae(Date.now()),
    doc: rel(docFile), ...(made.inputs && { inputs: made.inputs }) }];
  return 'awaiting';
}

/** The version a run saved; the first, when a resumed make had none. */
export const refOf = (artifact, run) => `${artifact}-v${run?.version ?? 1}`;

/** Writes the history of the runs in the store's job log. */
export async function logRuns(w, artifact, recs, runs) {
  for (const [i, r] of recs.entries()) {
    const ref = refOf(artifact, runs[i]);
    await logEvent(w, { kind: 'agent', id: r.role },
      r.kind === 'make' ? 'version-saved' : 'sign-off', artifact, ref,
      `${r.role} ${r.kind === 'make' ? 'made' : r.verdict === 'approved'
        ? 'signed off' : 'returned'} ${artifact} (USD `
        + `${r.costUsd.toFixed(4)}), usage job ${w.usageJob}`);
  }
}

/** An unsigned artifact made again (am-4): its filed document, its
 * records and its wait for the client are kept in the order's
 * `superseded` folder, taken off the order, and logged in `remakes`
 * and in the job's history, as `reintake` keeps a superseded intake. */
export async function supersede(w, fileName, order, artifact, docFile) {
  const old = (order.records ?? []).filter((r) => r.artifact === artifact);
  const wait = (order.awaiting ?? []).find((a) => a.artifact === artifact);
  if (old.length === 0 && !wait) return;
  const at = new Date().toISOString();
  const dir = path.join(dirOf(fileName), 'superseded');
  const stem = path.join(dir, `${at.replace(/[:.]/g, '-')}-${artifact}`);
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(docFile)) fs.copyFileSync(docFile, `${stem}.doc.json`);
  writeAtomic(`${stem}.records.json`, json({ records: old,
    awaiting: wait ?? null }));
  order.records = order.records.filter((r) => r.artifact !== artifact);
  order.awaiting = (order.awaiting ?? []).filter((a) =>
    a.artifact !== artifact);
  order.signed = (order.signed ?? []).filter((a) => a !== artifact);
  order.remakes = [...(order.remakes ?? []), { at, artifact,
    version: wait?.version ?? 1, doc: rel(`${stem}.doc.json`),
    records: rel(`${stem}.records.json`) }];
  await logEvent(w, { kind: 'agent', id: 'lead' }, 'version-saved',
    artifact, `${artifact}-v${wait?.version ?? 1}`, `${artifact} made `
    + `again before it was signed off; the earlier one is kept at `
    + rel(`${stem}.doc.json`));
}

/** The monthly report states the bar to beat (client memory). */
export const reportBarProblems = (order, artifact, body) => artifact
  === 'client-report' ? reportBarFaults(order, JSON.stringify(body ?? ''),
    order.clientRecord?.reportPeriod ?? new Date().toISOString()
      .slice(0, 7)) : [];

// a page or design whose calls opened no guide is not shown (4zt)
function unguided(w, artifact, docFile, deps) {
  const at = deps.jobsRoot && w.usageJob
    && jobDir(deps.jobsRoot, w.usageJob);
  return at ? receiptFaults({ dir: at, keepIn: path.dirname(docFile),
    artifact }) : [];
}

/** Files the made document and its records on the order (the same
 * gates `step` applies), the history, and says what is next. */
export async function file(w, fileName, order, artifact, made, life, deps) {
  const docFile = path.join(dirOf(fileName), 'docs', `${artifact}.json`);
  const recs = recordsOf(order, artifact, made.runs, [rel(docFile)]);
  if (made.talks) {
    recs.at(-1).talks = [...recs.at(-1).talks, ...made.talks];
  }
  const bad = [...recordProblems(order, recs, deps.agents),
    ...reportBarProblems(order, artifact, made.doc.record.body),
    ...unguided(w, artifact, docFile, deps)];
  if (bad.length > 0) return refuse(bad.map((b) => `make-gate: ${b}`));
  fs.mkdirSync(path.dirname(docFile), { recursive: true });
  await supersede(w, fileName, order, artifact, docFile);
  const { envelope, body } = made.doc.record;
  // the print is of the signed text itself, never of the file read back
  const text = json({ envelope, body });
  writeAtomic(docFile, text);
  const state = filed(order, artifact, made, life, recs, docFile, text);
  await logRuns(w, artifact, recs, made.runs);
  deps.write(fileName, order);
  for (const r of recs) {
    console.log(`RECORDED ${artifact} ${r.kind} by ${r.role}`
      + `${r.verdict ? ` (${r.verdict})` : ''} (USD ${r.costUsd.toFixed(4)})`);
  }
  console.log(state === 'signed' ? `SIGNED ${artifact}` : `AWAITING `
    + `${artifact}: the client's typed confirming word signs it (signoff `
    + `<order> ${artifact} --typed <word>)`);
}
