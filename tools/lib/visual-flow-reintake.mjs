// A new signed intake for an open order (LEDGER 4pr): the client
// changed the deliverable list after confirming, before any step was
// recorded. The order takes the new intake and what `init` derives from
// it (brand, sector, benchmarks, assets); the old intake file is kept
// as superseded in the job folder and logged in the order's history.
import fs from 'node:fs';
import path from 'node:path';
import {
  intakeIdentityProblems, openedOrder, orderBegan, refuse,
} from './visual-flow-init.mjs';
import { commandNow } from './hand-in.mjs';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const KEYS = ['brand', 'guidelinesOrdered', 'logoOrder', 'sector',
  'sectorWords', 'sectorNew', 'scenario', 'intake', 'benchmarks',
  'assetsMissing', 'directionPicked'];

/** Why the order cannot take a new intake now; [] when it can. */
export function reintakeProblems(order, signed) {
  const out = [];
  if (order.intake?.kind !== 'chat') {
    out.push('only an order opened on a signed intake takes a new one');
  }
  if (orderBegan(order)) {
    out.push('a step is already recorded beyond init: the intake can '
      + 'no longer be replaced');
  }
  if (intakeIdentityProblems(signed, order.client, order.orderId)
    .length > 0) {
    out.push('the new intake is for another client or order');
  }
  return out;
}

/** `reintake <order.json> --intake <signed>`. */
export function reintake(file, opts) {
  const order = read(file);
  if (!opts.intake || opts.intake === true) {
    return refuse(['reintake needs --intake <signed-intake.json>']);
  }
  let signed;
  try { signed = read(opts.intake); } catch (e) {
    return refuse([`the signed intake cannot be read: ${
      e.message}`]);
  }
  const bad = reintakeProblems(order, signed);
  if (!bad.length && !fs.existsSync(order.intake.file)) {
    const named = order.intake.file;
    const home = path.dirname(path.resolve(file));
    const from = fs.existsSync(path.resolve(home, named)) ? home : null;
    const argv = [process.argv[1], 'reintake', path.resolve(file),
      '--intake', path.resolve(opts.intake)];
    bad.push(`the order ${path.resolve(file)} names its current intake `
      + `${named}, not found from ${process.cwd()}: nothing to keep. Type `
      + `this${from ? '' : `, with FOLDER the one that holds ${named}`}: ${
        commandNow({}, argv, from ?? 'FOLDER')}`);
  }
  if (bad.length > 0) return refuse(bad);
  const opened = openedOrder({ intake: opts.intake, job: order.job,
    client: order.client, 'order-id': order.orderId,
    guidelines: order.guidelinesOrdered ? 'yes' : undefined,
    'logo-order': order.logoOrder?.id });
  if (opened.problems) return refuse(opened.problems);
  const at = new Date().toISOString();
  const dir = path.join(path.dirname(path.resolve(file)),
    'superseded-intakes');
  const kept = path.join(dir, `${at.replace(/[:.]/g, '-')}-${
    path.basename(order.intake.file)}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(order.intake.file, kept);
  const next = { ...order };
  for (const k of KEYS) next[k] = opened.order[k];
  next.intakeHistory = [...(order.intakeHistory ?? []), { at,
    superseded: order.intake.file, kept,
    replacedBy: opts.intake }];
  fs.writeFileSync(file, JSON.stringify(next, null, 2) + '\n');
  console.log(`intake replaced: ${file} (old kept as ${kept})`);
}
