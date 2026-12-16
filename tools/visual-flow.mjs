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
//     [--brand existing|none --brand-file source.json --guidelines yes
//     --logo-order id]   (LEDGER 4lu: the signed intake's brandSource;
//     with none, a linked logo order is recorded and the job waits)
//   node tools/visual-flow.mjs logo <order.json> <logo.json>
//     (the logo job delivered and approved by the client)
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
//   node --import tsx tools/visual-flow.mjs adjust <order.json> <a.json>
//     ({"request": "..."} asks a round; {"round": n, "change": "..."}
//     records it done)
//   node --import tsx tools/visual-flow.mjs approve <order.json>
//     --version n   (the client's final approval, LEDGER 4lo)
//   node --import tsx tools/visual-flow.mjs live-check <order.json>
//     --domain d --points-at ip --pages-dir dir [--type A|CNAME]
//     [--version n]   (the same functions as the web app's job page)
//   node --import tsx tools/visual-flow.mjs launch <order.json>
//     (what still stops the website launch closing)
//   node tools/visual-flow.mjs send <order.json> <picture> --job <id>
//     [--to client] [--own-site yes]   (LEDGER 4kv: a client gets only
//     the watermarked preview until the order is paid and approved)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import {
  PICTURE_STEPS, approvalProblems, chainProblems, chosenProblems,
  pagePictureProblems,
  citeProblems, conceptLoopProblems, conceptProblems,
  conceptReviewProblems, doneProblems, openPoints, pickProblems,
  selfSignProblems, sendProblems, startProblems,
} from './lib/step-loop.mjs';
import { gateProblems } from './lib/step-gates.mjs';
import { intakeProblems, intakeRecord } from './lib/intake-gate.mjs';
import { judgementProblems } from './gemini-review.mjs';
import { benchProblems } from './lib/concept-bench.mjs';
import { readMark } from './lib/watermark.mjs';
import {
  brandKept, brandStartProblems, designBrandProblems, logoJobProblems,
  nextStep, sourceShapeProblems,
} from './lib/brand-source.mjs';
import {
  councilProblems, designBuildProblems, heldNeeds, motionChoiceProblems,
  onlyWhenProblems, orderIsPaid, payProblems, shortlistOf,
} from './lib/order-wiring.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');

const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const readText = (f) => (fs.existsSync(path.join(root, f))
  ? fs.readFileSync(path.join(root, f), 'utf8') : null);

const STEPS = ['council-record', 'website-concept', ...PICTURE_STEPS];

// The concept step's approval, by anyone, is a judgement (LEDGER 4kc):
// it needs the creative director's Gemini review file in the record.
const approves = (rec, doc) => rec.artifact === 'website-concept'
  && (rec.kind === 'sign-off' || rec.verdict === 'approved'
    || doc?.body?.conceptReview?.awaitingGo === true);

/** Every reason a record is refused for this order; [] when it stands. */
export function refusals(order, rec, doc, needs, producer, row) {
  const other = (order.records ?? []).filter((r) =>
    r.artifact !== rec.artifact);
  const out = [...gateProblems(rec, { orderVersion: order.orderVersion,
    businessRead: order.businessRead, agents,
    businessVersion: order.businessRead?.version }),
  ...judgementProblems(approves(rec, doc) ? { ...rec, judgement: true } : rec,
    readText),
  ...startProblems(rec.artifact, order.signed, needs),
    ...(rec.artifact === 'council-record' ? []
      : chainProblems(rec.artifact, order.signed, order.scenario)),
    ...onlyWhenProblems(rec.artifact, row, order),
    ...brandStartProblems(rec.artifact, row, order),
    ...(rec.artifact === 'council-record'
      ? councilProblems(doc?.body) : []),
    ...designBuildProblems(rec.artifact, rec, order),
    ...openPoints(other), ...approvalProblems(rec),
    ...selfSignProblems(rec, producer),
    ...(PICTURE_STEPS.includes(rec.artifact) && order.job === 'agency-only'
      && !order.ownerGo ? ['no picture call before the owner\'s go on '
      + 'the five concepts'] : [])];
  const awaiting = doc?.body?.conceptReview?.awaitingGo === true;
  if (rec.kind !== 'sign-off' && !(awaiting
    && rec.artifact === 'website-concept')) return out;
  out.push(...doneProblems(rec));
  if (rec.artifact === 'website-concept') {
    out.push(...conceptLoopProblems(doc?.body, { whole: true,
      job: order.job, brand: brandKept(order) }),
    ...citeProblems(doc?.body, order.signed),
    ...conceptReviewProblems(doc?.body, order.job, awaiting));
    if (order.job === 'agency-only') {
      out.push(...benchProblems(doc?.body?.conceptReview?.bench, readText));
    }
  }
  if (rec.artifact === 'website-design') {
    out.push(...designBrandProblems(doc?.body, brandKept(order)));
  }
  if (rec.artifact === 'website-concept-pictures') {
    out.push(...conceptProblems(doc?.body?.concepts),
      ...pagePictureProblems(doc?.body?.pictures),
      ...chosenProblems(doc?.body));
  }
  return out;
}

function needsOf(step, order) {
  const org = read(path.join(root, 'org', 'org.json'));
  const life = loadLifecycle(root, org).data.artifacts[step];
  if (!life) throw new Error(`${step} is not in the lifecycle`);
  const made = read(path.join(root, 'org', 'artifacts.json')).artifacts
    .find((a) => a.id === step);
  return { needs: heldNeeds(life, order), row: life,
    producer: made?.producer };
}

function brandOf(opts) {
  if (!opts.brand) return {};
  const file = opts['brand-file'];
  const src = opts.brand === 'none' ? { kind: 'none' }
    : file ? read(file) : { kind: opts.brand };
  const bad = sourceShapeProblems(src);
  if (bad.length > 0) throw new Error(bad.join('; '));
  return { brand: src, guidelinesOrdered: opts.guidelines === 'yes',
    logoOrder: src.kind === 'none' ? { id: opts['logo-order']
      ?? 'logo-order-linked', status: 'waiting' } : undefined };
}

function init(file, opts) {
  const intake = { intake: opts.intake,
    standIn: opts['stand-in-brief'] ?? opts['stand-in'],
    job: opts.job ?? 'client' };
  const bad = intakeProblems(intake);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  write(file, { ...brandOf(opts), client: opts.client ?? 'fictional', signed:
    (opts.signed ?? '').split(',').filter(Boolean),
    orderId: opts['order-id'] ?? `${opts.client ?? 'fictional'}-site`,
    payments: [],
    job: opts.job ?? 'client', scenario: opts.scenario ?? 'new',
    ownSite: opts.job === 'agency-only',
    standIn: opts['stand-in'] ? { file: opts['stand-in'],
      by: opts['stand-in-by'] } : undefined, orderVersion: Number(
      opts['order-version'] ?? 1), businessRead: opts.read ? {
      file: opts.read, version: 1, writtenBy: opts['read-by'],
      signedBy: opts['read-signed-by'] } : undefined, pictures: 0,
    intake: intakeRecord(intake), records: [], sent: [] });
  console.log(`order opened: ${file}`);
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
  order.records.push(rec);
  if (rec.artifact === 'website-concept-pictures' && doc) {
    order.pictures = doc.body?.pictures?.length ?? 0;
    order.shortlist = shortlistOf(doc.body);
  }
  if (rec.kind === 'sign-off') order.signed.push(rec.artifact);
  if (rec.artifact === 'website-concept' && rec.kind === 'sign-off') {
    order.ownerGo = Boolean(doc?.body?.conceptReview?.ownerGo);
  }
  write(file, order);
  console.log(`RECORDED ${rec.artifact} ${rec.kind} by ${rec.role}`);
}

function logo(file, recFile) {
  const order = read(file);
  const rec = read(recFile);
  const bad = logoJobProblems(rec, order);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.logoJob = { delivered: true, approved: true, file: rec.file,
    colours: rec.colours, approvedBy: rec.approvedBy };
  order.logoOrder = { ...order.logoOrder, status: 'delivered' };
  order.signed = [...new Set([...order.signed, 'logo-routes'])];
  write(file, order);
  console.log(`RECORDED the approved logo ${rec.file}`);
}

function pick(file, pickFile) {
  const order = read(file);
  const p = read(pickFile);
  const bad = pickProblems(p, order.job, order.pictures, order.shortlist);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.picks = [...(order.picks ?? []), p];
  write(file, order);
  console.log(`RECORDED the ${p.by?.role}'s pick ${p.pick}`);
}

function motion(file, choiceFile) {
  const order = read(file);
  const c = read(choiceFile);
  const bad = motionChoiceProblems(c, order);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.motion = c;
  order.signed = [...new Set([...order.signed, 'website-motion-choice'])];
  write(file, order);
  console.log(`RECORDED the motion choice ${c.motion} by ${c.by.role}`);
}

function build(file, recFile) {
  const order = read(file);
  const rec = read(recFile);
  const { needs, row } = needsOf('website-build', order);
  const bad = [...startProblems('website-build', order.signed, needs),
    ...payProblems(row, order)];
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

/** Records a payment: of the job's own order, or with --order of the
 * order named (which does not pay this job's build). */
function pay(file, opts) {
  const o = read(file);
  const id = opts.order ?? o.orderId;
  write(file, { ...o, payments: [...(o.payments ?? []),
    { order: id, paid: true }] });
  console.log(`PAID order ${id}`);
}

async function send(file, picture, opts) {
  const order = read(file);
  const to = opts.to ?? 'client';
  const marked = (await readMark(picture)) === opts.job;
  const bad = sendProblems({ to, marked, ownSite: opts['own-site'] === 'yes',
    paid: orderIsPaid(order),
    approved: order.signed.includes('website-concept-pictures') });
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.sent = [...(order.sent ?? []), { picture: path.basename(picture),
    to, preview: marked, job: opts.job }];
  write(file, order);
  console.log(`SENT ${path.basename(picture)} to ${to} ` +
    `(${marked ? 'preview' : 'original'})`);
}

async function main(argv) {
  const [cmd, file, rec, ...rest] = argv;
  const opts = {};
  const delivery = ['hosting', 'adjust', 'approve', 'live-check', 'launch'];
  const args = ['init', 'paid', 'next', 'approve', 'live-check', 'launch']
    .includes(cmd) ? [rec, ...rest] : rest;
  for (let i = 0; i < args.length; i += 2) {
    if (args[i]?.startsWith('--')) opts[args[i].slice(2)] = args[i + 1];
  }
  if (delivery.includes(cmd)) {
    const { deliveryCommand } = await import('./lib/delivery-cli.mjs');
    await deliveryCommand(cmd, file, rec, opts);
  } else if (cmd === 'init') init(file, opts);
  else if (cmd === 'step') step(file, rec, opts);
  else if (cmd === 'logo') logo(file, rec);
  else if (cmd === 'next') console.log(JSON.stringify(nextStep(read(file))));
  else if (cmd === 'pick') pick(file, rec);
  else if (cmd === 'motion') motion(file, rec);
  else if (cmd === 'build') {
    build(file, rec);
    if (opts.doc && !process.exitCode) {
      const { deliveryCommand } = await import('./lib/delivery-cli.mjs');
      await deliveryCommand('file-build', file, opts.doc, opts);
    }
  }
  else if (cmd === 'paid') pay(file, opts);
  else if (cmd === 'send') await send(file, rec, opts);
  else throw new Error('usage: visual-flow.mjs init|step <order.json> ...');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(err.message);
    process.exitCode = 2;
  });
}
