// The held rows of a logo order (tools/lib/held-row.mjs), for every step
// of it: a step that ends with a talk held files its row, the host raises
// the alarm from the row, and the answer is carried back to the talk.
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { orderRows } from './held-rows.mjs';
import { gateJob } from './job-name.mjs';
import { sweepHeld } from './held-sweep.mjs';
import { releaseRow } from './talk-release.mjs';
import { talkFiles } from './talk-files.mjs';
import { liftRead } from './talk-gate.mjs';

const orderFile = (dir) => path.join(dir, 'order.json');
/** An order's rows are under its own id, and its paid calls' under the
 * job they spend in. */
const jobsOf = (order) => [order, gateJob(`logo-${order}`)];
const rowsOf = (dir, order) => jobsOf(order)
  .flatMap((j) => orderRows(orderFile(dir), j));
const heldAs = (rows) => ({ ok: false, code: 'held', held: rows,
  message: rows.map((r) => r.why).join('; ') });

/** What `run` made; where it could not go on because a talk or an
 * approval holds, the rows that say so. */
export async function heldRoad(dir, order, run) {
  let made;
  let fault;
  try {
    made = await run();
  } catch (e) {
    fault = e;
  }
  if (made?.ok) {
    // a talk file that reads again ends its row on a good step too
    liftRead(dir, talkFiles(dir));
    // a send with no answer is never passed over
    const lost = rowsOf(dir, order).filter((r) => r.lost);
    return lost.length ? heldAs(lost) : made;
  }
  const marked = sweepHeld(orderFile(dir), order);
  // an approval can hold with no talk left open: it has its row too
  const { stopped, ...said } = made ?? {};
  if (stopped && !rowsOf(dir, order).length) {
    fileHeldIn(dir, { order, ...stopped, why: said.message });
  }
  const rows = marked(rowsOf(dir, order));
  if (rows.length) return heldAs(rows);
  if (fault) throw fault;
  return said;
}

/** The answer to a row's alarm: its talk reopened, the row taken away. */
export const releaseLogo = (dir, order, said) => releaseRow(
  orderFile(dir), jobsOf(order).find((j) => orderRows(orderFile(dir), j)
    .some((r) => r.matter === said.matter)) ?? order, said);
