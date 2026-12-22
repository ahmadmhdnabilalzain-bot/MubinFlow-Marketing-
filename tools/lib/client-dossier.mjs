// The one profile of a client (LEDGER 4zq), for every service: where it
// is kept, and the one function that gives any seat the client's facts
// for the product in hand. `records` is the service's own store (get,
// put), the same in the app, the host and the command line. A key is the
// client's own id and a record naming another client is refused, so one
// client is never given another's.
import fs from 'node:fs';
import path from 'node:path';
import {
  MarketingDossier, marketingEmptyDossier,
} from '../../packages/contract/src/marketing-dossier.ts';
import {
  marketingDossierAdd,
} from '../../packages/contract/src/marketing-dossier-ops.ts';
import {
  marketingDossierBlock, marketingDossierFor,
} from '../../packages/contract/src/marketing-dossier-read.ts';
import { oldBook, olderFacts } from './client-dossier-older.mjs';

export const DOSSIER = 'client-dossier';

function own(found, client) {
  if (!found) return null;
  const d = MarketingDossier.parse(found);
  if (d.client !== client) {
    throw new Error(`the profile under ${client} belongs to another client`);
  }
  return d;
}

export async function writeDossier(records, dossier) {
  await records.put(DOSSIER, dossier.client,
    MarketingDossier.parse(dossier));
}

/** Adds what is not held yet. An older record never replaces what the
 * profile already answers. */
function filled(dossier, older, rows, at) {
  const ids = new Set(dossier.facts.map((f) => f.id));
  let d = { ...dossier, facts: [...dossier.facts,
    ...rows.filter((r) => !ids.has(r.id))] };
  for (const f of older) {
    if (d.facts.some((x) => f.key && x.key === f.key && x.area === f.area
      && x.product === f.product)) continue;
    d = marketingDossierAdd(d, [f], f.at ?? at).dossier;
  }
  return d;
}

/** The client's profile. On its first read it is filled from what
 * earlier orders already hold (chats, forms, old comment books), so a
 * client who came before the profile loses nothing. `older` reads the
 * records this store does not hold (the Store's chats and briefs), and
 * is read again each time it is given. */
export async function readDossier(records, client, { older } = {}) {
  const held = own(await records.get(DOSSIER, client), client);
  if (held && !older) return held;
  const dossier = filled(held ?? marketingEmptyDossier(client),
    await olderFacts(records, client, older),
    held ? [] : await oldBook(records, client), new Date().toISOString());
  if (dossier.facts.length > (held?.facts.length ?? 0)) {
    await writeDossier(records, dossier);
  }
  return dossier;
}

/** Keeps facts the client gave; returns the ones that were new. */
export async function remember(records, client, facts,
  at = new Date().toISOString()) {
  const r = marketingDossierAdd(await readDossier(records, client), facts,
    at);
  if (r.added.length) await writeDossier(records, r.dossier);
  return r.added;
}

/** THE function every service's brief builder uses: the client's facts
 * for the product in hand, and the block a seat's task carries. */
export async function giveFacts(records, client, ask = {}) {
  const given = marketingDossierFor(await readDossier(records, client,
    { older: ask.older }), ask);
  return { ...given, block: marketingDossierBlock(given) };
}

/** A writer's brief with the profile in it: `clientFacts` as data, and
 * the client's refusals among what must not be said. */
export async function briefWithProfile(records, client, brief, ask = {}) {
  const g = await giveFacts(records, client,
    { product: brief.business, ...ask });
  if (!g.facts.length) return brief;
  const never = g.facts.filter((f) => f.area === 'refusal'
    || f.area === 'not-yet').map((f) => f.say);
  return { ...brief,
    clientFacts: g.facts.map((f) => ({ about: f.area, say: f.say,
      ...(f.source.page ? { page: f.source.page } : {}) })),
    ...(never.length ? { mustNotSay:
      [...new Set([...brief.mustNotSay ?? [], ...never])] } : {}),
    ...(g.left.length ? { factsLeftOut: g.left } : {}) };
}

// the same file name the service records give a key (records.ts)
const safe = (s) => encodeURIComponent(s).replace(/_/g, '_5F')
  .replace(/%/g, '_');

const readJson = (f) => {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
};

/** A website order's profile, for the tools that run outside the
 * service: the file the order names (`order.profile`), else the service
 * folder's. Empty when there is none. */
export function dossierOfOrder(order, env = process.env) {
  const client = order?.client;
  if (!client) return marketingEmptyDossier('none');
  const file = order.profile?.file;
  if (file) {
    const full = path.resolve(import.meta.dirname, '../..', file);
    const d = own(readJson(full), order.profile.client ?? client);
    if (!d) throw new Error(`the order's profile ${file} is missing`);
    return d;
  }
  const folder = env.MARKETING_SERVICE_FOLDER ?? env.MARKETING_RUN_FOLDER;
  const at = folder && path.join(folder, 'service', safe(DOSSIER),
    `${safe(client)}.json`);
  return own(at && readJson(at)?.value, client)
    ?? marketingEmptyDossier(client);
}

/** The block for a website order's seats ('' with no profile). */
export function orderProfileBlock(order, ask = {}) {
  return marketingDossierBlock(marketingDossierFor(dossierOfOrder(order),
    { product: order?.product, every: !order?.product, task: 'build',
      ...ask }));
}
