// The road from the contact check to the copywriter: the filed website
// copy goes back with the faults on it, and the flow's own `make` has
// its writer revise it point by point.
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { docOf, logEvent, openMakeHost } from './make-util.mjs';
import { CHECK_ASK } from './site-remake.mjs';
import { uaeToday } from './uae-today.mjs';

const COPY = 'website-copy';
const no = (why) => ({ ok: false, code: 'failed', told: true,
  message: `contact check: ${why}` });

/** The copy moved back in the store, the faults first among its open
 * items; else why not. */
async function sendBack(w, asks) {
  const found = await docOf(w, COPY);
  if (!found) return 'no website copy is filed';
  const today = uaeToday(Date.now());
  const moved = w.e.marketingApplyMove(found.record.envelope, {
    kind: 'source-corrected', by: 'creative-director', date: today,
    reason: 'a page does not lead a visitor to contact or buy' },
  { today, major: false, newerSignedOff: false });
  if (!moved.ok) return `the copy cannot be returned: ${moved.message}`;
  const openItems = [...asks.map((a) => ({
    item: `${CHECK_ASK}${a}`.slice(0, 300), owner: 'copywriter' })),
  ...(moved.envelope.openItems ?? [])];
  const put = await w.store.replace(w.client, 'document', { ...found.record,
    envelope: { ...moved.envelope, openItems } }, found.version);
  if (!put.ok) return put.message;
  await logEvent(w, { kind: 'agent', id: 'creative-director' }, 'order-file',
    COPY, `${COPY}-v${found.record.envelope.version}`,
    'the contact check sent the copy back to its writer');
  return null;
}

/** Returns the copy and has it made again. `flow`: the order's flow. */
export async function returnCopy(file, asks, { flow, jobNumber }) {
  const order = readOrder(file);
  const w = await openMakeHost(file, order);
  try {
    const bad = await sendBack(w, asks);
    if (bad) return no(bad);
  } finally { await w.close(); }
  const now = readOrder(file);
  writeOrder(file, { ...now, awaiting: (now.awaiting ?? [])
    .filter((a) => a.artifact !== COPY) });
  process.exitCode = 0;
  await flow.main(['make', file, COPY, '--job-number', jobNumber]);
  const failed = process.exitCode;
  process.exitCode = 0;
  return failed ? no('the copy was not revised') : { ok: true };
}
