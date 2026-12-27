// `make` of the four documents a website build needs (W-SITE-DOCS):
// website-brief, measurement-plan, arabic-brand-sheet, website-copy.
// Built once, filed once: a restart carries on from the product store
// and the kept seat answers, so nothing is paid twice. A wait (a held
// review, a client's approval) is recorded on the order under `waits`.
import { askItems, asksOf, REASON, reopenStored, staleFile }
  from './site-remake.mjs';
import { oneRowPerMatter } from './site-matters.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { recordMet } from './need-sources.mjs';
import { factsOf, factsProblems, versionsOf } from './site-facts.mjs';
import { builtFromOlder } from './brief-reopen.mjs';
import { websiteBrief } from './site-brief-doc.mjs';
import { measurementPlan } from './site-plan-doc.mjs';
import { arabicSheet } from './site-sheet-doc.mjs';
import { websiteCopy } from './site-copy-doc.mjs';
import { copyReviewProblems } from './copy-review-talk.mjs';
import { returnedCopy } from './site-copy-return.mjs';
import { guardFaults } from './site-guard.mjs';
import { clientWords } from './site-client-words.mjs';
import { revised } from './site-revise.mjs';
import { answerReturns, closeReturns, returnedPoints }
  from './site-return-talk.mjs';
import { siteTalkProblems } from './site-talk.mjs';
import { missingLegal } from './site-legal.mjs';
import { remade, rewritten, ruledOn, unjudged }
  from './site-ruled.mjs';
import { rowOn, rowsOff } from './held-file.mjs';
import { held } from './talk-ruling.mjs';
import { livePageGate } from './site-arabic-gate.mjs';
import { PRODUCER, REVIEWERS, SIGNER } from './site-doc-frame.mjs';
import { holdReason, reviewRuns, submitBuilt } from './site-doc-file.mjs';
import { dirOf, docOf, refuse, uae } from './make-util.mjs';
import { modelOfAgent }
  from './seat-model.mjs';

export const SITE_DOCS = ['website-brief', 'measurement-plan',
  'arabic-brand-sheet', 'website-copy'];

const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const BUILDERS = { 'website-brief': websiteBrief,
  'measurement-plan': measurementPlan, 'arabic-brand-sheet': arabicSheet,
  'website-copy': websiteCopy };

export const seatContext = (order, base, deps) => ({ order, jobNumber: base.job,
  jobsRoot: deps.jobsRoot, ask: deps.ask, seat: deps.seat, file: deps.file,
  loop: deps.loop, save: () => deps.write?.(deps.file, order),
  cacheDir: path.join(dirOf(deps.file), 'docs',
    'site-cache'),
  pageGate: deps.pageGate ?? livePageGate({ root: repo,
    jobNumber: base.job, jobsRoot: deps.jobsRoot,
    brand: order.names?.en }) });

/** The facts with what was asked, each under who asked it. */
export function withAsks(facts, back, order) {
  const from = askItems(back);
  const asks = asksOf(back, order);
  const theirs = asks.filter((_, i) => !from[i].ours);
  const ours = asks.filter((_, i) => from[i].ours);
  return { ...facts, ...(theirs.length && { clientAsks: theirs }),
    ...(ours.length && { ourContactCheckAsks: ours }) };
}

function waits(order, fileName, deps, artifact, why) {
  order.waits = { ...order.waits, [artifact]: why };
  deps.write(fileName, order);
  console.log(`WAITING ${artifact}: ${why}`);
}

/** The document, built and submitted when the store has none, or built
 * again as the next version when its review returned it. */
async function ensureBuilt(w, order, artifact, base, deps, words) {
  const talking = artifact === 'website-copy'
    ? copyReviewProblems(deps.file) : [];
  if (talking.length > 0) return { bad: talking };
  const had = await docOf(w, artifact);
  // returned by a review, by the client or by us: code builds it again
  const e = had?.record.envelope;
  const back = e?.status === 'changes-requested' ? e : null;
  // built from a brief the client has since replaced: built afresh
  const old = !back && builtFromOlder(had, versionsOf(order));
  if (had && !back && !old && !words) return { doc: had };
  let facts = factsOf(order);
  const bad = factsProblems(facts);
  if (bad.length > 0) return { bad };
  if (back) facts = withAsks(facts, back, order);
  const ctx = seatContext(order, base, deps);
  if (words) {
    return ruledBuild(w, order, artifact, { base, ctx, facts, had, words });
  }
  // a returned copy is revised point by point, never written afresh
  let built = back && artifact === 'website-copy'
    ? await returnedCopy(order, facts, had.record, ctx)
    : await BUILDERS[artifact](order, facts, ctx);
  const points = back ? returnedPoints(back) : [];
  if (back) built = await revised(ctx, facts, back, built,
    points.filter((x) => x.kind === 'note'));
  built = { ...built, document: clientWords(built.document) };
  if (old) built.document.envelope.version = e.version + 1;
  const left = guardFaults(order, artifact, built.document,
    facts.pages.filter((p) => missingLegal(facts, p)));
  if (left.length > 0) return { bad: left };
  const { faults } = await submitBuilt(w, artifact, built.document, base,
    back?.version, old ? e.version : 0, ctx);
  if (faults.length > 0) return { bad: faults.map((f) =>
    `make-check: ${f}`) };
  if (back) await answerReturns(ctx, facts, { artifact, points,
    version: built.document.envelope.version, done: built.done });
  return { doc: await docOf(w, artifact) };
}

/** The next version under a ruling; nothing is filed where the writer
 * changed nothing. */
async function ruledBuild(w, order, artifact, { base, ctx, facts, had,
  words }) {
  // a version a run died on goes on to its reading as it stands
  if (unjudged(ruledOn(order, artifact), had.record.envelope.version)) {
    return { doc: had };
  }
  const fresh = await BUILDERS[artifact](order, facts, ctx);
  const body = await rewritten({ ctx, facts, order, record: had.record,
    words });
  if (JSON.stringify(body) === JSON.stringify(had.record.body)) {
    return { bad: [`make-ruled: ${artifact}: the writer changed nothing`] };
  }
  const { version } = had.record.envelope;
  const document = { ...fresh.document, body,
    envelope: { ...fresh.document.envelope, version: version + 1 } };
  const left = guardFaults(order, artifact, document,
    facts.pages.filter((p) => missingLegal(facts, p)));
  if (left.length > 0) return { bad: left };
  const { faults } = await submitBuilt(w, artifact, document, base,
    undefined, version, ctx);
  return faults.length > 0 ? { bad: faults.map((f) => `make-check: ${f}`) }
    : { doc: await docOf(w, artifact) };
}

/** A sign-off writes the signer's open items over the maker's: the
 * maker's (what still waits for the client) are put back. */
async function keepOpen(w, artifact, before, signed) {
  const now = signed.record.envelope;
  const have = new Set((now.openItems ?? []).map((o) => o.item));
  const lost = (before.record.envelope.openItems ?? [])
    .filter((o) => !have.has(o.item));
  const openItems = oneRowPerMatter([...now.openItems ?? [], ...lost]);
  if (JSON.stringify(openItems) === JSON.stringify(now.openItems ?? [])) {
    return signed;
  }
  const put = await w.store.replace(w.client, 'document',
    { ...signed.record, envelope: { ...now, openItems } }, signed.version);
  if (!put.ok) throw new Error(`open items: ${put.message}`);
  return docOf(w, artifact);
}

/** The reviewers' own acts on the answers; the document is filed only
 * when every talk about it is confirmed. */
async function confirmed(order, artifact, doc, base, deps) {
  // a ruled talk this very version answers closes after it
  const answering = ruledOn(order, artifact).map((t) => `talk ${t.id}:`);
  const ctx = seatContext(order, base, deps);
  try {
    await closeReturns(ctx, factsOf(order), artifact, doc.record.envelope);
  } catch (e) {
    return [`make-run-failed: ${artifact}: ${e.message}`];
  }
  const problems = siteTalkProblems(order, artifact)
    .filter((p) => !answering.some((a) => p.startsWith(a)));
  // each held talk files its row, under its own name, for its release
  for (const t of (order.talks ?? []).filter((x) =>
    x.id.startsWith(`${artifact}:`) && held(x))) {
    rowOn(order, { matter: t.id, talk: t.id, order: base.job, seat: t.to,
      why: `${artifact} is held: talk ${t.id} is not confirmed` });
    ctx.save();
  }
  return problems.map((p) => `make-talk: ${p}`);
}

/** Corrected before the client's approval: the waiting version is kept
 * aside, taken off the order (it can no longer be approved) and built
 * again. False when nothing it was built from has changed. */
async function reopened(w, fileName, order, wait, deps, loop) {
  const file = staleFile(fileName, order, wait);
  if (!file) return false;
  await reopenStored(w, wait.artifact, wait.version ?? 1);
  await loop.supersede(w, fileName, order, wait.artifact, file);
  order.remakes.at(-1).why = REASON;
  deps.write(fileName, order);
  console.log(`REMAKE ${wait.artifact}: ${REASON}`);
  return true;
}

const makerRun = (artifact) => ({ role: PRODUCER[artifact], kind: 'make',
  model: artifact === 'website-copy' ? modelOfAgent('copywriter') : 'code',
  version: 1, costUsd: 0, run: { startedAt: new Date().toISOString(),
    endedAt: new Date().toISOString() } });

/** A ruled document the order counts as signed, or holds for the client's
 * approval, is taken off it as a reopened one is: what is made on the
 * ruling is signed, and shown to the client, as a new version. */
async function unsigned(w, fileName, order, artifact, deps, loop) {
  if (!order.signed?.includes(artifact)
    && !order.awaiting?.some((a) => a.artifact === artifact)) return;
  const made = order.records?.findLast((r) => r.artifact === artifact
    && r.kind === 'make')?.files?.[0];
  await loop.supersede(w, fileName, order, artifact,
    made ? path.resolve(made) : '');
  order.remakes.at(-1).why = 'a ruling: it cannot stay as it is';
  deps.write(fileName, order);
  console.log(`REMAKE ${artifact}: a ruling takes its signature back`);
}

/** The talks on `artifact` that hold nothing as they now stand. */
const notHeld = (order, artifact) => (order.talks ?? []).filter((t) =>
  (t.id.startsWith(`hand-over/${artifact}@`)
    || t.id.startsWith(`${artifact}:`)) && !held(t)).map((t) => t.id);

/** `loop`: { makeDoc, file } of visual-flow-make, passed to keep one
 * copy of the signer's loop and of the filing gates. */
export async function makeSiteDoc(w, fileName, order, life, base, deps,
  loop) {
  const { artifact } = life;
  const make = (words) => makeOne(w, fileName, order, life, base, deps,
    loop, words);
  // a row stands only while its talk is held, so a later hold is told
  const clear = () => {
    if (rowsOff(order, notHeld(order, artifact))) {
      deps.write(fileName, order);
    }
  };
  clear();
  const due = ruledOn(order, artifact);
  if (due.length === 0 || !await docOf(w, artifact)) return make();
  await unsigned(w, fileName, order, artifact, deps, loop);
  const { made, left, why: failed } = await remade({
    ctx: seatContext(order, base, deps),
    due, read: async (v) => (await docOf(w, artifact, v)).record, make });
  clear();
  const [first] = left;
  const [open] = siteTalkProblems(order, artifact);
  if (!first) return open ? refuse([`make-talk: ${open}`]) : made;
  const why = `make-ruled: ${artifact} is held: ${first.to} has not met `
    + `the ruling on talk ${first.id}${failed ? ` (${failed})` : ''}`;
  // a try still left: the next run takes it, nobody is told yet
  if (held(first)) {
    rowOn(order, { matter: first.id, talk: first.id, order: base.job,
      seat: first.to, why });
  }
  waits(order, fileName, deps, artifact, why);
  return refuse([why]);
}

async function makeOne(w, fileName, order, life, base, deps, loop, words) {
  const { artifact } = life;
  // a wait of an earlier run is not this run's
  if (order.waits) delete order.waits[artifact];
  const wait = order.awaiting?.find((a) => a.artifact === artifact);
  if (wait && !await reopened(w, fileName, order, wait, deps, loop)) {
    return waits(order, fileName, deps, artifact,
      'the client has not yet approved it on their page');
  }
  recordMet(order, artifact, life.needs, uae(Date.now()));
  let got;
  try {
    got = await ensureBuilt(w, order, artifact, base, deps, words);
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
  const doc = await keepOpen(w, artifact, got.doc, made.doc);
  const unread = (REVIEWERS[artifact] ?? []).filter((by) =>
    !doc.record.envelope.reviews.some((r) => r.by === by));
  if (unread.length) {
    return refuse([`make-unreviewed: ${artifact}: ${unread.join(', ')} `
      + 'recorded no review of this version; nothing is filed']);
  }
  const talked = await confirmed(order, artifact, doc, base, deps);
  if (talked.length) return refuse(talked);
  await loop.file(w, fileName, order, artifact, { ...made, doc,
    runs: [makerRun(artifact), ...made.runs] }, life, deps);
}
