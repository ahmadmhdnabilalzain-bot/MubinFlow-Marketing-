// `make` and `signoff` of tools/visual-flow.mjs (LEDGER 4lc, 4jz, 4lm):
// the products a file order needs before its council (a business read,
// the client brief, the website assessment) are made by the agents
// themselves, through the package runner against a product store kept
// beside the order file, and filed on the order the way `step` files a
// record. The client's approval is only ever a typed confirming word.
import fs from 'node:fs';
import path from 'node:path';
import { jobDir, writeOrderId } from './usage.mjs';
import { gateProblems } from './step-gates.mjs';
import { doneProblems } from './step-loop.mjs';
import {
  READ, READ_SIGNER, READ_WRITER, arabicKept, makeProblems,
  readShapeProblems,
  signoffProblems, verdictOf,
} from './make-rules.mjs';
import { makeTodo, returnedOf, sharedOf } from './make-text.mjs';

// the product store and runner load the packages' TypeScript: only
// when a make or a signoff is really asked for
const host = () => import('./make-host.mjs');
const runStep = async (...a) => (await host()).runStep(...a);
const docOf = async (...a) => (await host()).docOf(...a);
const logEvent = async (...a) => (await host()).logEvent(...a);
const approveDoc = async (...a) => (await host()).approveDoc(...a);
const confirmWordOf = async (...a) => (await host()).confirmWordOf(...a);
const openMakeHost = async (...a) => (await host()).openMakeHost(...a);

/** The most runs one `make` spends on a document: its maker, its
 * signer, and two returns (LEDGER 4kf: after two, a person decides). */
export const MAX_RUNS = 6;

const refuse = (list) => {
  for (const b of list) console.log(`REFUSED ${b}`);
  process.exitCode = 1;
};
const uae = (ms) => new Date(ms + 4 * 3600_000).toISOString()
  .replace('Z', '+04:00');
const rel = (p) => path.relative(process.cwd(), p);
const sum = (runs) => runs.reduce((a, r) => a + (r.costUsd ?? 0), 0);
const dirOf = (fileName) => path.dirname(path.resolve(fileName));
const json = (v) => `${JSON.stringify(v, null, 2)}\n`;

/** The row, needs, producer and signer of an artifact (the roster and
 * the lifecycle); null when the lifecycle has no such artifact. */
function lifeOf(artifact, order, deps) {
  if (artifact === READ) return { row: {}, needs: [],
    prod: READ_WRITER, signer: READ_SIGNER };
  let got;
  try { got = deps.needsOf(artifact, order); } catch { return null; }
  const made = JSON.parse(fs.readFileSync(path.join(deps.root,
    'org', 'artifacts.json'), 'utf8')).artifacts
    .find((a) => a.id === artifact);
  return { row: got.row, needs: got.needs, prod: made?.producer,
    signer: made?.signOff };
}

/** The spec of one step for the host: the words are the host's own
 * (`marketingTodoOf`), with the line the artifact adds. */
function specOf(w, base, o) {
  const step = { kind: o.kind, artifact: o.artifact, version: o.version,
    by: o.agent };
  const back = o.returned ?? {};
  return { jobNumber: base.job, period: base.period,
    shared: o.shared ?? base.shared, runsDir: base.runsDir, ...o,
    todo: w.m.marketingTodoOf(step, back.openItems ?? [], back.back,
      o.extra) };
}

/** What comes next for a document: who runs on what, or null when it
 * stands signed (or is kept as a draft, which no one signs). */
function nextOf(doc, life) {
  if (!doc) return { agent: life.prod, kind: 'start', version: 1 };
  const e = doc.record.envelope;
  if (e.status === 'in-review') {
    return { agent: life.signer, kind: 'sign-off', version: e.version };
  }
  return e.status === 'changes-requested' ? { agent: life.prod,
    kind: 'submit', version: e.version } : null;
}

/** One run of the document's loop; the store's state after it. */
async function runOne(w, artifact, life, next, doc, base, deps) {
  const back = next.kind === 'submit'
    ? returnedOf(doc.record.envelope, life.signer) : undefined;
  const from = next.kind === 'start' ? life.needs.filter((n) =>
    n === 'client-brief').map((n) => ({ artifact: n, version: 1 }))
    : [{ artifact, version: next.version }];
  const r = await runStep(w, specOf(w, base, { ...next, artifact,
    builtFrom: from, returned: back, extra: next.kind === 'sign-off'
      ? undefined : makeTodo(artifact) }), deps);
  const after = await docOf(w, artifact);
  return { role: next.agent, kind: next.kind, ...r,
    version: after?.record.envelope.version,
    status: after?.record.envelope.status };
}

const stood = (artifact, at, life, runs) => ({ runs, why: at
  === 'changes-requested' ? `make-returned: ${life.signer} returned `
  + `${artifact} after ${runs.length} runs; a person decides now`
  : `make-not-signed: ${artifact} stands at ${at} in the product store`
  + (at === 'draft' ? ' (kept as a draft, not put in review)' : '') });

/** The maker's runs and the signer's, over the product store; the
 * store's own state decides each (a made document is not made again,
 * so a run that stopped early is carried on, and a document the signer
 * returned is revised by its maker and signed again). */
async function makeDoc(w, artifact, life, base, deps) {
  const runs = [];
  for (;;) {
    const doc = await docOf(w, artifact);
    const at = doc?.record.envelope.status;
    if (at === 'signed-off') return { doc, runs };
    const next = nextOf(doc, life);
    if (!next || runs.length >= MAX_RUNS) {
      return stood(artifact, at, life, runs);
    }
    const r = await runOne(w, artifact, life, next, doc, base, deps);
    runs.push(r);
    if (!r.ok) return { runs, why: `make-run-failed: ${next.agent}: `
      + `${r.why}` };
  }
}

/** The step records of a made document: one for each run, a signer's
 * return as `changes-asked` and the last as `approved`. */
function recordsOf(order, artifact, runs, files) {
  let round = 0;
  let returns = 0;
  return runs.map((r) => {
    const sign = r.kind === 'sign-off';
    if (!sign) round += 1;
    const back = sign && r.status !== 'signed-off';
    const rec = { artifact, role: r.role, kind: sign ? 'sign-off' : 'make',
      model: r.model ?? 'unknown', round, files, findings: 0,
      points: [], returns, decidedBy: null, done: true,
      started: uae(Date.parse(r.run?.startedAt ?? Date.now())),
      finished: uae(Date.parse(r.run?.endedAt ?? Date.now())),
      costUsd: r.costUsd ?? 0, orderFileVersion: order.orderVersion ?? 1,
      ...(sign ? { verdict: back ? 'changes-asked' : 'approved' } : {}) };
    if (back) returns += 1;
    return rec;
  });
}

/** Why the records are refused as `step` would refuse them. */
function recordProblems(order, recs, agents) {
  return recs.flatMap((r) => [...gateProblems(r, { agents,
    orderVersion: order.orderVersion, businessRead: order.businessRead,
    businessVersion: order.businessRead?.version }), ...doneProblems(r)]);
}

/** Puts the made document and its records on the order; the client's
 * approval, where the row asks for it, leaves the artifact awaiting. */
function filed(order, artifact, made, life, recs, docFile) {
  order.records.push(...recs);
  if (life.row.clientApproval === 'none') {
    order.signed.push(artifact);
    return 'signed';
  }
  order.awaiting = [...(order.awaiting ?? []), { artifact,
    version: made.doc.record.envelope.version, since: uae(Date.now()),
    doc: rel(docFile) }];
  return 'awaiting';
}

/** Writes the history of the runs in the store's job log. */
async function logRuns(w, artifact, recs, runs) {
  for (const [i, r] of recs.entries()) {
    const ref = `${artifact}-v${runs[i].version ?? 1}`;
    await logEvent(w, { kind: 'agent', id: r.role },
      r.kind === 'make' ? 'version-saved' : 'sign-off', artifact, ref,
      `${r.role} ${r.kind === 'make' ? 'made' : r.verdict === 'approved'
        ? 'signed off' : 'returned'} ${artifact} (USD `
        + `${r.costUsd.toFixed(4)}), usage job ${w.usageJob}`);
  }
}

/** Files the made document and its records on the order (the same
 * gates `step` applies), the history, and says what is next. */
async function file(w, fileName, order, artifact, made, life, deps) {
  const docFile = path.join(dirOf(fileName), 'docs', `${artifact}.json`);
  const recs = recordsOf(order, artifact, made.runs, [rel(docFile)]);
  const bad = recordProblems(order, recs, deps.agents);
  if (bad.length > 0) return refuse(bad.map((b) => `make-gate: ${b}`));
  fs.mkdirSync(path.dirname(docFile), { recursive: true });
  const { envelope, body } = made.doc.record;
  fs.writeFileSync(docFile, json({ envelope, body }));
  const state = filed(order, artifact, made, life, recs, docFile);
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

/** The strategist writes the business read as its answer (LEDGER 4jz);
 * the draft is kept beside the order. Returns the text, or refuses. */
async function writeRead(w, fileName, base, deps) {
  const r = await runStep(w, specOf(w, base, { agent: READ_WRITER,
    kind: 'start', artifact: 'client-brief', name: 'business-read',
    version: 1, extra: makeTodo(READ) }), deps);
  if (!r.ok) return refuse([`make-run-failed: ${READ_WRITER}: ${r.why}`]);
  const text = r.text.trim();
  const bad = readShapeProblems(text, w.m.marketingStatementsOfRead(text));
  const draft = path.join(dirOf(fileName), 'docs', 'business-read.draft.md');
  fs.mkdirSync(path.dirname(draft), { recursive: true });
  fs.writeFileSync(draft, `${text}\n`);
  return bad.length > 0 ? refuse(bad) : { run: r, text, draft };
}

/** The account manager reads the read against the intake and signs it
 * or returns it (a verdict in its first line). */
async function reviewRead(w, order, got, base, deps) {
  const r = await runStep(w, specOf(w, base, { agent: READ_SIGNER,
    kind: 'start', artifact: 'client-brief', name: 'business-read-review',
    version: 1, shared: sharedOf(order, got.text, true),
    extra: makeTodo('read-review') }), deps);
  if (!r.ok) return refuse([`make-run-failed: ${READ_SIGNER}: ${r.why}`]);
  if (verdictOf(r.text) === 'approved') return r;
  return refuse([`make-read-returned: ${READ_SIGNER} did not sign the `
    + `read: ${r.text.trim().slice(0, 600)}`]);
}

/** The business read: written, signed, and taken by the order where
 * `init --read` puts it. */
async function makeRead(w, fileName, order, base, deps) {
  const got = await writeRead(w, fileName, base, deps);
  if (!got) return;
  const review = await reviewRead(w, order, got, base, deps);
  if (!review) return;
  const target = path.join(dirOf(fileName), 'docs', 'business-read.md');
  fs.renameSync(got.draft, target);
  const costUsd = sum([got.run, review]);
  order.businessRead = { file: rel(target), version: 1,
    writtenBy: READ_WRITER, signedBy: READ_SIGNER, costUsd };
  await logEvent(w, { kind: 'agent', id: READ_SIGNER }, 'sign-off',
    'business-read', 'business-read-v1', `${READ_SIGNER} signed the `
    + `business read written by ${READ_WRITER} (USD ${costUsd.toFixed(4)})`);
  deps.write(fileName, order);
  console.log(`RECORDED business-read by ${READ_WRITER}, signed by `
    + `${READ_SIGNER} (USD ${costUsd.toFixed(4)})`);
}

/** The context every step of a make shares: its job, its words. */
function baseOf(order, opts, deps) {
  const readText = order.businessRead?.file
    && fs.existsSync(order.businessRead.file)
    ? fs.readFileSync(order.businessRead.file, 'utf8') : undefined;
  return { job: opts['job-number'], period: `${new Date().toISOString()
    .slice(0, 10)}-31d`, runsDir: path.join(dirOf(deps.file), 'runs'),
  shared: sharedOf(order, readText) };
}

/** `make <order> <artifact> --job-number n [--name-ar a] [--model m]`. */
export async function makeCommand(fileName, artifact, opts, deps) {
  const order = deps.read(fileName);
  const life = lifeOf(artifact, order, deps);
  const jobsRoot = opts['jobs-root'] ?? process.env.MF_JOBS_ROOT;
  const folder = jobsRoot && opts['job-number']
    ? jobDir(jobsRoot, opts['job-number']) : null;
  const bad = makeProblems(order, artifact, { row: life?.row,
    needs: life?.needs ?? [], jobNumber: opts['job-number'],
    jobFolder: folder, opts });
  if (bad.length > 0) return refuse(bad);
  order.names = { en: opts['name-en'] ?? order.names?.en ?? order.client,
    ar: opts['name-ar'] ?? order.names?.ar };
  if (arabicKept(order.names)) order.names.arKept = true;
  else delete order.names.arKept;
  deps.write(fileName, order);
  if (order.orderId) writeOrderId(folder, order.orderId);
  const d = { ...deps, file: fileName, jobsRoot, model: opts.model };
  const w = await openMakeHost(fileName, order);
  w.usageJob = opts['job-number'];
  try {
    const base = baseOf(order, opts, d);
    if (artifact === READ) return await makeRead(w, fileName, order,
      base, d);
    const made = await makeDoc(w, artifact, life, base, d);
    if (!made.doc) return refuse([made.why]);
    await file(w, fileName, order, artifact, made, life, d);
  } finally { await w.close(); }
}

/** What the client's approval puts on the order: the record, the
 * document file with its approval, the order's lists. */
function signOrder(order, artifact, who, typed, doc) {
  const mark = order.awaiting.find((a) => a.artifact === artifact);
  fs.writeFileSync(path.resolve(mark.doc), json({
    envelope: doc.envelope, body: doc.body }));
  order.records.push({ artifact, role: who.role, kind: 'sign-off',
    verdict: 'approved', typed: typed.trim(), round: 1, done: true,
    at: uae(Date.now()), files: [mark.doc], findings: 0, points: [],
    returns: 0, decidedBy: null, costUsd: 0,
    orderFileVersion: order.orderVersion ?? 1 });
  order.awaiting = order.awaiting.filter((a) => a.artifact !== artifact);
  order.signed.push(artifact);
}

/** `signoff <order> <artifact> --typed <word> [--by name]`: the
 * client's approval, by the typed confirming word alone. */
export async function signoffCommand(fileName, artifact, opts, deps) {
  const order = deps.read(fileName);
  const isWord = await confirmWordOf(order);
  const bad = signoffProblems(order, artifact, opts.typed, opts.by,
    { isWord, agents: deps.agents, ownSite: order.ownSite === true });
  if (bad.length > 0) return refuse(bad);
  const w = await openMakeHost(fileName, order);
  try {
    const who = { name: String(opts.by ?? order.client).slice(0, 80),
      role: order.ownSite ? 'owner' : 'client',
      proof: `typed "${String(opts.typed).trim().slice(0, 40)}" at `
        + `${uae(Date.now())} through the signoff command` };
    const at = order.awaiting.find((a) => a.artifact === artifact);
    const done = await approveDoc(w, artifact, at.version ?? 1, who);
    if (!done.ok) return refuse([`signoff-store: ${done.message}`]);
    const doc = (await docOf(w, artifact, at.version ?? 1)).record;
    signOrder(order, artifact, who, String(opts.typed), doc);
    await logEvent(w, { kind: 'client', id: who.name }, 'client-approval',
      artifact, `${artifact}-v${at.version ?? 1}`, `${who.name} typed `
      + `the confirming word and approved ${artifact}`);
    deps.write(fileName, order);
    console.log(`SIGNED ${artifact} by the ${who.role} (typed word)`);
  } finally { await w.close(); }
}

/** The dispatch of `make` and `signoff` from the flow tool. */
export const makeDispatch = (cmd, fileName, artifact, opts, deps) =>
  (cmd === 'signoff' ? signoffCommand : makeCommand)(fileName, artifact,
    opts, deps);
