// The small moves of a website order: the logo job, the client's pick,
// the choice of motion and a payment (LEDGER 4lo, 4lt, 4lu). Each
// records on the order file or says why it is refused.
import fs from 'node:fs';
import { logoJobProblems } from './brand-source.mjs';
import { motionChoiceProblems } from './order-wiring.mjs';
import { pickProblems } from './step-loop.mjs';
import { keepShown } from './option-keep.mjs';

const MOTIONS = ['static', '3d', 'animated'];

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2)
  + '\n');

/** The moment of a pick or choice: its own date, else now. */
const nowOf = (rec) => (rec?.at ?? new Date().toISOString());

export function logo(file, recFile) {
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

export function pick(file, pickFile) {
  const order = read(file);
  const p = read(pickFile);
  const bad = pickProblems(p, order.job, order.pictures, order.shortlist);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  const kept = keepShown({ ...order, picks: [...(order.picks ?? []), p] },
    'website-concept-pictures', p.order, p.pick, nowOf(p));
  write(file, kept);
  console.log(`RECORDED the ${p.by?.role}'s pick ${p.pick}`);
}

export function motion(file, choiceFile) {
  const order = read(file);
  const c = read(choiceFile);
  const bad = motionChoiceProblems(c, order);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  const kept = keepShown({ ...order, motion: c, signed: [...new Set([
    ...order.signed, 'website-motion-choice'])] }, 'website-motion-choice',
  MOTIONS, c.motion, nowOf(c));
  write(file, kept);
  console.log(`RECORDED the motion choice ${c.motion} by ${c.by.role}`);
}

/** Records a payment: of the job's own order, or with --order of the
 * order named (which does not pay this job's build). */
export function pay(file, opts) {
  const o = read(file);
  const id = opts.order ?? o.orderId;
  write(file, { ...o, payments: [...(o.payments ?? []),
    { order: id, paid: true }] });
  console.log(`PAID order ${id}`);
}
