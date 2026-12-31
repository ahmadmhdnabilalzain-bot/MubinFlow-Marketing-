// The spend gate refused a make (LEDGER 5dp): held at once with one row
// that says the cap and the sum, and not tried on every run. It is looked
// at again when the row is answered, the cap changes, or after 6 hours.
import { seatsOf } from './gen-loop-talk.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { rowsFor } from './gen-loop-part.mjs';
import { fileHeldIn, rowGoneIn, rowOn, rowsOff } from './held-file.mjs';
import { heldList } from './held-list.mjs';
import { CAP_FILE, UsageRefusal, usageContext } from './usage.mjs';
import { waitingAt } from './waiting-work.mjs';
import { keptPaid } from './needed-file.mjs';

const AGAIN_MS = 6 * 3_600_000;

/** What a person or a run can change of the cap. */
function capNow(dir) {
  const file = dir && path.join(dir, CAP_FILE);
  return JSON.stringify([usageContext().budgetUsd ?? null,
    process.env.MF_RUN_BUDGET_USD ?? null,
    file ? keptPaid(file, 'cap file', { dir })?.toString('utf8') ?? null
      : null]);
}

const rowsIn = (dir, on) => (dir ? [...heldList(path.join(dir, 'held.json'))
  ?? [], ...(fs.existsSync(path.join(dir, 'order.json'))
  ? JSON.parse(fs.readFileSync(path.join(dir, 'order.json'))).approvals ?? []
  : [])] : on.approvals ?? []);

/** `fn()`, which may be refused by the gate; `shelf` names the piece. */
export async function gated(ctx, shelf, fn) {
  const at = rowsFor(ctx);
  const dir = at.dir ?? shelf.dir;
  const matter = `${ctx.job.id}/gate`;
  const kept = waitingAt(dir && path.join(dir, 'gate', `${shelf.key}.json`));
  const had = kept.get();
  if (had && Date.now() - had.at < AGAIN_MS && had.cap === capNow(dir)
    && rowsIn(dir, at.on).some((r) => r.matter === matter)) {
    console.error(had.why);
    throw Object.assign(new UsageRefusal(had.why), { message: had.why });
  }
  try {
    const got = await fn();
    if (had) {
      if (dir) rowGoneIn(dir, matter);
      else rowsOff(at.on, [matter]);
      kept.drop();
    }
    return got;
  } catch (e) {
    if (!(e instanceof UsageRefusal)) throw e;
    console.error(e.message);
    kept.put({ at: Date.now(), cap: capNow(dir), why: e.message });
    const row = { order: at.order, matter, seat: seatsOf(ctx).maker,
      why: e.message };
    if (dir) fileHeldIn(dir, row);
    else rowOn(at.on, row);
    throw e;
  }
}
