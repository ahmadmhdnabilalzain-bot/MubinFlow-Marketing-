// Runs a website order's picture steps in order (LEDGER 4kp, 4kq, 4ku):
// no set before a chosen concept picture, no motion before an approved
// set, no approval by anyone but the creative director, five distinct
// concepts. It records each step and refuses one out of sequence.
// Every command and its flags: tools/lib/visual-flow-args.mjs. The
// commands themselves: tools/lib/visual-flow-commands.mjs.
import 'tsx';
import { withUsage } from './lib/usage.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trailProblems } from './lib/approval-gate.mjs';
import { onCardPath } from './lib/card-path.mjs';
import { standsOn } from './lib/site-approval.mjs';
import { countsOf } from './lib/concept-expand.mjs';
import {
  benchOfFive, cardDesignFaults, conceptDocFaults, conceptSetFaults,
  withCardPick,
} from './lib/concept-set.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { loadLifecycle } from './lib/split.mjs';
import {
  PICTURE_STEPS, approvalProblems, chainProblems, chosenProblems,
  pagePictureProblems,
  citeProblems, conceptLoopProblems, conceptProblems,
  conceptReviewProblems, doneProblems, openPoints, selfSignProblems,
  startProblems,
} from './lib/step-loop.mjs';
import { gateProblems } from './lib/step-gates.mjs';
import { intakeRivalStep } from './lib/rival-scan.mjs';
import { payHolds } from './lib/pay-first.mjs';
import { sectorReadyProblems } from './lib/reference-index.mjs';
import { floorSignProblems } from './lib/floor-gate.mjs';
import {
  deliveryCommand, isDelivery,
} from './lib/delivery-dispatch.mjs';
import { composedSign } from './lib/picture-composed.mjs';
import { judgementProblems } from './media-review.mjs';
import { readText } from './lib/read-text.mjs';
import { signoffPreviewProblems } from './lib/preview-flow.mjs';
import { benchProblems } from './lib/concept-bench.mjs';
import { arabicHeadlineProblems } from './lib/arabic-headlines.mjs';
import { conceptOf } from './lib/concept-of.mjs';
import { ensureReferences } from './lib/ensure-references.mjs';
import { holdJob } from './lib/hold-job.mjs';
import { seoGeoRefusals, vitalsRefusals } from './lib/build-seo-gate.mjs';
import { ownSiteProductFaults } from './lib/site-launch-step.mjs';
import {
  brandKept, brandStartProblems, designBrandProblems,
} from './lib/brand-source.mjs';
import { buildPlanProblems, richProblems }
  from './lib/rich-media-record.mjs';
import {
  councilProblems, designBuildProblems, heldNeeds, onlyWhenProblems,
  payProblems, shortlistOf,
} from './lib/order-wiring.mjs';
import { readOrderFile, writeOrderFile } from './lib/hand-edit.mjs';
import { NO_REFERENCES, optionsOf } from './lib/visual-flow-args.mjs';
import { runCommand } from './lib/visual-flow-commands.mjs';
import { withOrderFile } from './lib/sector-bar-door.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = readOrderFile, write = writeOrderFile; // stamped (4aj)

const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);

const STEPS = ['council-record', 'website-concept', ...PICTURE_STEPS];

// The concept step's approval, by anyone, is a judgement (LEDGER 4kc):
// it needs the creative director's media-review file in the record.
const approves = (rec, doc) => rec.artifact === 'website-concept'
  && (rec.kind === 'sign-off' || rec.verdict === 'approved'
    || doc?.body?.conceptReview?.job === 'agency-only');

const readJsonOrNull = (f) => {
  try { return JSON.parse(readText(f)); } catch { return null; }
};

/** Why a step could not be filed whatever is made for it: asked before
 * anything is paid for, so no finished work is refused at the door. */
export function earlyFaults(order, step) {
  const { needs, row } = needsOf(step, order);
  return [...startProblems(step, standsOn(order), needs),
    ...chainProblems(step, order.signed ?? [], order.scenario,
      onCardPath(order)),
    ...onlyWhenProblems(step, row, order),
    ...brandStartProblems(step, row, order)];
}

/** Every reason a record is refused for this order; [] when it stands. */
export function refusals(order, rec, doc, needs, producer, row) {
  const other = (order.records ?? []).filter((r) =>
    r.artifact !== rec.artifact);
  const out = [...gateProblems(rec, { orderVersion: order.orderVersion,
    businessRead: order.businessRead, agents,
    businessVersion: order.businessRead?.version,
    cardPicked: Boolean(order.ownerPick?.card) }),
  ...(composedSign(order, rec) ? [] : judgementProblems(
    approves(rec, doc) ? { ...rec, judgement: true } : rec, readText)),
  ...sectorReadyProblems(order), ...payHolds(order, rec.artifact),
  ...startProblems(rec.artifact, standsOn(order), needs),
    ...(rec.artifact === 'council-record' ? []
      : chainProblems(rec.artifact, order.signed, order.scenario,
        onCardPath(order))),
    ...onlyWhenProblems(rec.artifact, row, order),
    ...brandStartProblems(rec.artifact, row, order),
    ...(rec.artifact === 'council-record' && !doc?.preflight
      ? councilProblems(doc?.body) : []),
    ...designBuildProblems(rec.artifact, rec, order),
    ...arabicHeadlineProblems(rec.artifact, order, conceptOf(order,
      readJsonOrNull)),
    ...openPoints(other), ...approvalProblems(rec),
    ...trailProblems(order, rec),
    ...selfSignProblems(rec, producer),
    ...(rec.artifact === 'website-concept-pictures'
      && rec.kind === 'sign-off' ? floorSignProblems(order, doc?.body) : []),
    ...(PICTURE_STEPS.includes(rec.artifact) && order.job === 'agency-only'
      && !order.signed.includes('website-concept') ? ['no picture call '
      + 'before the creative director has signed off the concept'] : []),
    ...(rec.artifact === 'website-concept' && rec.kind === 'sign-off'
      && order.job === 'agency-only'
      ? signoffPreviewProblems(order, doc?.body) : [])];
  if (rec.artifact === 'website-concept-pictures' && doc) {
    out.push(...conceptSetFaults(order, doc.body));
  }
  if (rec.artifact === 'website-concept' && rec.kind === 'sign-off'
    && doc) {
    out.push(...conceptDocFaults(order, doc.body));
  }
  out.push(...cardDesignFaults(order, rec));
  const whole = rec.artifact === 'website-concept'
    && order.job === 'agency-only';
  if (rec.kind !== 'sign-off' && !whole) return out;
  out.push(...doneProblems(rec));
  if (rec.artifact === 'website-concept') {
    out.push(...conceptLoopProblems(doc?.body, { whole: true,
      job: order.job, counts: countsOf(order), brand: brandKept(order),
      suite: suiteRecordOf(order) }),
    ...citeProblems(doc?.body, order.signed),
    ...conceptReviewProblems(doc?.body, order.job));
    if (order.job === 'agency-only' && benchOfFive(order)) {
      out.push(...benchProblems(doc?.body?.conceptReview?.bench, readText));
    }
  }
  if (rec.artifact === 'website-design' && rec.kind === 'make') {
    out.push(...richProblems(rec.richMedia));
  }
  if (rec.artifact === 'website-design') {
    out.push(...designBrandProblems(doc?.body, brandKept(order)));
  }
  if (rec.artifact === 'website-concept-pictures') {
    out.push(...conceptProblems(doc?.body?.concepts,
      countsOf(order).approved),
      ...pagePictureProblems(doc?.body?.pictures),
      ...chosenProblems(doc?.body));
  }
  return out;
}

export function needsOf(step, order) {
  const org = read(path.join(root, 'org', 'org.json'));
  const life = loadLifecycle(root, org).data.artifacts[step];
  if (!life) throw new Error(`${step} is not in the lifecycle`);
  const made = read(path.join(root, 'org', 'artifacts.json')).artifacts
    .find((a) => a.id === step);
  return { needs: heldNeeds(life, order), row: life,
    producer: made?.producer };
}

/** The order with a record that passed its gates filed on it. */
export function filed(order, rec, doc) {
  order.records.push(rec);
  // a new round is signed again; the step is listed once
  if (rec.kind === 'sign-off' && !order.signed.includes(rec.artifact)) {
    order.signed.push(rec.artifact);
  }
  if (rec.artifact !== 'website-concept-pictures') return order;
  if (doc) {
    order.pictures = doc.body?.pictures?.length ?? 0;
    order.shortlist = shortlistOf(doc.body);
  }
  // the card pick is the pick among these pictures (4yg)
  return withCardPick(order);
}

function step(file, recFile, opts) {
  const order = read(file);
  const rec = read(recFile);
  if (!order.intake) {
    console.log('REFUSED no intake on the order: it needs the signed '
      + 'intake or a recorded stand-in brief');
    process.exitCode = 1;
    return;
  }
  if (!STEPS.includes(rec.artifact)) {
    throw new Error(`${rec.artifact} is not a concept or picture step`);
  }
  const doc = opts.doc ? read(opts.doc) : undefined;
  const { needs, producer, row } = needsOf(rec.artifact, order);
  const bad = refusals(order, rec, doc, needs, producer, row);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  write(file, filed(order, rec, doc));
  console.log(`RECORDED ${rec.artifact} ${rec.kind} by ${rec.role}`);
}

async function build(file, recFile) {
  const order = read(file);
  const rec = read(recFile);
  const { needs, row } = needsOf('website-build', order);
  const bad = [...startProblems('website-build', standsOn(order), needs),
    ...payProblems(row, order), ...seoGeoRefusals(rec, file),
    ...cardDesignFaults(order, rec),
    // 5bi: our own site's pages, menu and form list, at the build too
    ...ownSiteProductFaults({ ...order, records: [...order.records,
      { ...rec, artifact: 'website-build' }] }, file),
    // 5bb: the build's plan is the one the design and the records give
    ...(rec.buildDir ? buildPlanProblems(order,
      path.resolve(path.dirname(file), rec.buildDir)) : [])];
  // 4tc: the lab vitals run, only on a build that passed every gate
  if (bad.length === 0) bad.push(...await vitalsRefusals(rec, file));
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.records.push({ ...rec, artifact: 'website-build' });
  if (!order.signed.includes('website-build')) {
    order.signed.push('website-build');
  }
  write(file, order);
  console.log(`RECORDED website-build ${rec.kind} by ${rec.role}`);
}

/** What `make` needs of the flow. */
export const makeDeps = () => ({ read, write, needsOf, agents, root,
  refusals });

export async function main(argv) {
  const [cmd, file, rec, ...rest] = argv;
  if ((cmd === 'make' || cmd === 'signoff') && !(file && rec)) {
    console.log(`usage: node tools/visual-flow.mjs ${cmd} <order.json> `
      + '<artifact> [--job-number <n>]');
    process.exitCode = 1;
    return;
  }
  // make and signoff make and judge no picture: text products only
  // a maker's own record judges no picture (4sm): no references needed
  const makeRecord = ['step', 'build'].includes(cmd)
    && read(rec).kind === 'make';
  if (!makeRecord && !NO_REFERENCES.includes(cmd)) {
    // a hold is a refusal with its reason, never a throw: a job that
    // met it waits, it is not killed (WL-8)
    try {
      // the hold reads the order from the job's folder: name the job
      const job = await holdJob(cmd, argv, () => read(file), file);
      const check = () => ensureReferences({ pack: ['creative-director'],
        guidelines: true, evidence: true });
      await (job ? withUsage({ job, step: cmd, service: 'website',
        root: process.env.MF_JOBS_ROOT }, check) : check());
    } catch (e) {
      console.log(`REFUSED held: ${cmd}: ${e.message}`);
      process.exitCode = 1;
      return;
    }
  }
  const opts = optionsOf(cmd, rec, rest);
  if (isDelivery(cmd)) await deliveryCommand(cmd, file, rec, opts);
  else if (cmd === 'init' || cmd === 'reintake') {
    // loaded on use, as every command is (visual-flow-commands.mjs)
    const run = cmd === 'init'
      ? (await import('./lib/visual-flow-init.mjs')).init
      : (await import('./lib/visual-flow-reintake.mjs')).reintake;
    // the new order's own website calls carry its bar (5af)
    await withOrderFile(file, async () => {
      await run(file, opts);
      await intakeRivalStep(file); // LEDGER 4yj
    });
  } else {
    // every website call of the command carries the order's sector
    // bar (5af): the order is the file the command names
    await withOrderFile(file, () => runCommand(cmd, file, rec, opts,
      { ...makeDeps(), step, build }));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(err.message);
    process.exitCode = 2;
  });
}
