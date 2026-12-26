// The small moves of a website order: the logo job, the client's pick,
// the choice of motion and a payment (LEDGER 4lo, 4lt, 4lu). Each
// records on the order file or says why it is refused.
import { designRich } from './rich-media-record.mjs';
import { forgetPaid } from './website-paid.mjs';
import fs from 'node:fs';
import { logoJobProblems } from './brand-source.mjs';
import { MOTIONS, motionChoiceProblems } from './order-wiring.mjs';
import { pickProblems } from './step-loop.mjs';
import { pickedIdOf } from './concept-set.mjs';
import { keepShown } from './option-keep.mjs';
import { keepOrderFile } from './order-profile.mjs';
import { keepOrder, readOrderText } from './order-file.mjs';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => keepOrder(p, v,
  { made: (o) => keepOrderFile(p, o) });

/** The moment of a pick or choice: its own date, else now. */
const nowOf = (rec) => (rec?.at ?? new Date().toISOString());

export function logo(file, recFile) {
  const order = readOrderText(file);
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
  const order = readOrderText(file);
  const p = read(pickFile);
  const card = pickedIdOf(order);
  const bad = card ? [`pick: ${card} is picked on its card; it is not `
    + 'asked again'] : pickProblems(p, order.job, order.pictures,
    order.shortlist);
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
  const order = readOrderText(file);
  const c = read(choiceFile);
  const bad = motionChoiceProblems(c, order);
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  // an earlier answer that is no longer offered is kept, not dropped
  const before = order.motion ? { motionBefore: order.motion } : {};
  const kept = keepShown({ ...order, ...before, motion: c, signed: [...new Set([
    ...order.signed, 'website-motion-choice'])] }, 'website-motion-choice',
  MOTIONS, c.motion, nowOf(c));
  // 5bb: a design made before the choice that lacks it is made again
  const rich = designRich(kept);
  if (rich && !rich.routes?.some((r) => r.kind === c.motion)) {
    kept.signed = kept.signed.filter((s) => s !== 'website-design'
      && s !== 'website-build');
    forgetPaid(file, 'website-design');
  }
  write(file, kept);
  console.log(`RECORDED the motion choice ${c.motion} by ${c.by.role}`);
}
