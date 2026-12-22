// Runs a website order's picture steps in order (LEDGER 4kp, 4kq, 4ku):
// no set before a chosen concept picture, no motion before an approved
// set, no approval by anyone but the creative director, five distinct
// concepts. It records each step and refuses one out of sequence.
//   node tools/visual-flow.mjs init <order.json> [--client n]
//     [--signed a,b] [--job agency-only|client] [--order-version n]
//     [--scenario new|upgrade] [--order-id id]
//     [--stand-in file --stand-in-by role]
//     [--read file --read-by role --read-signed-by role]
//     (the business read of the order, LEDGER 4jz; without it no step)
//     --intake <signed-intake.json> (a client job: the intake chat's
//     output, LEDGER 4lm) or, for our own site (--job agency-only)
//     only, --stand-in-brief <file> (the recorded stand-in for the
//     chat); neither: refused
//     (a signed-intake order always: no step before the read-back seat
//     has restated the brief and the client confirmed)
//     [--brand existing|none --brand-file source.json --guidelines yes
//     --logo-order id]   (LEDGER 4lu: the signed intake's brandSource;
//     with none, a linked logo order is recorded and the job waits)
//   node tools/visual-flow.mjs reintake <order.json> --intake <signed>
//     (LEDGER 4pr: the client changed the list after confirming; only
//     before any step is recorded; the old intake is kept superseded)
//   node tools/visual-flow.mjs screens <order.json> --dir <folder>
//     (files the folder's product screens as intake uploads; no call)
//   node tools/visual-flow.mjs ask <order.json> --question <q.json>
//     (an agent's question for the client: {question, why, options?,
//     blocking, needs, by}; one bilingual message is queued; a blocking
//     one holds only the steps in "needs")
//   node tools/visual-flow.mjs answer <order.json> --id q1 --by <name>
//     (--option <key> | --said "<words>")   remind <order.json>
//     read-questions <order.json> (the read's open fields as questions)
//     brief-arabic <order.json> (the Arabic seat drafts the brief)
//     readback <order.json> (a second seat restates the signed brief;
//     a fact mismatch holds the order)   readback-confirm <order.json>
//     --typed <word> --by <name>   questions <order.json>
//   node tools/visual-flow.mjs council <order.json> [--run-dir d]
//     [--rehearse | --preflight]
//     [--members <module, for a trial>] [--job-number C-NNNN-JNNN]
//     [--screens file] [--old-copy file,...] [--out run.json]
//     (--screens: ids, or {screens, screenOf: id -> product}; a family
//     brief needs screens of every live product; --old-copy: the
//     current site's copy files, on a rework, LEDGER 4ih)
//     (LEDGER 4lm 3-4: runs the council; only an accepted run is
//     recorded as the council-record, and no concept starts without it)
//   node tools/visual-flow.mjs logo <order.json> <logo.json>
//     (the logo job delivered and approved by the client)
//   node tools/visual-flow.mjs make <order.json> <artifact>
//     --job-number <n>  (the agents make business-read, client-brief or
//     assessment-website; run under tsx, LEDGER 4lc) and
//     signoff <order.json> <artifact> --typed <word> [--by name]
//   node tools/visual-flow.mjs make <order.json> website-concept
//     --job-number <n> [--council-run run.json] [--model m]  (the
//     creative director's team writes the document around the council's
//     five; blind bench and the director's review; filed for the
//     creative director's sign-off, LEDGER 4ld, 4lk, 4qp)
//   node tools/visual-flow.mjs owner-answer <order.json> <answers.json>
//     --by <owner>  (judgeBy owner: the owner's pick, reject or change)
//   node tools/visual-flow.mjs stand-in <order.json> --brief <file> --by <who>
//     (LEDGER 4lm: own site only; the written brief stands in for the
//     chat and payment; refused on a paid or read-back order)
//   node tools/visual-flow.mjs next <order.json>
//   node tools/visual-flow.mjs step <order.json> <record.json>
//     [--doc <document.json>]
//   node tools/visual-flow.mjs pick <order.json> <pick.json>
//   node tools/visual-flow.mjs motion <order.json> <choice.json>
//     (LEDGER 4lo: static, 3d or animated, after the pick)
//   node tools/visual-flow.mjs build <order.json> <record.json>
//     [--doc <website-build.json>]  (with --doc, run under `--import
//     tsx`: the build is also filed on the job, so approval and the
//     live check name its version)
//     (refused unpaid unless our own site, stand-in recorded)
//   node tools/visual-flow.mjs paid <order.json> [--order id]
//     (LEDGER 4lt: payment is by order; only the job's own order pays
//     its build)
//   node --import tsx tools/visual-flow.mjs hosting <order.json> <h.json>
//     [--ip a --cname c]   (with them, the provider is read and its
//     route shown; without, the guide is said to be needed)
//   node --import tsx tools/visual-flow.mjs adjust <order.json> <a.json>
//     ({"request": "..."} asks a round; {"round": n, "change": "..."}
//     records it done)
//   node --import tsx tools/visual-flow.mjs approve <order.json>
//     --version n   (the client's final approval, LEDGER 4lo)
//   node tools/visual-flow.mjs build-match <order.json> --version n
//     [--concept id] [--by owner --verdict match|differs]
//     (LEDGER 4qh: the built page against the approved picture; the
//     approve command is refused until it matches)
//   node --import tsx tools/visual-flow.mjs live-check <order.json>
//     --domain d --points-at ip --pages-dir dir [--type A|CNAME]
//     [--version n]   (the same functions as the web app's job page)
//   node --import tsx tools/visual-flow.mjs launch <order.json>
//     (what still stops the website launch closing)
//   node --import tsx tools/visual-flow.mjs visual-floor <order.json>
//     <v.json> (LEDGER 4nt: files a verdict beside the whole list)
//   node --import tsx tools/visual-flow.mjs floor <order.json> <v.json>
//     (LEDGER 4mg: files a verdict of the floor gate, from
//     tools/floor-gate.mjs; a page's also goes on the job)
//   node tools/visual-flow.mjs send <order.json> <picture> --job <id>
//     --concept <id> [--to client] [--own-site yes]   (LEDGER 4kv: a
//     client gets only the watermarked preview until the order is paid
//     and approved; LEDGER 4mg: no picture is shown to the client or the
//     owner before its concept passed the floor gate)
import { withUsage } from './lib/usage.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { trailProblems } from './lib/approval-gate.mjs';
import { approveCommand } from './lib/approve-command.mjs';
import { onCardPath } from './lib/card-path.mjs';
import { countsOf } from './lib/concept-expand.mjs';
import {
  benchOfFive, cardDesignFaults, conceptDocFaults, conceptSetFaults,
  withCardPick,
} from './lib/concept-set.mjs';
import { cardsExpandCommand } from './lib/cards-expand-command.mjs';
import { cardsCommand } from './lib/cards-command.mjs';
import { cardsPreviewCommand } from './lib/card-preview-command.mjs';
import { loadLifecycle } from './lib/split.mjs';
import {
  PICTURE_STEPS, approvalProblems, chainProblems, chosenProblems,
  pagePictureProblems,
  citeProblems, conceptLoopProblems, conceptProblems,
  conceptReviewProblems, doneProblems, openPoints, selfSignProblems,
  sendProblems, startProblems,
} from './lib/step-loop.mjs';
import { gateProblems } from './lib/step-gates.mjs';
import { init } from './lib/visual-flow-init.mjs';
import { reintake } from './lib/visual-flow-reintake.mjs';
import { intakeRivalStep } from './lib/rival-scan.mjs';
import { amendCommand } from './lib/visual-flow-amend.mjs';
import { materialCommand } from './lib/visual-flow-material.mjs';
import { screensCommand } from './lib/visual-flow-screens.mjs';
import { legalCommand } from './lib/visual-flow-legal.mjs';
import { clientCommand } from './lib/client-flow-commands.mjs';
import { holdProblems } from './lib/order-holds.mjs';
import { payHolds } from './lib/pay-first.mjs';
import { spendCommand } from './lib/spend-rule.mjs';
import { standInCommand } from './lib/stand-in-command.mjs';
import { ownerJudges } from './lib/judge-by.mjs';
import { ownerPickCommand } from './lib/owner-pick.mjs';
import { buildMatchCommand } from './lib/build-match-command.mjs';
import { ownerAnswerCommand } from './lib/owner-answer-command.mjs';
import {
  logo, motion, pick,
} from './lib/visual-flow-moves.mjs';
import {
  councilCommand, floorReady, suiteRecordOf,
} from './lib/visual-flow-council.mjs';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { sectorReadyProblems } from './lib/reference-index.mjs';
import { floorSendProblems, floorSignProblems } from './lib/floor-gate.mjs';
import { floorCommand } from './lib/floor-cli.mjs';
import { visualFloorCommand } from './lib/visual-floor-cli.mjs';
import {
  NO_FILE, deliveryCommand, isDelivery,
} from './lib/delivery-dispatch.mjs';
import { judgementProblems } from './media-review.mjs';
import { readText } from './lib/read-text.mjs';
import { signoffPreviewProblems } from './lib/preview-flow.mjs';
import { benchProblems } from './lib/concept-bench.mjs';
import { arabicHeadlineProblems } from './lib/arabic-headlines.mjs';
import { conceptOf } from './lib/website-makers.mjs';
import { readMark } from './lib/watermark.mjs';
import { ensureReferences } from './lib/ensure-references.mjs';
import { seoGeoRefusals, vitalsRefusals } from './lib/build-seo-gate.mjs';
import {
  brandKept, brandStartProblems, designBrandProblems, nextStep,
  sourceShapeProblems,
} from './lib/brand-source.mjs';
import {
  councilProblems, designBuildProblems, heldNeeds, onlyWhenProblems,
  orderIsPaid, payProblems, shortlistOf,
} from './lib/order-wiring.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');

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

/** Every reason a record is refused for this order; [] when it stands. */
export function refusals(order, rec, doc, needs, producer, row) {
  const other = (order.records ?? []).filter((r) =>
    r.artifact !== rec.artifact);
  const out = [...gateProblems(rec, { orderVersion: order.orderVersion,
    businessRead: order.businessRead, agents,
    businessVersion: order.businessRead?.version,
    cardPicked: Boolean(order.ownerPick?.card) }),
  ...judgementProblems(approves(rec, doc) ? { ...rec, judgement: true } : rec,
    readText),
  ...sectorReadyProblems(order), ...payHolds(order, rec.artifact),
  ...startProblems(rec.artifact, order.signed, needs),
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
  if (rec.kind === 'sign-off') order.signed.push(rec.artifact);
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
  const bad = [...startProblems('website-build', order.signed, needs),
    ...payProblems(row, order), ...seoGeoRefusals(rec, file),
    ...cardDesignFaults(order, rec)];
  // 4tc: the lab vitals run, only on a build that passed every gate
  if (bad.length === 0) bad.push(...await vitalsRefusals(rec, file));
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.records.push({ ...rec, artifact: 'website-build' });
  order.signed.push('website-build');
  write(file, order);
  console.log(`RECORDED website-build ${rec.kind} by ${rec.role}`);
}

async function send(file, picture, opts) {
  const order = read(file);
  const to = opts.to ?? 'client';
  const marked = (await readMark(picture)) === opts.job;
  const own = opts['own-site'] === 'yes';
  const bad = [...floorSendProblems(order, { to, ownSite: own,
    concept: opts.concept, picture }),
    ...sendProblems({ to, marked, ownSite: own,
    paid: orderIsPaid(order),
    approved: order.signed.includes('website-concept-pictures') })];
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.sent = [...(order.sent ?? []), { picture: path.basename(picture),
    to, preview: marked, job: opts.job,
    ...(opts.concept ? { concept: opts.concept } : {}) }];
  write(file, order);
  console.log(`SENT ${path.basename(picture)} to ${to} ` +
    `(${marked ? 'preview' : 'original'})`);
}

const CLIENT_TALK = ['ask', 'answer', 'remind', 'read-questions',
  'readback', 'readback-confirm', 'brief-arabic', 'questions'];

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
  if (!makeRecord && !['init', 'paid', 'next', 'reintake', 'make',
    'signoff', 'amend', 'material', 'screens', 'legal', 'spend',
    'stand-in', 'approve', 'cards', 'cards-preview', 'cards-expand',
    'owner-answer', 'owner-pick', 'build-match',
    'pick', 'motion', ...CLIENT_TALK]
    .includes(cmd)) {
    // a hold is a refusal with its reason, never a throw: a job that
    // met it waits, it is not killed (WL-8)
    try {
      // the hold reads the order from the job's folder: name the job
      const at = argv.indexOf('--job-number');
      const job = at >= 0 ? argv[at + 1] : undefined;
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
  const opts = {};
  const args = ['init', 'paid', 'next', 'reintake', 'council', 'cards',
    'cards-preview', 'cards-expand', 'amend', 'material', 'screens',
    'legal', 'spend', 'build-match',
    'stand-in', ...CLIENT_TALK,
    ...NO_FILE]
    .includes(cmd) ? [rec, ...rest] : rest;
  for (let i = 0; i < args.length;) {
    const flag = args[i]?.startsWith('--');
    const value = args[i + 1];
    // a flag with no value after it (--rehearse) is on
    const bare = flag && (value === undefined || value.startsWith('--'));
    if (flag) opts[args[i].slice(2)] = bare ? true : value;
    i += !flag || bare ? 1 : 2;
  }
  if (isDelivery(cmd)) await deliveryCommand(cmd, file, rec, opts);
  else if (cmd === 'init' || cmd === 'reintake') {
    await (cmd === 'init' ? init : reintake)(file, opts);
    await intakeRivalStep(file); // LEDGER 4yj
  }
  else if (CLIENT_TALK.includes(cmd)) {
    await clientCommand(cmd, file, opts, { read, write });
  }
  else if (cmd === 'cards') await cardsCommand(file, opts, { read });
  else if (cmd === 'cards-preview') {
    await cardsPreviewCommand(file, opts, { read });
  }
  else if (cmd === 'cards-expand') {
    await cardsExpandCommand(file, opts,
      makeDeps());
  }
  else if (cmd === 'amend') await amendCommand(file, opts, { read, write });
  else if (cmd === 'material') {
    await materialCommand(file, opts, { read, write });
  }
  else if (cmd === 'screens') {
    await screensCommand(file, opts, { read, write });
  }
  else if (cmd === 'legal') await legalCommand(file, opts, { read, write });
  else if (cmd === 'spend') await spendCommand(file, opts, { read, write });
  else if (cmd === 'stand-in') {
    await standInCommand(file, opts, { read, write });
  }
  else if (cmd === 'owner-pick') {
    await ownerPickCommand(file, rec, opts, { read, write });
  }
  else if (cmd === 'build-match') {
    await buildMatchCommand(file, opts, { read, write });
  }
  else if (cmd === 'owner-answer') {
    await ownerAnswerCommand(file, { ...opts, answers: rec }, { read, write });
  }
  else if (cmd === 'approve') {
    await approveCommand(file, rec, opts, { read, write, needsOf });
  }
  else if (cmd === 'step') step(file, rec, opts);
  else if (cmd === 'make' || cmd === 'signoff') {
    await makeDispatch(cmd, file, rec, opts,
      { read, write, needsOf, agents, root, refusals });
  }
  else if (cmd === 'logo') logo(file, rec);
  else if (cmd === 'council') {
    const held = holdProblems(read(file), 'council-record');
    if (held.length > 0) {
      for (const h of held) console.log(`REFUSED ${h}`);
      process.exitCode = 1;
      return;
    }
    await councilCommand(file, opts, { read, write, needsOf, refusals });
  }
  else if (cmd === 'next') {
    const o = read(file);
    const doc = (f) => { const t = readText(f); return t && JSON.parse(t); };
    const n = nextStep(o, await floorReady(o), doc);
    const held = holdProblems(o, n.step);
    console.log(JSON.stringify(held.length > 0 ? { step: 'held', held: n.step,
      why: held.join(' | ') } : n));
  }
  else if (cmd === 'pick') pick(file, rec);
  else if (cmd === 'motion') motion(file, rec);
  else if (cmd === 'build') {
    await build(file, rec);
    if (opts.doc && !process.exitCode) {
      await deliveryCommand('file-build', file, opts.doc, opts);
    }
  }
  else if (cmd === 'send') await send(file, rec, opts);
  else if (cmd === 'floor') await floorCommand(file, rec, opts);
  else if (cmd === 'visual-floor') await visualFloorCommand(file, rec, opts);
  else throw new Error('usage: visual-flow.mjs init|step <order.json> ...');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(err.message);
    process.exitCode = 2;
  });
}
