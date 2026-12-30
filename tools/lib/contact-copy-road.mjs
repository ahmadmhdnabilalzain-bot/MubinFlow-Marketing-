// The road from the contact check to the copywriter: the filed website
// copy goes back with the faults on it, and the flow's own `make` has
// its writer revise it point by point.
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { docOf, logEvent, openMakeHost } from './make-util.mjs';
import { changeTalk, talksIn } from './contact-talks-file.mjs';
import { CHECK_ASK } from './site-remake.mjs';
import { unsettled } from './talk-state.mjs';
import { uaeToday } from './uae-today.mjs';

const COPY = 'website-copy';
const no = (why) => ({ ok: false, code: 'failed', told: true,
  message: `contact check: ${why}` });

const BY = 'cro-specialist';

const RULED = ' The manager ruled: ';
const ITEM = 300;

/** The words kept whole on the copywriter's open talk, for the writer's
 * task to be built from; the talk's id, or undefined where none is. */
export function keepWords(file, asks) {
  const talk = talksIn(file).findLast((t) => t.to === 'copywriter'
    && t.asker === BY && unsettled(t));
  if (!talk) return undefined;
  changeTalk(file, talk.id, (t) => ({ ...t, said: asks.join(' | ') }));
  return talk.id;
}

/** The open item: one line with a short finding, that the manager ruled
 * where they did, and the talk with the whole words. With no talk, each
 * ask whole, or nothing. */
function lineItems(asks, talk) {
  if (!talk) {
    const items = asks.map((a) => `${CHECK_ASK}${a}`);
    return items.every((i) => i.length <= ITEM) ? items : null;
  }
  const short = asks.map((a) => a.split(RULED)[0]).join(' | ');
  const ruled = asks.some((a) => a.includes(RULED))
    ? ' The manager ruled.' : '';
  const tail = `${ruled} (talk ${talk})`;
  const room = ITEM - CHECK_ASK.length - tail.length;
  return [`${CHECK_ASK}${short.length <= room ? short
    : `${short.slice(0, room - 1)}…`}${tail}`];
}

/** The copy moved back in the store, the faults first among its open
 * items; else why not. The Conversion Specialist sends it, and `asks`
 * are its own findings, kept whole on `talk`. */
export async function sendBack(w, asks, talk) {
  const said = asks.join(' | ');
  if (!said.trim()) return 'the Conversion Specialist gave no words';
  const items = lineItems(asks, talk);
  if (!items) return 'a long ask has no talk to keep its words';
  // the move and the log hold 300: never a cut ruling, a pointer instead
  const words = said.length <= ITEM ? said
    : `Contact check: ${asks.length} asks, whole on talk ${talk}.`;
  const found = await docOf(w, COPY);
  if (!found) return 'no website copy is filed';
  const today = uaeToday(Date.now());
  const moved = w.e.marketingApplyMove(found.record.envelope, {
    kind: 'source-corrected', by: BY, date: today, reason: words },
  { today, major: false, newerSignedOff: false });
  if (!moved.ok) return `the copy cannot be returned: ${moved.message}`;
  const openItems = [...items.map((item) => ({ item, owner: 'copywriter' })),
  ...(moved.envelope.openItems ?? [])];
  const put = await w.store.replace(w.client, 'document', { ...found.record,
    envelope: { ...moved.envelope, openItems } }, found.version);
  if (!put.ok) return put.message;
  await logEvent(w, { kind: 'agent', id: BY }, 'order-file', COPY,
    `${COPY}-v${found.record.envelope.version}`, words);
  return null;
}

/** Returns the copy and has it made again. `flow`: the order's flow. */
export async function returnCopy(file, asks, { flow, jobNumber }) {
  const order = readOrder(file);
  const w = await openMakeHost(file, order);
  try {
    const bad = await sendBack(w, asks, keepWords(file, asks));
    if (bad) return no(bad);
  } finally { await w.close(); }
  const now = readOrder(file);
  writeOrder(file, { ...now, awaiting: (now.awaiting ?? [])
    .filter((a) => a.artifact !== COPY) });
  // an earlier failure of this run stands, whatever the revision does
  const before = process.exitCode;
  process.exitCode = 0;
  let failed;
  try {
    await flow.main(['make', file, COPY, '--job-number', jobNumber]);
  } finally {
    failed = process.exitCode;
    process.exitCode = before;
  }
  return failed ? no('the copy was not revised') : { ok: true };
}
