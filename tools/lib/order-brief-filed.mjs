// The brief the client said yes to is made in the host's store and
// reaches a paid order's file as a record. The order's own store must
// hold it too: every document of the order cites it, and the store
// refuses a citation that is not on file.
import fs from 'node:fs';
import { briefYesOf } from './file-order-yes.mjs';

const BRIEF = 'client-brief';

/** Files the order's signed brief in its own store, once. */
export async function fileOrderBrief(store, order) {
  const yes = briefYesOf(order);
  const at = (order.records ?? []).findLast((r) => r.artifact === BRIEF)
    ?.files?.[0];
  if (!yes || !at) return;
  const had = await store.list(order.client, 'document',
    (d) => d.envelope.artifact === BRIEF);
  if (!had.ok) throw new Error(`the order's brief: ${had.message}`);
  if (had.records.length > 0) return;
  const { envelope, body } = JSON.parse(fs.readFileSync(at, 'utf8'));
  // what the brief itself was read from stays with the host's store
  const put = await store.create(order.client, 'document', {
    client: order.client, envelope: { ...envelope, builtFrom: [] }, body });
  if (!put.ok) throw new Error(`the order's brief: ${put.message}`);
}
