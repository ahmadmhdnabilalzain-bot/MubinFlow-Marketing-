// The approval run the approval probes drive: the real approve() on the
// real matrix, with recorded answers only the seat named could give.
import 'tsx';
import { counted } from './calls.mjs';
import { reading } from './plant.mjs';
import fs from 'node:fs';
import { loadApprovals } from '../lib/approvals.mjs';
import os from 'node:os';
import path from 'node:path';
import { approve } from '../lib/approval-run.mjs';
import { decideOnOrder } from '../lib/approval-gate.mjs';
import { onDisk } from './shelf.mjs';

const root = new URL('../..', import.meta.url).pathname;
export const matrix = loadApprovals(root);
const agents = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'))
  .agents.map((a) => a.id);

export const ok = () => ({ verdict: 'approve', reasons: ['reads well'] });
export const back = () => ({ verdict: 'return', reasons: ['line 1 is long'] });

/** What a seat that is not reviewing would answer. */
const spoken = (i) => ({
  consult: { stance: 'approve', reasons: ['the tone holds'] },
  answer: { words: 'I cut what I could; the rest carries the offer.',
    // asked on a ruling, the maker says whether the work is made
    ...(i.ruling && { confirmed: true }) },
  confirm: { settled: true, words: 'I take the decision.' },
  rule: { stands: true, words: 'Use the shorter line.' },
  have: { confirmed: true, words: 'I have the ruling.' },
  same: { same: false, words: 'A new matter.' } }[i.kind]);

/** `by[seat]` answers that seat's reviews in turn, then repeats. */
export const seats = (by) => async (i) => (i.kind === 'review'
  ? (by[i.seat].length > 1 ? by[i.seat].shift() : by[i.seat][0])()
  : spoken(i));

/** A review and a consult only read; `rework` is what makes. */
const reads = (ask) => {
  const look = reading(ask);
  return (i) => (['review', 'consult', 'same'].includes(i.kind)
    ? look : ask)(i);
};

// one order file for each list of talks, kept as `approve` keeps it
const files = new WeakMap();
const fileOf = (talks) => {
  if (!files.has(talks)) {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'appr-')),
      'order.json');
    fs.writeFileSync(file, '{"jobNumber":"J1"}');
    files.set(talks, file);
  }
  return files.get(talks);
};

/** The maker as the command has one: what it makes from its reasons is the
 * work that stands after. */
export function standMaker(rework) {
  let doc = 'the first draft';
  const make = counted(async (_a, why) => `reworked: ${why.join(' ')}`);
  return { work: () => doc, rework: async (...a) => {
    await rework?.(...a);
    const made = await make(...a);
    if (typeof made === 'string') doc = made;
  } };
}

// one maker for each list of talks, as one order has
const makers = new WeakMap();
const makerFor = (talks, rework) => {
  if (!makers.has(talks)) makers.set(talks, standMaker());
  const m = makers.get(talks);
  return { work: m.work, rework: async (...a) => {
    await rework?.(...a);
    await m.rework(...a);
  } };
};

/** The second read's stand-in goes in only by approve() itself. */
const read = (o) => approve({ artifact: 'copy-deliverable', matrix, agents,
  order: 'J1', ...o, talks: onDisk(o.talks ?? []),
  ask: reads(counted(o.ask)),
  ...(o.stand ? makerFor(o.talks, o.rework)
    : { rework: counted(o.rework ?? (async () => {})) }),
  secondRead: counted(o.secondRead) });

/** One approval, decided and filed on its order as the command does. */
export async function run(o) {
  if (o.secondRead) return read(o);
  const { artifact = 'copy-deliverable', talks = [], stand, ...more } = o;
  onDisk(talks);
  const file = fileOf(talks);
  const order = { ...JSON.parse(fs.readFileSync(file, 'utf8')), talks };
  const save = () => fs.writeFileSync(file, JSON.stringify(order));
  try {
    return await decideOnOrder(order, artifact, { matrix, agents, ...more,
      save, ask: reads(counted(o.ask)),
      ...(stand ? makerFor(talks, o.rework)
        : { rework: counted(o.rework ?? (async () => {})) }) });
  } finally { save(); }
}
