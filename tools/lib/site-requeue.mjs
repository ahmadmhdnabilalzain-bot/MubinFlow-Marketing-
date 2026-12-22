// A website document in the signed list that the client has not approved
// and that no longer waits for them (a seat signed it, or it changed
// since) goes back to waiting. With no filed document to show, or after a
// hand edit, it is only taken off the list, so `make` makes it again.
import fs from 'node:fs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { uae } from './make-util.mjs';
import { clientApproved, SITE_APPROVED } from './site-approval.mjs';

const stuck = (order) => SITE_APPROVED.filter((a) => order.signed?.includes(a)
  && !order.awaiting?.some((w) => w.artifact === a)
  && !clientApproved(order, a));

/** The wait for the client on the document as filed; null when there is
 * none that may be shown to them. */
function waitFor(order, artifact) {
  const made = order.records?.findLast((r) => r.artifact === artifact
    && r.kind === 'make');
  const doc = made?.files?.[0];
  if (!doc || made.handEdited?.length || !fs.existsSync(doc)) return null;
  const { envelope } = JSON.parse(fs.readFileSync(doc, 'utf8'));
  return { artifact, version: envelope?.version ?? 1, since: uae(Date.now()),
    doc };
}

/** Returns the artifacts it moved; writes the order only when it did. */
export function requeueUnapproved(file) {
  const order = readOrderFile(file);
  const moved = stuck(order);
  if (!moved.length) return moved;
  for (const artifact of moved) {
    const wait = waitFor(order, artifact);
    order.signed = order.signed.filter((a) => a !== artifact);
    if (wait) order.awaiting = [...(order.awaiting ?? []), wait];
    console.log(`${wait ? 'WAITS' : 'MAKE AGAIN'} ${artifact}: the client `
      + 'has not approved it');
  }
  writeOrderFile(file, order);
  return moved;
}
