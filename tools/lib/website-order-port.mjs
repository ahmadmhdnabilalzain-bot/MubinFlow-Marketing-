// The website-order job's port over the flow's own records and
// functions (packages/worker-service WebsiteOrderPorts). State comes
// from `nextStep` and the order file; a step is run by calling the
// flow's `main` in this process (no shell, no copy of its logic). Paid
// steps ask the order's spend rule. `dry: true` runs nothing at all.
import { sweepHeld } from './held-sweep.mjs';
import { jobHome } from './job-home.mjs';
import { withOutcome } from './run-outcome.mjs';
import { releaseRow } from './talk-release.mjs';
import { buildable, SITE_APPROVAL, SITE_APPROVED, readInSite,
  siteApproval } from './site-approval.mjs';
import { requeueUnapproved } from './site-requeue.mjs';
import { ruledOn } from './site-ruled.mjs';
import { reopenForRuling, ruledDocs, SITE_DOCS } from './site-stale.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { answerFrom } from './second-read.mjs';
import { freshReadSeats } from './second-read-wiring.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { withUsage } from './usage.mjs';
import { stateOf } from './website-state.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { allowance, BOUND, JUDGE, judgeStep, runBound }
  from './website-steps.mjs';
import { takeClientActs, takeLockedPick } from './pick-lock.mjs';
import { settleBuild } from './build-refusal.mjs';
import { takeAdjustments } from './concept-adjust-bridge.mjs';
import { changeStep, meetChangeAsks } from './change-asks.mjs';
import { changeRoundStep, finish } from './change-round.mjs';
import { answerRound, ROUND_ROW } from './change-answer.mjs';
import { isCardStep, runCardStep } from './card-steps.mjs';
import { MATCH } from './build-match-key.mjs';
export const CHANGE = 'change-round';
import { buildMatchStep } from './build-match-step.mjs';
import { returnCopy } from './contact-copy-road.mjs';
import { BAR, barCompareStep } from './sector-bar-step.mjs';
import { CARDS } from './card-deps.mjs';
import { LAUNCH, LAUNCH_STEPS } from './site-launch-due.mjs';
import { siteLaunchStep, watchLaunch } from './site-launch-step.mjs';
import { launchView } from './site-launch-view.mjs';
import { clockHandOvers } from './hand-over-clock.mjs';

export { stateOf };
/** The job number a model call is metered under: the order's own, else
 * the internal job folder that sits beside the order's folder. */
export function jobNumberOf(file, id) {
  const o = readJson(file);
  if (o.jobNumber) return o.jobNumber;
  const jobs = path.resolve(path.dirname(file), '..', '..');
  const inner = `INT-${id}`;
  return fs.existsSync(jobHome(path.dirname(file), inner))
    || fs.existsSync(jobHome(jobs, inner)) ? inner : id;
}
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** The products a step needs that nothing else makes, in order: those
 * the order does not hold yet. The copy comes after the brand sheet it
 * needs; the build's documents are made before the design. */
// a ruled document is not held, however it was signed: it is made again
const held = (o, a) => ruledOn(o, a).length === 0
  && (SITE_APPROVED.includes(a) ? buildable(o, a) : o.signed?.includes(a));
const missing = (o) => SITE_DOCS.filter((a) => !held(o, a));
// a card order holds no council: its first later step makes the read
const readFirst = (o) => (o.businessRead ? [] : ['business-read']);
const PRE = {
  'council-record': readFirst,
  'website-visuals': readFirst,
  'website-design': missing,
  'website-build': missing,
};

/** What the client's page needs when documents wait for approval: one
 * step for all that wait, never one each. */
function approvalNeed(order) {
  const { due, blocked } = siteApproval(order);
  if (due.length === 0) return [];
  const names = due.map((d) => `${d.artifact} v${d.version}`).join(', ');
  if (blocked.length > 0) {
    return [`the one approval opens when ${blocked.join(', ')} also wait; `
      + `now waiting: ${names}`];
  }
  return [`one client approval is due: show ${names} on the client's page `
    + 'with one Approve and typed word, which runs '
    + `\`signoff <order> ${SITE_APPROVAL} --typed <word> `
    + `--versions ${due.map((d) => `${d.artifact}=${d.version}`)
      .join(',')}\``];
}

/** Where the order stands, with the documents the client's one approval
 * is due for, once all of them wait. */
function standing(order, file) {
  const { due, blocked } = siteApproval(order);
  // on our own site they are read in the finished site: nothing is due yet
  const documents = due.length > 0 && blocked.length === 0
    && !due.every((d) => readInSite(order, d.artifact))
    ? due.map((d) => `${d.artifact}=${d.version}`).join(',') : null;
  return { ...stateOf(order, file), ...(documents ? { documents } : {}) };
}

/** What the step needs made, and before it every ruled document. */
function wanted(order, step) {
  const pre = PRE[step]?.(order) ?? [];
  const ruled = ruledDocs(order);
  return [...pre.filter((a) => !SITE_DOCS.includes(a)),
    ...SITE_DOCS.filter((a) => pre.includes(a) || ruled.includes(a))];
}

/** Makes each missing product once, by the flow's own `make`. A wait
 * (held review, client approval) stops the step cleanly; the others are
 * still made where their needs stand, and a product that needs a waiting
 * one waits with it. */
export async function makePre(flow, file, step, jobNumber) {
  const waiting = [];
  const failed = [];
  // what only our seats signed goes back to the client, or is made again
  if (PRE[step] === missing) requeueUnapproved(file);
  for (const pre of wanted(readJson(file), step)) {
    process.exitCode = 0;
    await flow.main(['make', file, pre, '--job-number', jobNumber]);
    const order = readJson(file);
    const wait = order.waits?.[pre]
      ?? (order.awaiting?.some((a) => a.artifact === pre)
        ? "waits for the client's approval on their page" : null);
    if (wait) waiting.push(`${pre}: ${wait}`);
    else if (process.exitCode) failed.push(`${pre} was refused by the flow`);
  }
  process.exitCode = 0;
  if (waiting.length > 0) {
    return { ok: false, code: 'not-connected',
      message: [...waiting, ...approvalNeed(readJson(file)),
        ...failed].join(' | ') };
  }
  return failed.length === 0 ? null
    : { ok: false, code: 'failed', message: failed.join(' | ') };
}

const ARGV = {
  'council-record': (f) => ['council', f],
  'website-concept': (f, n) => ['make', f, 'website-concept',
    '--job-number', n],
  'concept-preview': (f, n) => ['make', f, 'concept-preview',
    '--job-number', n],
};

/** The port over one order file per id (`files`: id -> path). */
export function websiteOrderPort(client, files, flow, dry = false,
  makers = {}, picks = null) {
  /** The client's pick joins the order at its lock, never before
   * (LEDGER 4rn): the time it locks while it waits, else null. */
  const lockPick = async (c, id) => {
    if (!picks) return null;
    const rec = await picks.read(c, jobNumberOf(files[id], id));
    // no order waits on a clock for its pick (LEDGER 4xm, 4yc): the
    // pick counts at once, whatever lock time an older record carries
    const at = rec ? rec.lockedAt : picks.now();
    const r = takeLockedPick(files[id], rec, at);
    return r.status === 'waiting' ? r.until : null;
  };
  /** The client's agreed concept adjustments join the order through
   * `amend` (LEDGER 4rq); after the lock only the picked concept's. */
  const takeAdjusts = async (c, id) => {
    if (!picks?.adjustments) return;
    const list = await picks.adjustments(c, jobNumberOf(files[id], id));
    const locked = readJson(files[id]).picks?.[0]?.pick ?? null;
    await takeAdjustments(files[id], list, locked);
  };
  /** A change asked of the built site is met, or held. */
  const takeChanges = async (c, id) => {
    if (!picks?.changeAsks) return;
    const job = jobNumberOf(files[id], id);
    const rounds = await picks.changeAsks(c, job);
    meetChangeAsks(files[id], job, rounds);
    // a death between a round's close and the order file's is mended here
    const cr = readJson(files[id]).changeRound;
    if (cr && rounds?.some((r) => r.round === cr.round && r.done)) {
      finish({ file: files[id] }, cr.round);
    }
  };
  /** The answer to a question the senior seat asked joins the order. */
  const takeWords = async (c, id) => {
    if (!picks?.words) return;
    // read as a writer reads: what is filed while we wait is kept
    const order = readOrderFile(files[id]);
    if (answerFrom(order, await picks.words(c))) {
      writeOrderFile(files[id], order);
    }
  };
  /** The client's approval and hosting choice join the order file
   * (WL-10), once the build stands. */
  const takeActs = async (c, id) => {
    if (!picks?.acts || !readJson(files[id]).signed?.includes(
      'website-build')) return;
    const job = jobNumberOf(files[id], id);
    takeClientActs(files[id], await picks.acts(c, job), job);
  };
  /** Where the domain stands goes back to the client's page. */
  const reportDomain = async (c, id) => {
    const view = launchView(readJson(files[id]));
    if (view) await picks?.report?.(c, jobNumberOf(files[id], id), view);
  };
  const port = {
    orders: async () => Object.keys(files),
    release: (c, id, said) => (ROUND_ROW.test(said.matter)
      && readJson(files[id]).changeRound
      ? answerRound({ file: files[id], world: picks.world, client: c,
        jobNumber: jobNumberOf(files[id], id) }, said)
      : releaseRow(files[id], jobNumberOf(files[id], id), said,
        makers.floorSeats)),
    state: async (c, id) => {
      // a ruling is met before the order goes on, wherever it stands
      if (!dry) reopenForRuling(files[id]);
      if (!dry) {
        // every talk a dead run left open is found by this pass alone
        sweepHeld(files[id], jobNumberOf(files[id], id));
        await clockHandOvers(files[id], jobNumberOf(files[id], id),
          makers['hand-overs']);
      }
      const waiting = await lockPick(c, id);
      await takeAdjusts(c, id);
      if (!dry) await takeChanges(c, id);
      await takeWords(c, id);
      await takeActs(c, id);
      // a refusal another build has answered in full is closed by any tick
      if (readJson(files[id]).signed?.includes('website-build')) {
        settleBuild(files[id], jobNumberOf(files[id], id));
      }
      await watchLaunch({ file: files[id], deps: makers[LAUNCH],
        jobNumber: jobNumberOf(files[id], id) });
      await reportDomain(c, id);
      const owed = readJson(files[id]).changeOwed;
      const st = waiting ? { step: 'pick-lock', until: waiting }
        : changeStep(readJson(files[id]))
          ?? standing(readJson(files[id]), files[id]);
      return owed ? { ...st, owed } : st;
    },
    maySpend: async (c, id, step) => allowance(readJson(files[id]), step),
    judge: async (c, id, step) => (dry
      ? { ok: false, code: 'not-connected', message: 'dry: no judge' }
      : judgeStep({ file: files[id], step, flow,
        deps: makers[JUDGE] && { ...freshReadSeats(),
          root: path.resolve(import.meta.dirname, '../..'), ...makers[JUDGE],
          make: makers[step] },
        jobNumber: jobNumberOf(files[id], id) })),
    run: async (c, id, step) => {
      if (dry) return { ok: true, note: `dry: ${step} not run` };
      const jobNumber = jobNumberOf(files[id], id);
      if (LAUNCH_STEPS.includes(step)) {
        const done = await siteLaunchStep({ file: files[id], step,
          jobNumber, deps: makers[LAUNCH] });
        await reportDomain(c, id);
        return done;
      }
      if (isCardStep(readJson(files[id]), step)) {
        return runCardStep(step, { file: files[id], deps: makers[CARDS],
          jobNumber, flow });
      }
      if (step === 'change-round') {
        return changeRoundStep({ file: files[id], jobNumber, client: c,
          world: picks.world, flow,
          maker: makers['website-build'], judge: makers[CHANGE],
          pictures: { make: (s) => makers[s], judge: makers[JUDGE] } });
      }
      // the built pages against the approved picture (4qh)
      if (step === 'build-match') {
        return buildMatchStep({ file: files[id], flow, jobNumber,
          deps: makers[MATCH], maker: makers['website-build'] });
      }
      // the finished site blind beside the sector's references (5af)
      if (step === BAR) {
        return barCompareStep({ file: files[id], flow, jobNumber,
          deps: makers[BAR], maker: makers['website-build'],
          copy: (asks) => returnCopy(files[id], asks, { flow, jobNumber }) });
      }
      // what a step reads is made first, once, by the flow's own `make`
      // (the seats' runner): the business read before the council
      // (WL-5), the signed website documents before the design (WL-16)
      const stop = await makePre(flow, files[id], step, jobNumber);
      if (stop) return stop;
      if (BOUND.includes(step)) return runBound(step, { file: files[id],
        flow, makers, jobNumber });
      const argv = ARGV[step]?.(files[id], jobNumber);
      if (!argv) return { ok: false, code: 'failed',
        message: `no flow function is bound to ${step}` };
      process.exitCode = 0;
      await flow.main(argv);
      return process.exitCode ? { ok: false, code: 'failed',
        message: `${step} was refused by the flow` } : { ok: true };
    },
  };
  return barred(port, files);
}

/** Every model call of an order's state, judge and run carries its
 * sector bar (5af). Judging and running also name the job, so the flow's
 * own `step` finds the order and the owner's lift of it (4oj). */
function barred(port, files) {
  const wrap = (fn) => (c, id, step) => withOrderFile(files[id],
    () => fn(c, id, step));
  const jobbed = (fn) => (c, id, step) => withUsage({
    job: jobNumberOf(files[id], id), service: 'website',
    root: process.env.MF_JOBS_ROOT },
  () => wrap(fn)(c, id, step));
  const told = (fn) => jobbed((c, id, step) => withOutcome(files[id],
    () => fn(c, id, step), jobNumberOf(files[id], id),
    typeof step === 'string' ? step : undefined));
  return { ...port, state: wrap(port.state), judge: told(port.judge),
    run: told(port.run) };
}
