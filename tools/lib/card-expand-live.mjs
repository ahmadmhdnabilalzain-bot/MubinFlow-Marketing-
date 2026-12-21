// The picked card written out by the flow's own `make website-concept`
// (LEDGER 4yg step 8), so its maker, gates and review hold (4ua) are the
// same as on the command line. The client's pick is filed on the order
// as a card pick first; a refusal is returned with the flow's words.
import { cardPickRecord } from './card-pick.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { readOrder } from './card-record.mjs';

export const CLIENT_WORDS = 'Picked by the client on their own page';

/** `req`: { pick, file, jobNumber }; `flow`: the flow's `main`. */
export async function expandViaFlow({ pick, file, jobNumber }, flow) {
  if (!flow) return { ok: false, code: 'not-connected',
    message: 'website-concept: no flow is joined to write the card out' };
  const order = readOrder(file);
  const had = order.ownerPick?.card?.id;
  if (had && had !== pick) {
    return { ok: false, code: 'failed', message: `website-concept: ${had} `
      + 'is already picked; no other concept is written' };
  }
  if (!had) {
    const ownerPick = cardPickRecord(file, { ids: [pick],
      words: CLIENT_WORDS, fixes: {} }, order.client,
    new Date().toISOString());
    writeAtomic(file, `${JSON.stringify({ ...readOrder(file), ownerPick },
      null, 2)}\n`);
  }
  const lines = [];
  const log = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  process.exitCode = 0;
  try {
    await flow.main(['make', file, 'website-concept', '--job-number',
      jobNumber]);
  } finally { console.log = log; }
  const refused = Boolean(process.exitCode);
  process.exitCode = 0;
  if (!refused) return { filed: true };
  return { ok: false, code: 'failed', message: `website-concept: ${lines
    .filter((l) => l.startsWith('REFUSED')).join('; ') || 'refused'}` };
}
