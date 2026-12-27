// The one profile of a client (LEDGER 4zq), for every service: where it
// is kept, and the one function that gives any seat the client's facts
// for the product in hand. `records` is the service's own store (get,
// put), the same in the app, the host and the command line. A key is the
// client's own id and a record naming another client is refused, so one
// client is never given another's.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MarketingDossier, marketingEmptyDossier,
} from '../../packages/contract/src/marketing-dossier.ts';
import {
  marketingDossierAdd,
} from '../../packages/contract/src/marketing-dossier-ops.ts';
import {
  marketingDossierBlock, marketingDossierData, marketingDossierFor,
} from '../../packages/contract/src/marketing-dossier-read.ts';
import { oldBook, olderFacts } from './client-dossier-older.mjs';
import { withoutGone } from './client-dossier-gone.mjs';
import { approvalsOf, withApprovals } from './client-dossier-acts.mjs';

// from the file's address: the app's bundle has no dirname
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../..');

export const DOSSIER = 'client-dossier';

function own(found, client) {
  if (!found) return null;
  const d = MarketingDossier.parse(found);
  if (d.client !== client) {
    throw new Error(`the profile under ${client} belongs to another client`);
  }
  return d;
}

// for a store with no guarded change of its own: one change at a time
const turns = new WeakMap();

function inTurn(records, client, step) {
  const of = turns.get(records) ?? turns.set(records, new Map()).get(records);
  const run = (of.get(client) ?? Promise.resolve()).then(async () => {
    const next = step(await records.get(DOSSIER, client));
    if (next !== undefined) await records.put(DOSSIER, client, next);
  });
  of.set(client, run.catch(() => {}));
  return run;
}

/** THE only write of a profile: read, change and write as one step, so
 * nothing written meanwhile is lost. `fn` gets the profile as it is now
 * and returns the new one, or null to leave it; it may run again. */
export async function changeDossier(records, client, fn) {
  let now;
  const step = (held) => {
    now = own(held, client) ?? marketingEmptyDossier(client);
    const next = fn(now);
    if (!next) return undefined;
    now = MarketingDossier.parse(next);
    return now;
  };
  if (records.change) await records.change(DOSSIER, client, step);
  else await inTurn(records, client, step);
  return now;
}

/** Adds what is not held yet. An older record never replaces what the
 * profile already answers. */
function filled(dossier, older, rows, at) {
  const ids = new Set(dossier.facts.map((f) => f.id));
  let d = { ...dossier, facts: [...dossier.facts,
    // an old row that kept no date is dated now, never refused
    ...rows.filter((r) => !ids.has(r.id))
      .map((r) => ({ ...r, at: r.at ?? at }))] };
  for (const f of older) {
    if (d.facts.some((x) => f.key && x.key === f.key && x.area === f.area
      && x.product === f.product)) continue;
    d = marketingDossierAdd(d, [f], f.at ?? at).dossier;
  }
  return d;
}

// what they approved or chose since, in any service, is filed here
async function filed(records, client, older) {
  const taken = [...await approvalsOf(records, client),
    ...await older?.approved?.(client) ?? []];
  const at = new Date().toISOString();
  const held = taken.length ? own(await records.get(DOSSIER, client), client)
    ?? marketingEmptyDossier(client) : null;
  if (held && withApprovals(held, taken, at)) {
    await changeDossier(records, client,
      (now) => withApprovals(now, taken, at));
  }
}

// the services' own records that hold an approval of the client's
const APPROVING = new Set(['social-order', 'logo-order-events',
  'search-order', 'ads-order']);

/** `records` with each approval filed in `profile` in the same step as
 * the service writes it (4zq): a failed profile write stops the step. */
export function filingApprovals(records, profile) {
  const file = async (kind, key, value) => {
    if (!APPROVING.has(kind)) return;
    const client = kind === 'search-order' ? value?.client
      : String(key).split('/')[0];
    if (!client) return;
    const taken = await approvalsOf(records, client);
    const at = new Date().toISOString();
    if (taken.length) {
      await changeDossier(profile, client,
        (now) => withApprovals(now, taken, at));
    }
  };
  return { ...records,
    put: async (kind, key, value) => {
      await records.put(kind, key, value);
      await file(kind, key, value);
    },
    ...(records.change ? { change: async (kind, key, fn) => {
      const next = await records.change(kind, key, fn);
      await file(kind, key, next);
      return next;
    } } : {}) };
}

/** The client's profile. On its first read it is filled from what
 * earlier orders already hold (chats, forms, old comment books), so a
 * client who came before the profile loses nothing. `older` reads the
 * records this store does not hold (the Store's chats and briefs), and
 * is read again each time it is given. */
export async function readDossier(records, client, { older } = {}) {
  await filed(records, client, older);
  const held = own(await records.get(DOSSIER, client), client);
  if (held && !older) return held;
  const found = await olderFacts(records, client, older);
  const book = held ? [] : await oldBook(records, client);
  const at = new Date().toISOString();
  return changeDossier(records, client, (now) => {
    const d = filled(now, found, now.facts.length ? [] : book, at);
    return d.facts.length > now.facts.length ? d : null;
  });
}

/** Keeps facts the client gave; returns the ones that were new. */
export async function remember(records, client, facts,
  at = new Date().toISOString()) {
  await readDossier(records, client);
  let added = [];
  await changeDossier(records, client, (d) => {
    const r = marketingDossierAdd(d, facts, at);
    added = r.added;
    return r.changed ? r.dossier : null;
  });
  return added;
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
    { about: brief.business, ...ask });
  const dossier = await readDossier(records, client);
  // what they removed or changed is taken out of older records too
  const clean = withoutGone(dossier, brief);
  if (!g.facts.length && !g.approved.length) return clean;
  const never = g.facts.filter((f) => f.area === 'refusal'
    || f.area === 'not-yet').map((f) => f.say);
  return { ...clean,
    clientFacts: g.facts.map((f) => ({ about: f.area,
      say: marketingDossierData(f.say),
      ...(f.products ? { for: f.products } : {}),
      ...(f.source.page ? { page: f.source.page } : {}) })),
    ...(g.approved.length ? { approvedBefore: g.approved.map((x) => ({
      kind: x.kind ?? 'approved', service: x.service,
      say: marketingDossierData(x.say) })) } : {}),
    ...(never.length ? { mustNotSay:
      [...new Set([...clean.mustNotSay ?? [], ...never])] } : {}),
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
    const full = path.resolve(ROOT, file);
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
