// A document that waits for the client is built again, as our own act,
// when the source of its code-filled rows was corrected since. The
// client's words on a returned one reach the writer with the facts.
import fs from 'node:fs';
import { withWording } from './client-wording.mjs';
import { codeChanged } from './site-code-rows.mjs';
import { factsOf, factsProblems } from './site-facts.mjs';
import { docOf } from './make-host.mjs';
import { PRODUCER } from './site-doc-frame.mjs';
import { byLanguage } from './site-page-text.mjs';
import { uaeToday } from './uae-today.mjs';
import { waitFile } from './wait-file.mjs';
import { conceptOf } from './website-makers.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const REASON = 'source corrected before the client\'s approval';
const ASK = 'The client asks: ';
/** How our contact check words what it asks of the copywriter. */
export const CHECK_ASK = 'Our contact check asks: ';

/** The most an open item holds (the hand-off envelope). */
const ITEM = 300;

/** `text` after `prefix`, as open items: nothing is cut. A long one goes
 * in numbered parts, broken between words where it can be. */
export function itemsOf(prefix, text) {
  if (prefix.length + text.length <= ITEM) return [`${prefix}${text}`];
  const room = ITEM - prefix.length - '(part 999 of 999) '.length;
  const parts = [];
  for (let left = text.trim(); left;) {
    const at = left.length <= room ? left.length
      : left.lastIndexOf(' ', room);
    const end = at > 0 ? at : room;
    parts.push(left.slice(0, end));
    left = left.slice(end).trim();
  }
  return parts.map((p, i) => `${prefix}(part ${i + 1} of ${
    parts.length}) ${p}`);
}

export const asksOf = (envelope) => list(envelope?.openItems)
  .flatMap((o) => [ASK, CHECK_ASK].filter((p) => o.item.startsWith(p))
    .map((p) => o.item.slice(p.length)));

/** The waiting document's file, when its source no longer gives it. */
export function staleFile(fileName, order, wait) {
  const facts = factsOf(order);
  if (factsProblems(facts).length > 0) return null;
  const file = waitFile(fileName, order, wait.doc);
  const body = byLanguage(wait.artifact,
    JSON.parse(fs.readFileSync(file, 'utf8')).body);
  // the client's later wording is in the facts: read the document with it
  return codeChanged(wait.artifact, facts, withWording(conceptOf(order),
    order), withWording(body, order)) ? file : null;
}

/** Signed off, waiting, not approved: back to its maker in the store. A
 * run that died after this move finds it moved and goes on. */
export async function reopenStored(w, artifact, version) {
  const found = await docOf(w, artifact, version);
  if (!found) throw new Error(`no ${artifact} v${version} in the store`);
  if (found.record.envelope.status === 'changes-requested') return;
  const today = uaeToday(Date.now());
  const moved = w.e.marketingApplyMove(found.record.envelope,
    { kind: 'source-corrected', by: PRODUCER[artifact], date: today,
      reason: REASON },
    { today, major: false, newerSignedOff: false });
  if (!moved.ok) throw new Error(`${artifact}: ${moved.message}`);
  const put = await w.store.replace(w.client, 'document',
    { ...found.record, envelope: moved.envelope }, found.version);
  if (!put.ok) throw new Error(`${artifact}: ${put.message}`);
}
