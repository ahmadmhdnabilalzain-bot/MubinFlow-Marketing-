// `make` and `signoff` of tools/visual-flow.mjs (LEDGER 4lc, 4jz, 4lm):
// the products a file order needs before its council (a business read,
// the client brief, the website assessment) are made by the agents
// themselves, through the package runner against a product store kept
// beside the order file, and filed on the order the way `step` files a
// record. The client's approval is only ever a typed confirming word.
import { withOrderFile } from './sector-bar-door.mjs';
import { onCardPath } from './card-path.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { jobDir, writeOrderId } from './usage.mjs';
import { draftSay } from './draft-say.mjs';
import { premake } from './pre-make.mjs';
import { holdFor, unreadFaults } from './needed-file.mjs';
import { against } from './talk-ruling.mjs';
import {
  READ, READ_SIGNER, READ_WRITER, arabicKept, filedVersion, makeProblems,
} from './make-rules.mjs';
import {
  CHECK_FIRST, makeTodo, ownOf, returnedOf, sharedOf,
} from './make-text.mjs';
import { gateBrief } from './gate-rules.mjs';
import { makeRead } from './make-read.mjs';
import { limitsOf } from './spend-rule.mjs';
import { signoffCommand } from './make-signoff.mjs';
import {
  MAX_RUNS, dirOf, docOf, openMakeHost, outOfStep, refuse, runStep, specOf,
} from './make-util.mjs';
import { gateFaults } from './gate-rules.mjs';
import { makeConcept } from './make-concept-run.mjs';
import { makeTalks } from './make-talk.mjs';
import { councilOf } from './make-concept-council.mjs';
import { makePreview } from './make-preview.mjs';
import { guidelinesOf } from './website-steps.mjs';
import { escalation, heldWhy } from './make-escalate.mjs';
import { readHeard, secondRead, secondReader, takeUpRead }
  from './second-read.mjs';
import { makeSiteDoc, SITE_DOCS } from './make-site-docs.mjs';
import { signedWithSources, unmetLines } from './need-sources.mjs';
<<<<<<< HEAD
import { inRuleStep } from './rule-binding.mjs';
import { supersede, file } from './visual-flow-filing.mjs';
import { againOf, inputsOf, waitsForClient } from './make-waits.mjs';
||||||| merged common ancestors
import { documentMark, trailOf } from './approval-gate.mjs';
import { inRuleStep } from './rule-binding.mjs';
=======
import { documentMark, trailOf } from './approval-gate.mjs';
>>>>>>> origin/claude/w-fourth-join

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
    signer: made?.signOff, after: filedVersion(order, artifact) };
}

/** What comes next for a document: who runs on what, or null when it
 * stands signed (or is kept as a draft, which no one signs). */
function nextOf(doc, life) {
  if (!doc) return { agent: life.prod, kind: 'start',
    version: (life.after ?? 0) + 1 };
  const e = doc.record.envelope;
  if (e.status === 'in-review') {
    return { agent: life.signer, kind: 'sign-off', version: e.version };
  }
  return e.status === 'changes-requested' ? { agent: life.prod,
    kind: 'submit', version: e.version } : null;
}

/** A maker's task for a made document (am-40): its own words and the
 * check-first rule, which every maker the host holds to a clean check
 * is told. The gates themselves go in the shared material (`gated`):
 * the task's words are cut at 2000 characters, and what is cut is the
 * reviewers' words that the revision is for. */
export const docTodo = (artifact) => {
  const t = makeTodo(artifact);
  return t.includes(CHECK_FIRST) ? t : t + CHECK_FIRST;
};

/** The shared material of a made document's step with the gates its
 * maker meets, printed from the gate code (am-39). */
export const gated = (shared, artifact, order) => `${shared}\n\n${
  gateBrief(artifact, { order }, 'maker')}`;

/** One run of the document's loop; the store's state after it. */
export async function runOne(w, artifact, life, next, doc, base, deps) {
  const back = next.fix ? { openItems: [], back: { status:
    'changes-requested', by: [], notes: next.fix, blocking: [] } }
    : next.kind === 'submit'
      ? returnedOf(doc.record.envelope, life.signer)
      : ['sign-off', 'review'].includes(next.kind)
        ? ownOf(doc.record.envelope, next.agent) : undefined;
  const from = next.builtFrom ?? (next.kind === 'start'
    ? life.needs.filter((n) => n === 'client-brief').map((n) =>
      ({ artifact: n, version: 1 })) : [{ artifact, version: next.version }]);
  const { fix: _fix, builtFrom: _b, extra: _x, shared: _s, ...step } = next;
  const r = await runStep(w, specOf(w, base, { ...step, artifact,
    shared: next.extra === undefined && next.kind !== 'sign-off'
      ? gated(next.shared ?? base.shared, artifact, base.order)
      : next.shared ?? base.shared,
    builtFrom: from, returned: back, extra: next.kind === 'sign-off'
      ? undefined : next.extra ?? docTodo(artifact) }), deps);
  const after = await docOf(w, artifact);
  return { role: next.agent, kind: next.kind, ...r,
    version: after?.record.envelope.version,
    status: after?.record.envelope.status };
}

/** `shared` with the manager's words whole: a task is cut at 2,000. */
export const ruledShared = (shared, words) => `${shared}\n\n`
  + `--- the manager ruled on this document, do all of it ---\n${words}`;

/** The maker's run on a ruling, as the next version of the document. */
const remakeOn = (w, artifact, base, deps, now) => ({
  work: async () => (await docOf(w, artifact))?.record.body,
  make: async (words) => {
    const doc = await docOf(w, artifact);
    const { life, runs } = now();
    const next = { agent: life.prod, kind: 'start',
      version: doc.record.envelope.version + 1,
      shared: ruledShared(base.shared, words) };
    const r = await runOne(w, artifact, life, next, doc, base, deps);
    runs.push(r);
    if (!r.ok) throw new Error(`${life.prod}: ${r.why}`);
  } });

const stood = (artifact, at, life, runs) => ({ runs, why: at
  === 'changes-requested' ? heldWhy(artifact, life.signer, runs.length)
  : `make-not-signed: ${artifact} stands at ${at} in the product store`
  + (at === 'draft' ? ' (kept as a draft, not put in review)' : '') });

/** A made document the signer has not yet seen, as it stands: the
 * newest version filed after the order's own (a remake starts a new
 * version; the old one is kept, never taken for the new). */
export const currentOf = (doc, life) => doc && doc.record.envelope.version
  > (life.after ?? 0) ? doc : undefined;

const readAgain = (artifact, life, doc, base, deps) => {
  const { back } = returnedOf(doc.record.envelope, life.signer);
  return secondRead({ artifact, life, doc, base, deps,
    reasons: [...back.notes, ...back.blocking] });
};

/** The maker's fix of the returned version, so its returns stay with it
 * and the second reader may decide on what comes of it. */
const fixOn = (w, artifact, base, deps, now) => async (words) => {
  const doc = await docOf(w, artifact);
  const { life, runs } = now();
  const r = await runOne(w, artifact, life, { agent: life.prod,
    kind: 'submit', version: doc.record.envelope.version, fix: [words] },
  doc, base, deps);
  runs.push(r);
  if (!r.ok) throw new Error(`${life.prod}: ${r.why}`);
};

const takenUp = (w, artifact, remake, base, deps, now) => deps.talkAsk
  ? takeUpRead(base.order, artifact, { work: remake.work,
    make: fixOn(w, artifact, base, deps, now) }, async (i) => deps.talkAsk(i,
    JSON.stringify(await remake.work())),
  () => deps.write(deps.file, base.order))
  : undefined;

/** The maker's runs and the signer's, over the product store; the
 * store's own state decides each (a made document is not made again,
 * so a run that stopped early is carried on, and a document the signer
 * returned is revised by its maker and signed again). */
export async function makeDoc(w, artifact, first, base, deps) {
  const runs = [];
  const escalations = [];
  let life = { ...first, artifact };
  let revised = false;
  let returns = 0;
  let limit = MAX_RUNS;
  let raised = false;
  const talk = makeTalks(w, artifact, life.prod, base, deps);
  const remake = remakeOn(w, artifact, base, deps, () => ({ life, runs }));
  talk.remakes(remake);
  // the maker's `artifact_check` runs the gates applied below (am-40)
  w.gates?.set(artifact, (body) => gateFaults(artifact, { m: w.m,
    order: base.order, body }));
  const unmet = await talk.finish()
    ?? await takenUp(w, artifact, remake, base, deps,
      () => ({ life, runs }));
  if (unmet) return { runs, why: unmet };
  const reader = secondReader(base.order, artifact);
  if (reader) life = { ...life, signer: reader };
  for (;;) {
    const doc = currentOf(await docOf(w, artifact), life);
    const at = doc?.record.envelope.status;
    if (at === 'signed-off') {
      const why = await talk.end(doc);
      if (why) {
        talk.keepRuns(runs);
        return { runs, why };
      }
      // a version made on a ruling is signed like any other
      if ((await docOf(w, artifact))?.record.envelope.version
        !== doc.record.envelope.version) {
        limit += 2;
        continue;
      }
      return { doc, runs: [...talk.takeRuns(), ...runs], escalations,
        talks: talk.talks };
    }
    let next = nextOf(doc, life);
    const up = next?.kind === 'sign-off'
      && escalation(deps.root, life, returns);
    if (up?.signer) {
      life = { ...life, signer: up.signer };
      escalations.push(up.filed);
      returns = 0;
      next = nextOf(doc, life);
    }
    if (next?.kind === 'sign-off') {
      // LEDGER 4pt (am-4, am-5): the signer sees no document that is
      // out of step with the record or speaks of the agent's tools
      const bad = gateFaults(artifact, { m: w.m, order: base.order,
        body: doc.record.body });
      if (bad.length > 0 && revised) return outOfStep(artifact, bad, runs);
      if (bad.length > 0) {
        revised = true;
        next = { agent: life.prod, kind: 'submit', fix: bad,
          version: doc.record.envelope.version };
      }
    }
    if (!next || runs.length >= limit) {
      if (at !== 'changes-requested') {
        return stood(artifact, at, life, runs);
      }
      const read = deps.secondRead
        ? await readAgain(artifact, life, doc, base, deps)
        : stood(artifact, at, life, runs);
      if (read.next) {
        // one remake and one reading by the same signer, at the same bar
        next = read.next;
      } else {
        // the client is asked: a remake is still owed, nothing is ruled
        if (read.why.startsWith('make-asks-client:')) {
          return { runs, why: read.why };
        }
        // our own rounds are spent: the open talks are ruled, and the
        // ruler of the signer's talk reads one more version, once; never
        // after a second stop, which is final
        const up = raised ? {} : await talk.spent(life.signer, doc);
        if (!up.ruler || read.why.startsWith('make-second-stop:')) {
          // a second stop is final and says so, whatever was ruled
          return { runs, why: read.why.startsWith('make-second-stop:')
            ? read.why : up.why ?? read.why };
        }
        raised = true;
        life = { ...life, signer: up.ruler };
        next = nextOf(doc, life);
      }
      limit = runs.length + 2;
      returns = 0;
    }
    const r = await runOne(w, artifact, life, next, doc, base, deps);
    runs.push(r);
    if (next.kind === 'sign-off' && r.status === 'signed-off') {
      talk.signedBy(next.agent, r.text);
    }
    if (next.kind === 'sign-off' && r.status === 'changes-requested') {
      const why = await talk.returnedBy(next.agent);
      if (why) return { runs, why };
      // after three rounds the ruling's seat reads the next version
      if (talk.ruler()) {
        life = { ...life, signer: talk.ruler() };
        returns = 0;
        limit += 2;
      } else returns += 1;
    }
    // a lifted review is one review: a return is reported, not reworked
    if (r.loop?.ownerLift && r.status === 'changes-requested') {
      return { runs, why: `make-lift-spent: ${next.agent} returned `
        + `${artifact}; the owner's lift (${r.loop.ownerLift.ledger}) `
        + 'covers one review' };
    }
    if (next.kind === 'sign-off') {
      // the signer is asked over the document it has just read
      const text = JSON.stringify((await docOf(w, artifact))?.record.body);
      const heard = await readHeard(base.order, artifact, life.signer,
        undefined, deps.talkAsk && ((i) => deps.talkAsk(i, text)),
        () => deps.write(deps.file, base.order));
      if (heard) deps.write(deps.file, base.order);
    }
    if (!r.ok) return { runs, why: `make-run-failed: ${next.agent}: `
      + `${r.why}` };
  }
}

<<<<<<< HEAD
||||||| merged common ancestors
/** The step records of a made document: one for each run, a signer's
 * return as `changes-asked` and the last as `approved`. */
/** A run's time; now, when it names none. */
const timeOf = (at) => uae(at ? Date.parse(at) : Date.now());

/** The talks on `artifact` the order keeps confirmed: a record names
 * them. An open one stays on the order, which holds the approval. */
const talksOn = (order, artifact) => (order.talks ?? []).filter((t) =>
  t.state === 'confirmed' && t.id.split(':')[1] === artifact);

function recordsOf(order, artifact, runs, files) {
  const talks = talksOn(order, artifact);
  let round = 0;
  let returns = 0;
  return runs.map((r) => {
    const sign = r.kind === 'sign-off';
    if (!sign) round += 1;
    const back = sign && r.status !== 'signed-off';
    const rec = { artifact, role: r.role, kind: sign ? 'sign-off' : 'make',
      model: r.model ?? 'unknown', round, files, findings: 0,
      points: [], talks, returns, done: true,
      decidedBy: sign ? r.role : null,
      started: timeOf(r.run?.startedAt),
      finished: timeOf(r.run?.endedAt),
      costUsd: r.costUsd ?? 0, orderFileVersion: order.orderVersion ?? 1,
      ...(sign ? { verdict: back ? 'changes-asked' : 'approved' } : {}),
      ...(r.loop?.ownerLift ? { ownerLift: r.loop.ownerLift } : {}) };
    if (back) returns += 1;
    return rec;
  });
}

/** The director's sign-off of a made document its review approved: the
 * make loop's own sign-off record (LEDGER 4ld). */
export function directorSignOff(order, made, { version, model }) {
  const [rec] = recordsOf(order, made.artifact, [{ role: made.role,
    kind: 'sign-off', status: 'signed-off', model }], made.files);
  return { ...rec, round: made.round, version,
    reviewFile: made.reviewFile, reviewFiles: made.reviewFiles };
}

/** Why the records are refused as `step` would refuse them. */
export function recordProblems(order, recs, agents) {
  return recs.flatMap((r) => [...gateProblems(r, { agents,
    orderVersion: order.orderVersion, businessRead: order.businessRead,
    businessVersion: order.businessRead?.version,
    cardPicked: Boolean(order.ownerPick?.card) }), ...doneProblems(r)]);
}

/** Puts the made document and its records on the order; the client's
 * approval, where the row asks for it, leaves the artifact awaiting. */
function filed(order, artifact, made, life, recs, docFile) {
  order.records.push(...recs);
  const at = uae(Date.now());
  order.approvals = [...(order.approvals ?? []), ...(made.escalations ?? [])
    .map((e) => ({ ...e, at })), ...recs.filter((r) => r.kind === 'sign-off'
    && r.verdict === 'approved').map((r) => trailOf(artifact, r.role, at,
      documentMark(order, artifact)))];
  if (life.row.clientApproval === 'none') {
    order.signed.push(artifact);
    return 'signed';
  }
  order.awaiting = [...(order.awaiting ?? []), { artifact,
    version: made.doc.record.envelope.version, since: uae(Date.now()),
    doc: rel(docFile) }];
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
  fs.writeFileSync(`${stem}.records.json`, json({ records: old,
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

=======
/** The step records of a made document: one for each run, a signer's
 * return as `changes-asked` and the last as `approved`. */
/** A run's time; now, when it names none. */
const timeOf = (at) => uae(at ? Date.parse(at) : Date.now());

/** The talks on `artifact` the order keeps confirmed: a record names
 * them. An open one stays on the order, which holds the approval. */
const talksOn = (order, artifact) => (order.talks ?? []).filter((t) =>
  t.state === 'confirmed' && t.id.split(':')[1] === artifact);

function recordsOf(order, artifact, runs, files) {
  const talks = talksOn(order, artifact);
  let round = 0;
  let returns = 0;
  return runs.map((r) => {
    const sign = r.kind === 'sign-off';
    if (!sign) round += 1;
    const back = sign && r.status !== 'signed-off';
    const rec = { artifact, role: r.role, kind: sign ? 'sign-off' : 'make',
      model: r.model ?? 'unknown', round, files, findings: 0,
      points: [], talks, returns, done: true,
      decidedBy: sign ? r.role : null,
      started: timeOf(r.run?.startedAt),
      finished: timeOf(r.run?.endedAt),
      costUsd: r.costUsd ?? 0, orderFileVersion: order.orderVersion ?? 1,
      ...(sign ? { verdict: back ? 'changes-asked' : 'approved' } : {}),
      ...(r.loop?.ownerLift ? { ownerLift: r.loop.ownerLift } : {}) };
    if (back) returns += 1;
    return rec;
  });
}

/** The director's sign-off of a made document its review approved: the
 * make loop's own sign-off record (LEDGER 4ld). */
export function directorSignOff(order, made, { version, model }) {
  const [rec] = recordsOf(order, made.artifact, [{ role: made.role,
    kind: 'sign-off', status: 'signed-off', model }], made.files);
  return { ...rec, round: made.round, version,
    reviewFile: made.reviewFile, reviewFiles: made.reviewFiles };
}

/** Why the records are refused as `step` would refuse them. */
export function recordProblems(order, recs, agents) {
  return recs.flatMap((r) => [...gateProblems(r, { agents,
    orderVersion: order.orderVersion, businessRead: order.businessRead,
    businessVersion: order.businessRead?.version,
    cardPicked: Boolean(order.ownerPick?.card) }), ...doneProblems(r)]);
}

/** Puts the made document and its records on the order; the client's
 * approval, where the row asks for it, leaves the artifact awaiting. */
function filed(order, artifact, made, life, recs, docFile) {
  order.records.push(...recs);
  const at = uae(Date.now());
  order.approvals = [...(order.approvals ?? []), ...(made.escalations ?? [])
    .map((e) => ({ ...e, at })), ...recs.filter((r) => r.kind === 'sign-off'
    && r.verdict === 'approved').map((r) => trailOf(artifact, r.role, at,
      documentMark(order, artifact)))];
  if (life.row.clientApproval === 'none') {
    order.signed.push(artifact);
    return 'signed';
  }
  order.awaiting = [...(order.awaiting ?? []), { artifact,
    version: made.doc.record.envelope.version, since: uae(Date.now()),
    doc: rel(docFile) }];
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
  fs.writeFileSync(`${stem}.records.json`, json({ records: old,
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
    ];
  if (bad.length > 0) return refuse(bad.map((b) => `make-gate: ${b}`));
  fs.mkdirSync(path.dirname(docFile), { recursive: true });
  await supersede(w, fileName, order, artifact, docFile);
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

>>>>>>> origin/claude/w-fourth-join
/** The context every step of a make shares: its job, its words. */
function baseOf(order, opts, deps, artifact) {
  const readText = artifact !== READ && order.businessRead?.file
    && fs.existsSync(order.businessRead.file)
    ? fs.readFileSync(order.businessRead.file, 'utf8') : undefined;
  return { job: opts['job-number'], period: `${new Date().toISOString()
    .slice(0, 10)}-31d`, runsDir: path.join(dirOf(deps.file), 'runs'),
  shared: sharedOf(order, readText), order };
}

/** `make <order> <artifact> --job-number n [--name-ar a] [--model m]`. */
export async function makeCommand(fileName, artifact, opts, deps) {
  // the pre-make gate (4tp, 4tr): before the order is read or a model asked
  const gate = premake({ kind: artifact, madeBy: 'agent-flow', inputs: [],
    prompt: '', checklist: guidelinesOf(deps.premake).files },
  { config: deps.premake });
  if (gate.length) return refuse(gate.map((r) => `${r.rule}: ${r.why}`));
  const order = deps.read(fileName);
  // nothing is judged, or paid for, on a file that cannot be read
  // the read's own make writes it anew: it does not wait on itself
  const unread = holdFor(fileName, opts['job-number'], unreadFaults(
    artifact === READ ? { ...order, businessRead: undefined } : order));
  if (unread.length) return refuse(unread);
  const life = lifeOf(artifact, order, deps);
  const jobsRoot = opts['jobs-root'] ?? process.env.MF_JOBS_ROOT;
  const folder = jobsRoot && opts['job-number']
    ? jobDir(jobsRoot, opts['job-number']) : null;
  // a card order's pictures are filled by code: no maker, no call
  if (artifact === 'website-concept-pictures' && onCardPath(order)) {
    return makeCardPictures(fileName);
  }
  const council = artifact === 'website-concept'
    ? await councilOf(order, opts) : undefined;
  const bad = makeProblems(order, artifact, { row: life?.row,
    needs: life?.needs ?? [], jobNumber: opts['job-number'],
    jobFolder: folder, opts, file: fileName, signed: council?.signed
      ?? (SITE_DOCS.includes(artifact)
        ? signedWithSources(order, life?.needs ?? [], life?.row)
        : undefined),
    extra: council?.problems ?? (SITE_DOCS.includes(artifact)
      ? unmetLines(order, artifact, life?.needs ?? []) : undefined) });
  if (bad.length > 0) return refuse(bad);
  const why = againOf(opts);
  if (why === null) {
    return refuse(['again-empty: --again needs the reason, in words']);
  }
  // the website documents and concept steps keep their own remake rules
  const plain = !SITE_DOCS.includes(artifact)
    && !['website-concept', 'concept-preview'].includes(artifact);
  const inputs = plain ? inputsOf(order, deps.premake) : undefined;
  const stands = () => against(order.talks, `${artifact}@${life?.after}`)
    .length === 0;
  if (plain && !why && waitsForClient(order, artifact, inputs, stands())) {
    console.log(`${artifact} waits for the client: it is not made again`);
    return;
  }
  const unheard = await draftSay({ file: fileName, artifact, jobsRoot,
    jobNumber: opts['job-number'], seat: deps.seat });
  if (unheard) return refuse([unheard]);
  // the say writes the file itself: its talks and held rows stand
  ({ talks: order.talks, approvals: order.approvals }
    = deps.read(fileName));
  order.names = { en: opts['name-en'] ?? order.names?.en ?? order.client,
    ar: opts['name-ar'] ?? order.names?.ar };
  if (arabicKept(order.names)) order.names.arKept = true;
  else delete order.names.arKept;
  deps.write(fileName, order);
  if (order.orderId) writeOrderId(folder, order.orderId);
  const d = { ...deps, file: fileName, jobsRoot, model: opts.model,
    limits: deps.limits ?? limitsOf(order) };
  const w = await openMakeHost(fileName, order);
  w.usageJob = opts['job-number'];
  try {
    const base = baseOf(order, opts, d, artifact);
    const refused = against(order.talks, `${artifact}@${life?.after}`);
    if (refused.length) {
      base.shared += '\n\nThe version on file does not stand. Answer this '
        + `in the new version:\n${refused.join('\n')}`;
    }
    if (artifact === READ) return await makeRead(w, fileName, order,
      base, d);
    if (artifact === 'website-concept') {
      return await makeConcept(w, fileName, order, life, base,
        d, council);
    }
    if (artifact === 'concept-preview') {
      return await makePreview(w, fileName, order, life, { ...d, opts });
    }
    if (SITE_DOCS.includes(artifact)) {
      return await makeSiteDoc(w, fileName, order, { ...life,
        artifact }, base, d, { makeDoc, file, supersede });
    }
    const made = await makeDoc(w, artifact, life, base, d);
    if (!made.doc) return refuse([made.why]);
    await file(w, fileName, order, artifact, { ...made, inputs }, life, d);
    if (why && order.remakes?.length) {
      order.remakes.at(-1).why = why;
      d.write(fileName, order);
    }
  } finally { await w.close(); }
}

async function makeCardPictures(file) {
  const { fillCardPictures } = await import('./card-concept-pictures.mjs');
  const r = await fillCardPictures(file);
  if (!r.ok) return refuse([r.message]);
  console.log(`MADE ${file}: website-concept-pictures from the picked `
    + 'card, USD 0');
}

/** The dispatch of `make` and `signoff` from the flow tool; every
 * website call of either carries the order's sector bar (5af). */
export const makeDispatch = (cmd, fileName, artifact, opts, deps) =>
  withOrderFile(fileName, () => (cmd === 'signoff' ? signoffCommand
    : makeCommand)(fileName, artifact, opts, deps));
