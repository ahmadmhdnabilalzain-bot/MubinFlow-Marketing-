// `make` of the four documents a website build needs (W-SITE-DOCS):
// website-brief, measurement-plan, arabic-brand-sheet, website-copy.
// Built once, filed once: a restart carries on from the product store
// and the kept seat answers, so nothing is paid twice. A wait (a held
// review, a client's approval) is recorded on the order under `waits`.
import fs from 'node:fs';
import path from 'node:path';
import { recordMet } from './need-sources.mjs';
import { factsOf, factsProblems } from './site-facts.mjs';
import { websiteBrief } from './site-brief-doc.mjs';
import { measurementPlan } from './site-plan-doc.mjs';
import { arabicSheet } from './site-sheet-doc.mjs';
import { websiteCopy } from './site-copy-doc.mjs';
import { livePageGate } from './site-arabic-gate.mjs';
import { PRODUCER, SIGNER } from './site-doc-frame.mjs';
import { holdReason, reviewRuns, submitBuilt } from './site-doc-file.mjs';
import { approveDoc, dirOf, docOf, refuse, rel, uae }
  from './make-util.mjs';

export const SITE_DOCS = ['website-brief', 'measurement-plan',
  'arabic-brand-sheet', 'website-copy'];

const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const BUILDERS = { 'website-brief': websiteBrief,
  'measurement-plan': measurementPlan, 'arabic-brand-sheet': arabicSheet,
  'website-copy': websiteCopy };

const seatContext = (order, base, deps) => ({ order, jobNumber: base.job,
  jobsRoot: deps.jobsRoot, ask: deps.ask, seat: deps.seat,
  loop: deps.loop, cacheDir: path.join(dirOf(deps.file), 'docs',
    'site-cache'),
  pageGate: deps.pageGate ?? livePageGate({ root: repo,
    jobNumber: base.job, jobsRoot: deps.jobsRoot,
    brand: order.names?.en }) });

function waits(order, fileName, deps, artifact, why) {
  order.waits = { ...order.waits, [artifact]: why };
  deps.write(fileName, order);
  console.log(`WAITING ${artifact}: ${why}`);
}

/** The document, built and submitted when the store has none. */
async function ensureBuilt(w, order, artifact, base, deps) {
  const had = await docOf(w, artifact);
  if (had) return { doc: had };
  const facts = factsOf(order);
  const bad = factsProblems(facts);
  if (bad.length > 0) return { bad };
  const built = await BUILDERS[artifact](order, facts,
    seatContext(order, base, deps));
  const { faults } = await submitBuilt(w, artifact, built.document, base);
  if (faults.length > 0) return { bad: faults.map((f) =>
    `make-check: ${f}`) };
  if (built.newFacts) order.newFacts = { ...order.newFacts,
    [artifact]: built.newFacts };
  return { doc: await docOf(w, artifact) };
}

/** A client approval carried from the signed brief: only when the
 * document says nothing the client has not signed. */
async function carry(w, fileName, order, artifact, deps) {
  if (artifact !== 'website-brief'
    || order.newFacts?.[artifact]?.length !== 0) return;
  const from = order.records.findLast((r) => r.artifact === 'client-brief'
    && r.kind === 'sign-off' && ['client', 'owner'].includes(r.role));
  if (!from) return;
  const done = await approveDoc(w, artifact, 1, { name: order.client,
    role: from.role, proof: `carried from the signed client brief of ${
      from.at}` });
  if (!done.ok) return refuse([`signoff-store: ${done.message}`]);
  order.records.push({ ...from, artifact, carriedFrom: from.at,
    at: uae(Date.now()), files: [`docs/${artifact}.json`] });
  order.awaiting = order.awaiting.filter((a) => a.artifact !== artifact);
  order.signed.push(artifact);
  deps.write(fileName, order);
  console.log(`CARRIED ${artifact}: client approval from the signed brief`);
}

const makerRun = (artifact) => ({ role: PRODUCER[artifact], kind: 'make',
  model: artifact === 'website-copy' ? 'claude-sonnet-5-5' : 'code',
  version: 1, costUsd: 0, run: { startedAt: new Date().toISOString(),
    endedAt: new Date().toISOString() } });

/** `loop`: { makeDoc, file } of visual-flow-make, passed to keep one
 * copy of the signer's loop and of the filing gates. */
export async function makeSiteDoc(w, fileName, order, life, base, deps,
  loop) {
  const artifact = life.artifact;
  if (order.awaiting?.some((a) => a.artifact === artifact)) {
    return waits(order, fileName, deps, artifact,
      'the client has not yet approved it on their page');
  }
  recordMet(order, artifact, life.needs, uae(Date.now()));
  let got;
  try {
    got = await ensureBuilt(w, order, artifact, base, deps);
  } catch (e) {
    // a died or held seat: the answers kept so far are not paid again
    return refuse([`make-run-failed: ${artifact}: ${e.message}`]);
  }
  if (got.bad) return refuse(got.bad);
  const version = got.doc.record.envelope.version;
  const held = holdReason(order, artifact, version, base, deps);
  if (held) return waits(order, fileName, deps, artifact, held);
  const why = await reviewRuns(w, artifact, base, deps);
  if (why) return refuse([why]);
  const made = await loop.makeDoc(w, artifact, { ...life,
    signer: SIGNER[artifact] }, base, deps);
  if (!made.doc) return refuse([made.why]);
  if (order.waits) delete order.waits[artifact];
  await loop.file(w, fileName, order, artifact, { ...made,
    runs: [makerRun(artifact), ...made.runs] }, life, deps);
  await carry(w, fileName, order, artifact, deps);
}
