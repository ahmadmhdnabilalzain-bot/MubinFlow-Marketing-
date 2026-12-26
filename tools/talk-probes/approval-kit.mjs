// The approval run the approval probes drive: the real approve() on the
// real matrix, with recorded answers only the seat named could give.
import 'tsx';
import { counted } from './calls.mjs';
import { reading } from './plant.mjs';
import fs from 'node:fs';
import { loadApprovals } from '../lib/approvals.mjs';
import { approve } from '../lib/approval-run.mjs';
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

/** A review and a consult only read; `rework` is what makes. */
const reads = (ask) => {
  const look = reading(ask);
  return (i) => (['review', 'consult', 'same'].includes(i.kind)
    ? look : ask)(i);
};

export const run = (o) => approve({ artifact: 'copy-deliverable', matrix,
  agents, order: 'J1', ...o, talks: onDisk(o.talks ?? []),
  ask: reads(counted(o.ask)),
  rework: counted(o.rework ?? (async () => {})),
  ...(o.secondRead ? { secondRead: counted(o.secondRead) } : {}) });
