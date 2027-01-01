// A client amends an open order (LEDGER 4py): after steps have begun
// the client adds, removes, renames or changes the status of products,
// pages or services, and may also move the launch date, add or drop a
// language, or change a brand item (name, logo, colours, fonts, tone,
// tagline, guidelines). The change is recorded on the order as an
// amendment, with the client's words verbatim, and logged in the job's
// history through the store, as `signoff` logs an approval. Everything
// that reads the suite (`suiteRecordOf`) applies the amendments over
// the signed brief. Refused input changes nothing.
import { inScope } from './scope-languages.mjs';
import fs from 'node:fs';
import {
  logEvent, openMakeHost, refuse, uae,
} from './make-util.mjs';
import {
  ADJUST_KIND, adjustProblems, moreSetProblems, SET_KIND, SET_NAME,
} from './concept-more.mjs';

export const KINDS = ['product', 'page', 'service', 'launch-date',
  'language', 'brand', 'opening', SET_KIND, ADJUST_KIND];
/** The four moments of an opening (LEDGER 5cd). */
export const OPENING = ['arrival', 'pointer', 'hover-focus', 'press'];
export const LANGUAGES = ['en', 'ar', 'ur', 'hi', 'ru', 'zh'];
export const BRAND_ITEMS = ['name', 'logo', 'colours', 'fonts', 'tone',
  'tagline', 'guidelines'];
const LAUNCH = 'launch date';
export const ACTIONS = ['keep', 'change', 'remove', 'add'];
export const STATUSES = ['live', 'next', 'coming'];
const KEYS = ['kind', 'action', 'name', 'was', 'status', 'to'];

const word = (v) => typeof v === 'string' && v.trim().length > 0;

const realDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v)
  && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

/** The rules of the three wider kinds: a launch date is a real date
 * not in the past, a language is one the agency writes, a brand item
 * is one of the list and a change to it says what it becomes. */
function widerProblems(c, at) {
  const out = [];
  const to = c.to;
  if (to !== undefined && !word(to)) out.push(`${at}: "to" is empty`);
  if (c.kind === 'launch-date') {
    if (c.action !== 'change' && c.action !== 'add') {
      out.push(`${at}: a launch date is added or changed`);
    }
    if (!word(to) || !realDate(to.trim())) {
      out.push(`${at}: "to" must be a real date, YYYY-MM-DD`);
    } else if (to.trim() < uae(Date.now()).slice(0, 10)) {
      out.push(`${at}: the launch date is in the past`);
    }
  }
  if (c.kind === 'language') {
    if (!LANGUAGES.includes(c.name)) {
      out.push(`${at}: language must be one of ${LANGUAGES.join(', ')}`);
    }
    if (!['add', 'remove', 'keep'].includes(c.action)) {
      out.push(`${at}: a language is added, removed or kept`);
    }
  }
  if (c.kind === 'brand') {
    if (!BRAND_ITEMS.includes(c.name)) {
      out.push(`${at}: brand item must be one of ${BRAND_ITEMS.join(', ')}`);
    }
    if (['change', 'add'].includes(c.action) && !word(to)) {
      out.push(`${at}: a brand ${c.action} says what it becomes ("to")`);
    }
  }
  return out;
}

/** A moment of the opening is one of four, in the client's own words:
 * a part of what they said, never ours. */
function openingProblems(c, at, said) {
  if (c.kind !== 'opening') return [];
  const which = `${at}: opening "${c.name}"`;
  return [
    ...(OPENING.includes(c.name) ? []
      : [`${which}: moment must be one of ${OPENING.join(', ')}`]),
    ...(word(c.to) && String(said).includes(c.to.trim()) ? []
      : [`${which}: "to" is not in --said word for word`]),
  ];
}

/** Why one change is refused; [] when it stands. */
export function changeProblems(c, n) {
  const at = `change ${n}`;
  if (!c || typeof c !== 'object' || Array.isArray(c)) {
    return [`${at} is not an object`];
  }
  const out = Object.keys(c).filter((k) => !KEYS.includes(k)).map((k) =>
    `${at} has an unknown field "${k}"`);
  if (!word(c.name) && c.kind !== 'launch-date' && c.kind !== SET_KIND) {
    out.push(`${at} names no item`);
  }
  out.push(...widerProblems(c, at));
  if (!KINDS.includes(c.kind)) {
    out.push(`${at}: kind must be one of ${KINDS.join(', ')}`);
  }
  if (!ACTIONS.includes(c.action)) {
    out.push(`${at}: action must be one of ${ACTIONS.join(', ')}`);
  }
  if (c.was !== undefined && !word(c.was)) out.push(`${at}: "was" is empty`);
  if (c.status !== undefined && !STATUSES.includes(c.status)) {
    out.push(`${at}: status must be one of ${STATUSES.join(', ')}`);
  }
  return out;
}

/** Every reason an amendment is refused; [] when it stands. */
export function amendProblems(said, by, changes, order) {
  const out = [];
  if (!word(said)) out.push('amend needs --said "<the client\'s words>"');
  if (!word(by)) out.push('amend needs --by "<who said it>"');
  if (!Array.isArray(changes) || changes.length === 0) {
    out.push('amend needs --changes <file> holding a non-empty '
      + '"changes" list');
    return out;
  }
  if (changes.filter((c) => c?.kind === 'launch-date').length > 1) {
    out.push('one amendment carries one launch date');
  }
  changes.forEach((c, i) => out.push(...changeProblems(c, i + 1),
    ...openingProblems(c ?? {}, `change ${i + 1}`, said)));
  out.push(...moreSetProblems(order, changes), ...adjustProblems(changes));
  return out;
}

/** The change as it is kept: only its known fields, trimmed. */
const kept = (c) => Object.fromEntries(KEYS.filter((k) => c[k] !== undefined
  || (k === 'name' && (c.kind === 'launch-date' || c.kind === SET_KIND)))
  .map((k) => [k,
    k === 'kind' || k === 'action' || k === 'status' ? c[k]
      : k === 'name' ? (c.name ?? (c.kind === SET_KIND ? SET_NAME : LAUNCH))
        .trim() : c[k].trim()]));

function changesFrom(file) {
  if (!word(file)) return { why: 'amend needs --changes <changes.json>' };
  try {
    const v = JSON.parse(fs.readFileSync(file, 'utf8'));
    return { list: v?.changes };
  } catch (e) {
    return { why: `the changes file cannot be read: ${
      String(e.message)}` };
  }
}

/** The order's amendments, newest last. */
export const amendmentsOf = (order) => (Array.isArray(order?.amendments)
  ? order.amendments : []);

export const changeText = (c) => `${c.action} ${c.kind} "${c.name}"${c.was
  ? ` (was "${c.was}")` : ''}${c.to ? ` (to "${c.to}")` : ''}${c.status
  ? ` [${c.status}]` : ''}`;

const changesOfKind = (order, kind) => amendmentsOf(order).flatMap((a) =>
  a.changes).filter((c) => c.kind === kind);

/** The client's latest words for each moment of the opening. */
export const openingOf = (order) => Object.fromEntries(
  changesOfKind(order, 'opening').map((c) => [c.name, c.to]));

/** The launch date the client last set by amendment, or undefined. */
export const launchDateOf = (order) => changesOfKind(order, 'launch-date')
  .at(-1)?.to;

/** The languages after the amendments over `base` (the brief's). */
export function languagesOf(order, base = []) {
  const set = new Set(base);
  for (const c of changesOfKind(order, 'language')) {
    if (c.action === 'add') set.add(c.name);
    if (c.action === 'remove') set.delete(c.name);
  }
  return inScope([...set]);
}

/** The brand changes the amendments carry, oldest first. */
export const brandChangesOf = (order) => changesOfKind(order, 'brand');

/** The product changes the order's amendments carry, oldest first. */
export const productChanges = (order) => amendmentsOf(order).flatMap((a) =>
  a.changes).filter((c) => c.kind === 'product');

/** The amendments applied over the suite the brief gave: a product
 * added or changed with a status stands in live, next or coming by
 * name (a rename replaces `was`); a removed product is taken out. */
export function amendedSuite(suite, order) {
  const s = { live: [...suite.live], next: [...suite.next],
    coming: [...suite.coming] };
  const out = (n) => {
    for (const k of Object.keys(s)) s[k] = s[k].filter((x) => x !== n);
  };
  for (const c of productChanges(order)) {
    const name = c.name;
    if (c.action === 'remove') out(name);
    if (c.action === 'add' || c.action === 'change') {
      const was = c.was;
      if (was) for (const k of Object.keys(s)) {
        s[k] = s[k].map((x) => (x === was ? name : x));
      }
      const home = c.status ?? Object.keys(s).find((k) =>
        s[k].includes(name));
      if (c.status) out(name);
      if (home && !s[home].includes(name)) s[home].push(name);
    }
  }
  return s;
}

/** Whether the amendments name any coming-soon product. */
export const comingNamed = (order) => productChanges(order).some((c) =>
  c.status === 'coming');

/** A short plain text of every amendment, for the shared order context;
 * empty when the order has none. */
export function amendmentsText(order) {
  return amendmentsOf(order).map((a, i) => [
    `Amendment ${i + 1}, ${a.date}, by ${a.by}:`,
    `  Client said: ${a.said}`,
    ...a.changes.map((c) => `  - ${changeText(c)}`)].join('\n')).join('\n');
}

/** `amend <order.json> --said "..." --by "..." --changes <file>`. */
export async function amendCommand(file, opts, deps) {
  const order = deps.read(file);
  const got = changesFrom(opts.changes);
  const bad = got.why ? [got.why] : [];
  bad.push(...amendProblems(opts.said, opts.by, got.list, order));
  if (bad.length > 0) return refuse(bad);
  const entry = { date: uae(Date.now()).slice(0, 10),
    by: opts.by.trim(), said: opts.said,
    changes: got.list.map(kept) };
  const n = amendmentsOf(order).length + 1;
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: entry.by }, 'order-file',
      undefined, `amendment-${n}`, `${entry.by} amended the order: `
      + `${entry.changes.length} change(s) recorded verbatim`);
    deps.write(file, { ...order, amendments: [...amendmentsOf(order),
      entry] });
  } finally { await w.close(); }
  console.log(`AMENDED ${file}: amendment ${n}, ${entry.changes.length} `
    + 'change(s)');
}
