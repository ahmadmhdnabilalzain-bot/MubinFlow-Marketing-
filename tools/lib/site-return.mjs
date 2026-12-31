// The client asks for a change to one website document instead of
// approving it: `signoff <order> <artifact> --change "<note>" --by x`.
// The store's own `client-return` move sends that one document back,
// with the note on it as an open item, so the next `make` has its maker
// revise it and file it to wait again. The others stay waiting.
import { waitFile } from './wait-file.mjs';
import { writeAtomic } from './atomic-write.mjs';
import path from 'node:path';
import {
  docOf, json, logEvent, openMakeHost, refuse, uae,
} from './make-util.mjs';
import { PRODUCER } from './site-doc-frame.mjs';
import { SITE_APPROVED } from './site-approval.mjs';
import { uaeToday } from './uae-today.mjs';
import { overName, overNote } from './client-bounds.mjs';

// what the client approves is what the client may ask to change
export const CHANGEABLE = SITE_APPROVED;

/** The client's words as kept, whole: no leading dash (it would read as
 * a flag to the command). */
export const noteOf = (v) => String(v).replace(/^[\s-]+/, '').trim();

/** The document returned in the product store, the note on it. */
async function sendBack(w, artifact, version, who, note) {
  const found = await docOf(w, artifact, version);
  if (!found) return `no ${artifact} v${version} in the product store`;
  const asked = `The client asks: ${note}`;
  // returned by a run that stopped before the order was written: the
  // rest is still to be done, not refused
  if (found.record.envelope.status === 'changes-requested'
    && found.record.envelope.openItems?.[0]?.item === asked) return null;
  const today = uaeToday(Date.now());
  const moved = w.e.marketingApplyMove(found.record.envelope,
    { kind: 'client-return', name: who, role: 'client', date: today },
    { today, major: false, newerSignedOff: false });
  if (!moved.ok) return moved.message;
  // first, so that the maker reads the client's words before the rest
  const openItems = [{ item: asked, owner: PRODUCER[artifact] },
  ...(moved.envelope.openItems ?? [])];
  const put = await w.store.replace(w.client, 'document', { ...found.record,
    envelope: { ...moved.envelope, openItems } }, found.version);
  return put.ok ? null : put.message;
}

export async function returnSiteDoc(fileName, artifact, opts, deps) {
  const order = deps.read(fileName);
  const mark = order.awaiting?.find((a) => a.artifact === artifact);
  const note = noteOf(opts.change);
  const who = String(opts.by ?? order.client);
  if (!CHANGEABLE.includes(artifact) || !mark) {
    return refuse(['signoff-not-awaiting: nothing waits']);
  }
  if (!note || opts.change === true) {
    return refuse(['signoff-change: say what should change']);
  }
  const long = overNote(note) ?? overName(who);
  if (long) return refuse([`signoff-long: ${long}`]);
  const w = await openMakeHost(fileName, order);
  try {
    const version = mark.version ?? 1;
    const bad = await sendBack(w, artifact, version, who, note);
    if (bad) return refuse([`signoff-store: ${bad}`]);
    const doc = (await docOf(w, artifact, version)).record;
    writeAtomic(waitFile(fileName, order, mark.doc), json({
      envelope: doc.envelope, body: doc.body }));
    order.awaiting = order.awaiting.filter((a) => a !== mark);
    order.docChanges = [...(order.docChanges ?? []),
      { artifact, version, note, by: who, at: uae(Date.now()) }];
    await logEvent(w, { kind: 'client', id: who }, 'order-file', artifact,
      `${artifact}-v${version}`, `${who} asked for a change to `
      + `${artifact}`);
    deps.write(fileName, order);
    console.log(`RETURNED ${artifact}: the change is with its maker`);
  } finally { await w.close(); }
}
