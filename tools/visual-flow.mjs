// Runs a website order's picture steps in order (LEDGER 4kp, 4kq, 4ku):
// no set before a chosen concept picture, no motion before an approved
// set, no approval by anyone but the creative director, five distinct
// concepts. It records each step and refuses one out of sequence.
//   node tools/visual-flow.mjs init <order.json> [--client n]
//     [--signed a,b]
//   node tools/visual-flow.mjs step <order.json> <record.json>
//     [--doc <document.json>]
//   node tools/visual-flow.mjs paid <order.json>
//   node tools/visual-flow.mjs send <order.json> <picture> --job <id>
//     [--to client] [--own-site yes]   (LEDGER 4kv: a client gets only
//     the watermarked preview until the order is paid and approved)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import {
  PICTURE_STEPS, approvalProblems, chainProblems, chosenProblems,
  citeProblems, clientGoProblems, conceptLoopProblems, conceptProblems,
  doneProblems, openPoints, selfSignProblems, sendProblems, startProblems,
} from './lib/step-loop.mjs';
import { readMark } from './lib/watermark.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');

const STEPS = ['website-concept', ...PICTURE_STEPS];

/** Every reason a record is refused for this order; [] when it stands. */
export function refusals(order, rec, doc, needs, producer) {
  const other = (order.records ?? []).filter((r) =>
    r.artifact !== rec.artifact);
  const out = [...startProblems(rec.artifact, order.signed, needs),
    ...chainProblems(rec.artifact, order.signed),
    ...openPoints(other), ...approvalProblems(rec),
    ...selfSignProblems(rec, producer)];
  if (rec.kind !== 'sign-off') return out;
  out.push(...doneProblems(rec));
  if (rec.artifact === 'website-concept') {
    out.push(...conceptLoopProblems(doc?.body), ...citeProblems(doc?.body),
      ...clientGoProblems(doc?.body));
  }
  if (rec.artifact === 'website-concept-pictures') {
    out.push(...conceptProblems(doc?.body?.concepts),
      ...chosenProblems(doc?.body));
  }
  return out;
}

function needsOf(step) {
  const org = read(path.join(root, 'org', 'org.json'));
  const life = loadLifecycle(root, org).data.artifacts[step];
  if (!life) throw new Error(`${step} is not in the lifecycle`);
  const made = read(path.join(root, 'org', 'artifacts.json')).artifacts
    .find((a) => a.id === step);
  return { needs: life.needs.map((n) => n.artifact),
    producer: made?.producer };
}

function init(file, opts) {
  write(file, { client: opts.client ?? 'fictional', signed:
    (opts.signed ?? '').split(',').filter(Boolean), paid: false,
    records: [], sent: [] });
  console.log(`order opened: ${file}`);
}

function step(file, recFile, opts) {
  const order = read(file);
  const rec = read(recFile);
  if (!STEPS.includes(rec.artifact)) {
    throw new Error(`${rec.artifact} is not a concept or picture step`);
  }
  const doc = opts.doc ? read(opts.doc) : undefined;
  const { needs, producer } = needsOf(rec.artifact);
  const bad = refusals(order, rec, doc, needs, producer);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.records.push(rec);
  if (rec.kind === 'sign-off') order.signed.push(rec.artifact);
  write(file, order);
  console.log(`RECORDED ${rec.artifact} ${rec.kind} by ${rec.role}`);
}

async function send(file, picture, opts) {
  const order = read(file);
  const to = opts.to ?? 'client';
  const marked = (await readMark(picture)) === opts.job;
  const bad = sendProblems({ to, marked, ownSite: opts['own-site'] === 'yes',
    paid: order.paid === true,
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
  const args = ['init', 'paid'].includes(cmd) ? [rec, ...rest] : rest;
  for (let i = 0; i < args.length; i += 2) {
    if (args[i]?.startsWith('--')) opts[args[i].slice(2)] = args[i + 1];
  }
  if (cmd === 'init') init(file, opts);
  else if (cmd === 'step') step(file, rec, opts);
  else if (cmd === 'paid') write(file, { ...read(file), paid: true });
  else if (cmd === 'send') await send(file, rec, opts);
  else throw new Error('usage: visual-flow.mjs init|step <order.json> ...');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(err.message);
    process.exitCode = 2;
  });
}
