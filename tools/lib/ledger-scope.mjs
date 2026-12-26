// Which owner rules reach a service's door (LEDGER 4vn). The reviewed
// file org/ledger-scope.json gives every LEDGER id one scope: "lead"
// (session, repository, delegation, tooling, history: never in a
// door), "all" (binds client work in every service) or a list of
// service ids. A door carries, per service, one rule card a rule:
// `- <id>: <imperative rule>`, ambition and quality first.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ledgerRows } from "./ledger-digest.mjs";

export const SCOPE_FILE = "org/ledger-scope.json";
export const CARD_MAX = 160;
const MAP_FILE = "org/knowledge-map.json";
// A card is a rule, not a record: no date, no speaker, no title.
const RECORD = /\b20\d\d-\d\d-\d\d\b|\(owner|^owner\b|\bthe owner:/i;

/** Whether the doors carry the cards: the file's `active` is true (the
 * switch, thrown only after the live A/B passed: 4vn). */
export const isActive = (scope) => scope?.active === true;

/** The parsed scope file, or null when the root has none. */
export function loadScope(root) {
  const f = path.join(root, SCOPE_FILE);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
}

/** The service ids of the knowledge map (empty when it is missing). */
export function mapServices(root) {
  const f = path.join(root, MAP_FILE);
  return fs.existsSync(f)
    ? Object.keys(JSON.parse(fs.readFileSync(f, "utf8")).services ?? {})
    : [];
}

const join = (c) => Array.isArray(c) ? c.join(" ") : c;
const sentence = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** The card of a row: the file's override, else its own short
 * `Rule:` line, else null. */
export function cardOf(row, scope) {
  const own = scope?.card?.[row.id];
  if (own !== undefined) return join(own).trim();
  return row.ruleLine ? sentence(row.ruleLine) : null;
}

/** The further cards of a row, normalised: {text, services}. A further
 * card is a plain card, or {services: [...], text: card}: it then goes
 * to those services only (a subset of the id's scope); `services` is
 * null for a card of the id's whole scope. */
export const moreEntries = (id, scope) => (scope?.more?.[id] ?? [])
  .map((c) => (c && !Array.isArray(c) && typeof c === "object")
    ? { text: join(c.text).trim(), services: c.services ?? [] }
    : { text: join(c).trim(), services: null });

/** The further cards of a row (`more`: id -> [card, ...]): the
 * sub-rules of a long entry that one card cannot hold; [] when it has
 * none. With `service` (an id or a list), only the cards that door
 * carries: those of the whole scope and those scoped to it. */
export const moreOf = (id, scope, service) => moreEntries(id, scope)
  .filter((m) => service === undefined || !m.services
    || [].concat(service).some((s) => m.services.includes(s)))
  .map((m) => m.text);

/** Whether a scope reaches a service. */
export const reaches = (sc, service) => sc === "all"
  || (Array.isArray(sc) && sc.includes(service));

/** Faults of the scope file against the ledger text and the map's
 * services: [] when every id has one scope and every card is sound. */
export function scopeFaults(scope, ledgerText, services) {
  const out = [], rows = ledgerRows(ledgerText);
  if (!scope || typeof scope.scope !== "object") {
    return [`${SCOPE_FILE} is missing or holds no scope`];
  }
  const ids = new Set(rows.map((r) => r.id));
  for (const id of Object.keys(scope.scope)) {
    if (!ids.has(id)) out.push(`${SCOPE_FILE} ${id}: not an id of LEDGER.md`);
  }
  for (const r of rows) {
    const sc = scope.scope[r.id];
    const at = `${SCOPE_FILE} ${r.id}`;
    if (sc === undefined) { out.push(`${at}: no scope`); continue; }
    const list = Array.isArray(sc) ? sc : null;
    if (sc !== "lead" && sc !== "all" && !(list?.length)) {
      out.push(`${at}: scope is "lead", "all" or a list of services`);
    }
    for (const s of list ?? []) {
      if (!services.includes(s)) out.push(`${at}: unknown service ${s}`);
    }
    out.push(...cardFaults(r, sc, scope, at),
      ...reasonFaults(r, sc, scope, at));
  }
  for (const id of scope.first ?? []) {
    if (!ids.has(id) || scope.scope[id] === "lead") out.push(
      `${SCOPE_FILE} first ${id}: not a rule that reaches a door`);
  }
  return out;
}

/** A lead entry says why no seat hears it; no other entry does. */
function reasonFaults(r, sc, scope, at) {
  const why = scope.why?.[r.id];
  if (sc === "lead") {
    return why?.trim() ? [] : [`${at}: filed lead with no reason (why)`];
  }
  return why === undefined ? []
    : [`${at}: has a lead reason but reaches a door`];
}

function cardFaults(r, sc, scope, at) {
  if (sc === "lead") {
    return scope.card?.[r.id] === undefined
      && scope.more?.[r.id] === undefined ? []
      : [`${at}: a lead rule never gets a card`];
  }
  const card = cardOf(r, scope);
  if (!card) return [`${at}: no card and no short Rule: line`];
  const out = [];
  const sub = moreEntries(r.id, scope);
  for (const m of sub) {
    const bad = (m.services ?? []).filter((x) => sc !== "all"
      && !sc.includes(x));
    if (m.services && (!m.services.length || bad.length)) out.push(
      `${at}: a further card names services outside the id's scope`);
  }
  for (const c of [card, ...sub.map((m) => m.text)]) {
    if (!c) out.push(`${at}: an empty further card`);
    else if (c.length > CARD_MAX) out.push(`${at}: card is ${c.length} `
      + `characters, over ${CARD_MAX}`);
    else if (RECORD.test(c)) out.push(`${at}: card is a record (date or `
      + "speaker), not a rule");
  }
  return out;
}

/** [{id, text}] the cards of a service (or of the services of one
 * call), ambition and quality first (the ids of `first`), then the
 * rest, each in ledger order. */
export function cardsFor(root, service) {
  const named = [].concat(service);
  const scope = loadScope(root);
  const f = path.join(root, "LEDGER.md");
  if (!scope || !fs.existsSync(f)) return null;
  const first = new Set(scope.first ?? []), seen = new Set();
  const rows = ledgerRows(fs.readFileSync(f, "utf8")).filter((r) => {
    if (seen.has(r.id)) return false;
    seen.add(r.id);
    return named.some((n) => reaches(scope.scope[r.id], n))
      && cardOf(r, scope);
  });
  const ord = (a) => rows.filter((r) => first.has(r.id) === a);
  return [...ord(true), ...ord(false)].flatMap((r) => [cardOf(r, scope),
    ...moreOf(r.id, scope, named)].map((text) => ({ id: r.id, text })));
}

/** The text of one service's digest, or null when the doors are not
 * switched to the cards or the root has no scope file (the whole
 * digest is then carried, as before). */
export function serviceDigest(root, service) {
  return isActive(loadScope(root)) ? cardsDigest(root, service) : null;
}

/** The digest the door text of a call carries: the cards when the doors
 * are switched, or when a door A/B run of the split sets MF_DOOR_SPLIT
 * (arm B); null otherwise. The generated copies never follow the
 * variable, only the file. */
export function doorDigest(root, services) {
  const on = isActive(loadScope(root)) || process.env.MF_DOOR_SPLIT === "1";
  return on ? cardsDigest(root, services) : null;
}

/** The digest of a service's cards, whether or not the doors carry it. */
export function cardsDigest(root, service) {
  const cards = cardsFor(root, service);
  if (!cards) return null;
  const label = [].concat(service).join(" and ");
  const out = [`# Owner rules for ${label} client work, one line each`,
    "", "Generated by tools/build-pool.mjs from LEDGER.md and",
    "org/ledger-scope.json; never edited by hand. Each line: id, rule.", ""];
  for (const c of cards) out.push(`- ${c.id}: ${c.text}`);
  return `${out.join("\n")}\n`;
}

/** The ids of each service's digest: Map(service -> Set(id)). */
export function digestIds(root, services) {
  return new Map(services.map((s) => [s,
    new Set((cardsFor(root, s) ?? []).map((c) => c.id))]));
}

export const sha16 = (b) => crypto.createHash("sha256").update(b)
  .digest("hex").slice(0, 16);

/** The owner's rules of one service as a section a reader is sent: one
 * line per rule, the only rule text there is (LEDGER 5dt). */
export function ruleSection(root, service) {
  const cards = cardsFor(root, service);
  if (!cards?.length) return null;
  const text = cards.map((c) => `- ${c.id}: ${c.text}`).join("\n");
  return { id: `${service}/rules`, sha: sha16(text), text,
    path: `owner-rules/${service}` };
}
