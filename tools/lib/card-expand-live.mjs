// The picked card written out by the flow's own `make website-concept`
// (LEDGER 4yg step 8), so its maker, gates and review hold (4ua) are the
// same as on the command line. The client's pick is filed on the order
// as a card pick first; a refusal is returned with the flow's words.
import fs from 'node:fs';
import { takeCardPick } from './card-pick.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { readOrder } from './card-record.mjs';

export const CLIENT_WORDS = 'Picked by the client on their own page';

/** The client's own words on the latest pick of this card, else the
 * standard ones. */
const wordsOf = (order, pick) => (order.picks ?? [])
  .findLast((p) => p.pick === pick)?.comments?.trim() || CLIENT_WORDS;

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
    const got = takeCardPick(order, file, { ids: [pick],
      words: wordsOf(order, pick), fixes: {} }, order.client,
    new Date().toISOString(), 'client');
    if (got.problems.length > 0) {
      return { ok: false, code: 'failed',
        message: `website-concept: ${got.problems.join('; ')}` };
    }
    writeAtomic(file, `${JSON.stringify(got.order, null, 2)}\n`);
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
  return { ok: false, code: 'failed',
    message: `website-concept: ${refusedWords(lines)}` };
}

/** The flow's refusals as whoever is told of them reads them: where a
 * line names the file of reasons, its whole text follows. */
export function refusedWords(lines) {
  const said = lines.filter((l) => l.startsWith('REFUSED')).join('; ');
  const file = /every reason, in full: (.+)\)$/m.exec(said)?.[1];
  return `${said || 'refused'}${file
    ? `\n${fs.readFileSync(file, 'utf8')}` : ''}`;
}
