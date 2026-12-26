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

/** An item whose whole words are kept on the talk it names. */
const ON_TALK = /\(talk ([^)]+)\)$/;
export const talkOf = (item) => ON_TALK.exec(item)?.[1];

/** The words of an ask: whole, from the talk's record where the item
 * names one, for an item holds only 300 characters of them. */
function wordsOf(one, order) {
  const id = talkOf(one);
  if (!id) return one;
  const said = list(order?.contactTalks).find((t) => t.id === id)?.said;
  if (!said) throw new Error(`no words are kept on talk ${id}`);
  return said;
}

/** Who asks, as a writer is told: the client, or our own check. */
export const askedBy = (ours) => (ours ? CHECK_ASK : ASK);

/** Each ask as its item words it; `ours`: our check's, not the
 * client's. */
export const askItems = (envelope) => list(envelope?.openItems)
  .flatMap((o) => [ASK, CHECK_ASK].filter((p) => o.item.startsWith(p))
    .map((p) => ({ text: o.item.slice(p.length), ours: p === CHECK_ASK })));

export const asksOf = (envelope, order) => askItems(envelope)
  .map((one) => wordsOf(one.text, order));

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
