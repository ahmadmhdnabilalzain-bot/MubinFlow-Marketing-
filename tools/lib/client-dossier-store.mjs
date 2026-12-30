// What the Store holds from orders made before the profile (LEDGER
// 4zq): every service's intake chat, the signed briefs and the files a
// client uploaded. The Store names the client on every read, so one
// client is never read for another.
import {
  marketingDossierOfBrief, marketingDossierOfIntake,
} from '../../packages/contract/src/marketing-dossier-intake.ts';
import {
  MARKETING_INTAKE_SERVICES,
} from '../../packages/contract/src/marketing-intake-stages.ts';
import {
  marketingChatKey,
} from '../../packages/contract/src/marketing-intake-chat.ts';
import { readDossier } from './client-dossier.mjs';
import { fileDocument } from './document-sheet.mjs';
import { usableUploads } from './client-pictures.mjs';

/** Every intake chat the client has, with its service. */
export async function chatsOf(store, client) {
  const out = [];
  for (const service of MARKETING_INTAKE_SERVICES) {
    const r = await store.get(client, 'intake-chat',
      marketingChatKey(client, service));
    if (r.ok) out.push({ service, chat: r.record });
  }
  return out;
}

async function briefFacts(store, client) {
  const r = await store.list(client, 'document', (d) =>
    d.envelope.artifact === 'client-brief'
    && d.envelope.status === 'signed-off');
  return r.ok ? r.records.flatMap((x) => marketingDossierOfBrief(
    x.record.body, `the signed brief of job ${x.record.jobNumber}`)) : [];
}

/** The product the client's chat of this order is about, if said. */
export const productOfOrder = async (store, client, order) =>
  (await chatsOf(store, client)).find((x) => x.chat.order === order
    && x.chat.product)?.chat.product;

const all = async (store, client, kind) => {
  const r = await store.list?.(client, kind, () => true);
  return r?.ok ? r.records.map((x) => x.record) : [];
};

/** The website's choices and approvals, as the Store keeps them. */
const websiteApprovals = async (store, client) => [
  ...(await all(store, client, 'concept-pick')).map((p) => ({
    id: `website/${p.jobNumber}/pick`, service: 'website',
    order: p.jobNumber, kind: 'chosen', at: p.at,
    say: `Website concept ${p.pick}${p.comments
      ? `; they said: ${p.comments}` : ''}` })),
  ...(await all(store, client, 'job-approval')).map((a) => ({
    id: `website/${a.jobNumber}/${a.version}`, service: 'website',
    order: a.jobNumber, kind: 'approved', at: a.at,
    say: `The website, version ${a.version}` }))];

/** The reader of older Store records, for `readDossier`. */
export const storeOlder = (store) => Object.assign(async (client) => [
  ...(await chatsOf(store, client)).flatMap(({ service, chat }) =>
    marketingDossierOfIntake(chat, { kind: 'chat',
      ref: `the ${service} intake chat` })),
  ...await briefFacts(store, client)],
{ approved: (client) => websiteApprovals(store, client) });

/** Files of earlier chats that no document of the profile holds: each
 * is read again and given its sheet. `read(client, ref)` gives the
 * bytes, `text(bytes, name)` the whole read text, or null where the
 * reader gave no answer. A file that waits for its reading is left. */
export async function fileOldUploads({ store, records, client, read,
  text, ask }) {
  const held = new Set((await readDossier(records, client)).documents
    .map((d) => d.ref));
  for (const { service, chat } of await chatsOf(store, client)) {
    for (const u of usableUploads(chat.uploads)
      .filter((x) => !held.has(x.ref) && !x.waiting)) {
      held.add(u.ref);
      const bytes = await read(client, u.ref);
      if (!bytes) continue;
      const got = await text(bytes, u.name);
      if (got === null) continue;
      await fileDocument(records, client, { name: u.name, bytes,
        ref: u.ref, text: got, service,
        order: chat.order, product: chat.product }, { ask });
    }
  }
}
