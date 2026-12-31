// A fact our checklist never asked for is our fault (5dq): a row on the
// team's list, which tells the Account Manager and holds no order. A paid
// order puts no question to the client.
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { heldList, writeList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import { teamRoot } from './held-rows.mjs';
import { NO_JOB } from './job-name.mjs';
import { heldScope } from './paid-held.mjs';

/** One row for each `matter` of an order; `why` follows the fault's name. */
export function tellTeam({ matter, seat, order, job, why }) {
  const of = order?.jobNumber ?? order?.orderId ?? job ?? NO_JOB;
  const file = path.join(teamRoot(), 'held.json');
  fs.mkdirSync(teamRoot(), { recursive: true });
  withFile(file, () => {
    const rows = heldList(file, of) ?? [];
    if (rows.some((r) => r.order === of && r.matter === matter)) return;
    // its own scope: a note to the team holds no run and keeps no sale
    const row = heldScope(() => heldRow({ order: of, matter, seat,
      why: `fault of our checklist: ${why}`, at: new Date().toISOString() }));
    writeList(file, [...rows, row]);
  });
}
