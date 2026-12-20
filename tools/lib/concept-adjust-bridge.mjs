// The client's agreed concept adjustment (LEDGER 4rq) from the concept
// chat's record to the order file's `concept-adjust` amendment, so the
// flow picks it up. It goes through the flow's own `amend` command
// (visual-flow-amend `amendCommand`): the same checks, the same log
// in the job's history, the client's words verbatim; nothing is
// written by hand. It is not a revision round and not a third set.
// After the pick is locked (4rn, 4rk) only the picked concept may be
// adjusted: an adjustment of another concept stays out of the order.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ADJUST_KIND } from './concept-more.mjs';
import { amendCommand, amendmentsOf } from './visual-flow-amend.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 2)
  + '\n');

/** Whether the order already holds this adjustment, word for word. */
export const adjustmentOn = (order, a) => amendmentsOf(order).some((m) =>
  m.said === a.said && m.changes.some((c) => c.kind === ADJUST_KIND
    && c.name === a.concept && c.to === a.change));

/** Puts one record on the order through `amend`; `refused` when the
 * flow's checks say no (the order is then as it was). */
async function put(file, a) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'adjust-'));
  const changes = path.join(dir, 'changes.json');
  write(changes, { changes: [{ kind: ADJUST_KIND, action: 'change',
    name: a.concept, to: a.change }] });
  const code = process.exitCode;
  try {
    const before = amendmentsOf(read(file)).length;
    await amendCommand(file, { said: a.said, by: 'client', changes },
      { read, write });
    const done = amendmentsOf(read(file)).length > before;
    if (!done) process.exitCode = code;
    return done ? 'taken' : 'refused';
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** What each adjustment became, oldest first: `had` (already on the
 * order), `taken`, `refused` (the flow's checks) or `outside` (the pick
 * is locked and this is another concept). `locked` is the picked
 * concept once the pick is locked, else null. */
export async function takeAdjustments(file, list, locked = null) {
  const out = [];
  const sorted = [...list].sort((x, y) => x.n - y.n);
  for (const a of sorted) {
    if (adjustmentOn(read(file), a)) out.push({ n: a.n, status: 'had' });
    else if (locked !== null && a.concept !== locked) {
      out.push({ n: a.n, status: 'outside' });
    } else out.push({ n: a.n, status: await put(file, a) });
  }
  return out;
}
