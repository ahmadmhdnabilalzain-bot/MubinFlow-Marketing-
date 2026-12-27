// The approval run the approval probes drive: the real approve() on the
// real matrix, with recorded answers only the seat named could give.
import 'tsx';
import { counted } from './calls.mjs';
import { DONE, makes, reading } from './plant.mjs';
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
  answer: { words: 'I cut what I could; the rest carries the offer.' },
  confirm: { settled: true, words: 'I take the decision.' },
  rule: { stands: true, words: 'Use the shorter line.' },
  have: { confirmed: true, words: 'I have the ruling.' },
  same: { same: false, words: 'A new matter.' } }[i.kind]);

/** `by[seat]` answers that seat's reviews in turn, then repeats. */
export const seats = (by) => async (i) => (i.kind === 'review'
  ? (by[i.seat].length > 1 ? by[i.seat].shift() : by[i.seat][0])()
  : spoken(i));

// one piece for each list of talks, changed only by a maker told the ruling
const pieces = new WeakMap();

/** An honest maker and judge: the rework changes the piece where its
 * words carry the ruling, the maker then says it has made it, and a
 * reading of the changed piece passes only the changed one. */
function honest(talks, o) {
  if (!pieces.has(talks)) pieces.set(talks, { text: 'piece' });
  const piece = pieces.get(talks);
  return {
    work: o.work ?? (() => piece.text),
    rework: counted(async (artifact, words, by) => {
      piece.text += makes(words);
      await o.rework?.(artifact, words, by);
    }),
    ask: async (i) => {
      if (i.kind === 'answer' && i.ruling) {
        return { words: 'I made the change.', confirmed: true };
      }
      if (i.closing && piece.text.includes(DONE)) return ok();
      return o.ask(i);
    },
  };
}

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

/** The second read's stand-in goes in only by approve() itself. */
const read = (o) => {
  const talks = o.talks ?? [];
  const h = honest(talks, o);
  return approve({ artifact: 'copy-deliverable', matrix, agents,
    order: 'J1', ...o, talks: onDisk(talks), work: h.work,
    ask: reads(counted(h.ask)), rework: h.rework,
    secondRead: counted(o.secondRead) });
};

/** One approval, decided and filed on its order as the command does. */
export async function run(o) {
  if (o.secondRead) return read(o);
  const { artifact = 'copy-deliverable', talks = [], ...more } = o;
  onDisk(talks);
  const h = honest(talks, o);
  const file = fileOf(talks);
  const order = { ...JSON.parse(fs.readFileSync(file, 'utf8')), talks };
  const save = () => fs.writeFileSync(file, JSON.stringify(order));
  try {
    return await decideOnOrder(order, artifact, { matrix, agents, ...more,
      save, work: h.work, ask: reads(counted(h.ask)), rework: h.rework });
  } finally { save(); }
}
