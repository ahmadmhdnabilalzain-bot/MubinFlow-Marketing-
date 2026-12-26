// What an order holds of its client (LEDGER 4zq): amendments, picks,
// turned-down concepts, approvals, sources, brand. It is filed in the
// client's one profile in the step that writes it on the order, and the
// same reading is the gate: what would still be added is what a paid
// step is missing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MarketingDossier, marketingEmptyDossier,
} from '../../packages/contract/src/marketing-dossier.ts';
import {
  marketingDossierAdd, marketingDossierApproved, marketingProductKey,
} from '../../packages/contract/src/marketing-dossier-ops.ts';
import {
  marketingDossierOfIntake,
} from '../../packages/contract/src/marketing-dossier-intake.ts';
import { changeDossier } from './client-dossier.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { refusals, signedIntake } from './client-pictures.mjs';
import { paperPath } from './paper.mjs';

// from the file's address: the app's bundle has no dirname
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../..');
const AM = 'account-manager';
const ONBOARDING = 'client-onboarding';
const list = (v) => (Array.isArray(v) ? v : []);
const CLIENTS = new Set(['client', 'owner']);

// never copied from an order: addresses, numbers and licences
const PRIVATE = /\S@\S|\+\d{7}|\blicen[cs]e\b|\bTRN\b/i;

const stamp = (at) => (/^\d{4}-\d{2}-\d{2}$/.test(at ?? '')
  ? `${at}T00:00:00.000Z` : at);
const jobOf = (o) => o.jobNumber ?? o.orderId ?? o.job ?? o.client;

// the profile takes no line break: a client's message is kept on one line
const line = (t) => String(t).replace(/\s+/g, ' ').trim();
const fact = (area, say, at, source, more = {}) => ({ area, say: line(say),
  at: stamp(at), source: source.words
    ? { ...source, words: line(source.words) } : source, ...more });

// the products as the amendments leave them, and those taken out
function productsOf(order) {
  const held = new Map();
  const gone = new Map();
  list(order.amendments).forEach((a, i) => {
    for (const c of list(a.changes).filter((x) => x.kind === 'product')) {
      const row = { a, i };
      if (c.was && c.was !== c.name) held.delete(c.was);
      if (c.action === 'remove') {
        held.delete(c.name);
        gone.set(c.name, row);
      } else {
        held.set(c.name, row);
        gone.delete(c.name);
      }
    }
  });
  return { held, gone };
}

function amendmentFacts(order) {
  const src = (a, i) => ({ kind: a.by?.includes('owner') ? 'owner' : 'chat',
    ref: `amendment ${i + 1} of order ${jobOf(order)}`, seat: AM,
    ...(a.said ? { words: a.said } : {}) });
  const { held, gone } = productsOf(order);
  const out = [...held].map(([name, { a, i }]) => fact('product',
    `Their product: ${name}.`, a.date, src(a, i), { product: name }));
  out.push(...[...gone].map(([name, { a, i }]) => fact('not-yet',
    `Do not show ${name}: the client took it out.`, a.date, src(a, i))));
  // a later change of one item says what it is now: only that is filed
  const last = new Map();
  list(order.amendments).forEach((a, i) => {
    for (const c of list(a.changes)) {
      if (c.kind !== 'product' && c.name) {
        last.set(`${c.kind}-${c.name}`, { a, i, c });
      }
    }
  });
  const taken = [...gone.keys()].map((n) => n.toLowerCase());
  for (const [key, { a, i, c }] of last) {
    if (taken.some((n) => c.name.toLowerCase().includes(n))) continue;
    out.push(fact(c.kind === 'brand' ? 'brand'
      : c.kind === 'language' ? 'language' : 'answer',
    `${c.kind} ${c.name}: ${c.to ?? `${c.action} ${c.kind}`}`, a.date,
    src(a, i), { key: key.slice(0, 60) }));
  }
  return out;
}

const turnedDown = (order) => list(order.picks).flatMap((p) =>
  list(p.turnedDown).map((t) => {
    const id = t?.id ?? t?.pick ?? t;
    const why = t?.reason ?? t?.why ?? p.comments ?? 'no reason given';
    return fact('wish', `Turned down website concept ${id}: ${why}`, p.at,
      { kind: 'comment', ref: `the concept pick of order ${jobOf(order)}`,
        seat: AM });
  }));

// each file the client handed over, as the reader saw it: a refused one
// is named with why and never described
function uploadFacts(order) {
  const signed = signedIntake(order);
  const ref = `the signed intake of order ${jobOf(order)}`;
  return list(signed.uploads).filter((u) => u.look).map((u) => {
    const why = refusals(u.look);
    const say = why.length ? `Their file ${u.name} may not be used: ${
      why.join(', ')}.` : `Their file ${u.name}: ${u.look.shows}. `
      + 'May be used.';
    return fact('answer', say, signed.signedAt,
      { kind: 'form', ref, seat: ONBOARDING },
      { key: `file-${u.name}`.slice(0, 60) });
  }).filter((f) => !PRIVATE.test(f.say));
}

const materialFacts = (order) => [...list(order.materials).map((m) => fact(
  'link', `Source material (${m.scope}): ${m.path}`, undefined,
  { kind: 'link', ref: `material ${m.id} of order ${jobOf(order)}`,
    seat: ONBOARDING })), ...uploadFacts(order)];

// the brand on the order, and the answers of its signed intake
function intakeFacts(order) {
  const ref = `the signed intake of order ${jobOf(order)}`;
  const from = { kind: 'form', ref };
  const file = order.intake?.kind === 'chat' && order.intake.file
    && paperPath(order, order.intake.file);
  // what they amended since is later than what the intake says
  const signed = file && !list(order.amendments).length
    && fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  const of = [...(signed ? marketingDossierOfIntake(signed, from) : []),
    ...(order.brand ? marketingDossierOfIntake(
      { brandSource: order.brand }, from) : [])];
  return of.filter((f) => !PRIVATE.test(f.say))
    .map((f) => fact(f.area, f.say, signed?.signedAt,
    { ...f.source, seat: ONBOARDING },
    { product: f.product, key: f.key }));
}

const piece = (id, order, say, at, kind) => ({ id, service: 'website',
  order: String(jobOf(order)), say: say.slice(0, 4000), kind, seat: AM,
  at: stamp(at) });

function newestPick(order) {
  const p = list(order.picks).at(-1);
  const own = order.ownerPick;
  const card = own?.ids?.length ? { id: own.card?.id ?? own.ids.join(', '),
    said: own.words, at: own.at } : null;
  if (!p?.pick) return card;
  const among = { id: p.pick, said: p.comments, at: p.at };
  return card && String(card.at) > String(among.at) ? card : among;
}

// what the client or the owner chose or approved on this order
function pieces(order) {
  const job = jobOf(order);
  const out = [];
  // the pick among the pictures, or the card picked since: the later one
  const pick = newestPick(order);
  if (pick) {
    out.push(piece(`website/${job}/pick`, order, `Website concept ${pick.id}${
      pick.said ? `; they said: ${pick.said}` : ''}`, pick.at, 'chosen'));
  }
  for (const a of list(order.approvals)) {
    if (a.kind !== 'approval' || !CLIENTS.has(a.decidedBy)) continue;
    out.push(piece(`website/${job}/approval/${a.artifact}`, order,
      `They approved ${a.artifact}`, a.at, 'approved'));
  }
  for (const r of list(order.records)) {
    if (r.kind !== 'pick' || !CLIENTS.has(r.role) || !r.pick) continue;
    out.push(piece(`${order.kind ?? 'order'}/${job}/${r.artifact}`, order,
      `${r.artifact}: ${r.pick}; they said: ${r.words ?? ''}`, r.finished,
      'chosen'));
  }
  const y = order.approved;
  if (y?.version) {
    out.push(piece(`website/${job}/${y.version}`, order,
      `The website, version ${y.version}`, y.at, 'approved'));
  }
  return out;
}

/** The profile with all the order holds filed in it, and what was new. */
export function applyOrder(dossier, order, now = new Date().toISOString()) {
  let d = dossier;
  const added = [];
  const facts = [...amendmentFacts(order), ...intakeFacts(order),
    ...turnedDown(order), ...materialFacts(order)];
  let changed = false;
  for (const { at, ...f } of facts) {
    // a product the profile names already keeps the name it has
    const known = d.products.find((x) => f.product
      && marketingProductKey(x) === marketingProductKey(f.product));
    if (f.area === 'product' && known && d.facts.some((x) =>
      x.product === known)) continue;
    const r = marketingDossierAdd(d, [f], at ?? now);
    d = r.dossier;
    added.push(...r.added.map((x) => x.say));
    changed ||= r.changed;
  }
  const have = new Map(d.approved.map((x) => [x.id, x]));
  for (const x of pieces(order)) {
    const was = have.get(x.id);
    // an older or undated record never replaces what is held since
    if (was && (was.say === x.say || !x.at || was.at > x.at)) continue;
    d = marketingDossierApproved(d, { ...x, at: x.at ?? now });
    added.push(x.say);
    changed = true;
  }
  return { dossier: d, added, changed };
}

const clientOf = (order) => order.profile?.client ?? order.client;
const fileOf = (order) => order.profile?.file
  && path.resolve(ROOT, order.profile.file);

const inside = (dir, f) => !path.relative(dir, f).startsWith('..');

function held(at, client) {
  if (!fs.existsSync(at)) {
    throw new Error(`the order's profile ${at} is missing`);
  }
  const d = MarketingDossier.parse(JSON.parse(fs.readFileSync(at, 'utf8')));
  if (d.client !== client) {
    throw new Error(`the profile ${at} belongs to another client`);
  }
  return d;
}

/** Files the order's statements in the profile file it names, before
 * the order is written: a failure stops the step. An order opened with
 * none is given one beside it. Returns the order to write. */
export function keepOrderFile(file, order, { open = false } = {}) {
  // an order that names no profile is given one only as it is opened;
  // the app's host files the others in its own store (`keepOrder`)
  if (!order.client || (!order.profile && !open)) return order;
  // by client: two clients' orders may share a folder
  const beside = path.join(path.dirname(path.resolve(file)),
    `client-profile-${clientOf(order)}.json`);
  const named = fileOf(order);
  // a copy of one of our orders, outside the repository, never writes
  // the filed profile: it takes its own copy of it
  const copy = named && inside(path.join(ROOT, 'jobs'), named)
    && !inside(ROOT, path.resolve(file));
  const at = named && !copy ? named : beside;
  const client = clientOf(order);
  const from = named ?? beside;
  const d = order.profile || fs.existsSync(from) ? held(from, client)
    : marketingEmptyDossier(client);
  const r = applyOrder(d, order);
  if (!r.changed) return order;
  writeAtomic(at, `${JSON.stringify(r.dossier, null, 1)}\n`);
  // the app's store is the profile there: this copy is beside the order
  return at === named ? order
    : { ...order, profile: { file: at, client, snapshot: true } };
}

/** The same for the app's own store; returns how many lines were new. */
export async function keepOrder(records, client, order) {
  if (!applyOrder(marketingEmptyDossier(client), order).changed) return 0;
  let added = 0;
  await changeDossier(records, client, (now) => {
    const r = applyOrder(now, order);
    added = r.added.length;
    return r.changed ? r.dossier : null;
  });
  return added;
}

/** What the order holds that the profile it names does not. */
export function profileGaps(order) {
  const at = fileOf(order);
  return at ? applyOrder(held(at, clientOf(order)), order).added : [];
}

/** Why a paid step of this order is refused; [] when it may run. */
export const profileRefusals = (order) => profileGaps(order).map((x) =>
  `the client's profile does not hold "${x}" (4zq)`);
