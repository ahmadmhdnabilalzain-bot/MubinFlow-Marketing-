// What a writer of an order file keeps of what others filed since it read
// it (LEDGER 4ut: nothing filed is lost, nothing ended comes back). Rows,
// approvals and talks are laid on the file as it is now; every other field
// is the writer's own. Called only under the order's lock (hand-edit.mjs).
import { joinRows, sameHold } from './held-join.mjs';
import { heldRow } from './held-row.mjs';

/** What was read, kept on the order: a key a spread copy carries with it
 * and JSON leaves out. */
const READ = Symbol('rows and talks as read');
const LISTS = ['approvals', 'talks', 'contactTalks'];

export function remember(order) {
  order[READ] = JSON.stringify(Object.fromEntries(LISTS
    .map((k) => [k, order[k] ?? []])));
  return order;
}

/** `list` is what this writer read under `key`, on an order read later. */
export function readEarlier(order, key, list) {
  order[READ] = JSON.stringify({ ...JSON.parse(order[READ]), [key]: list });
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isHeld = (r) => r.kind === 'held';
/** The same entry in two readings: a held row by its hold (held-join.mjs),
 * any other by its id, else by all it says. */
const sameEntry = (a, b) => (isHeld(a) || isHeld(b) ? sameHold(a, b)
  : same(a.id ?? a, b.id ?? b));
const match = (list, r) => list.find((x) => same(x, r))
  ?? list.find((x) => sameEntry(x, r));
/** Words written since `was`: news, which no ending of the old throws away. */
const newWords = (r, was) => (isHeld(r) ? r.why !== was.why : !same(r, was));
const both = (there, mine) => (isHeld(mine) ? joinRows(there, mine) : mine);

/** What becomes of this writer's row `r`. */
function rowNow(r, base, disk) {
  const was = match(base, r);
  const there = match(disk, r);
  if (!there) return was && !newWords(r, was) ? [] : [r];
  if (was && same(r, was)) return [there];
  if (same(there, r) || (was && same(there, was))) return [r];
  return [both(there, r)];
}

/** A row somebody ended since the read stays ended, one this writer ended
 * goes, and words either wrote meanwhile are kept. */
function rowsNow(base, mine, disk) {
  const kept = mine.flatMap((r) => rowNow(r, base, disk));
  const others = disk.filter((r) => {
    if (mine.some((x) => sameEntry(x, r))) return false;
    const was = match(base, r);
    return !was || newWords(r, was);
  });
  return [...kept, ...others];
}

/** A writer whose read is not known only adds: what is filed stands. */
function rowsAdded(mine, disk) {
  return [...disk, ...mine.filter((r) => !match(disk, r))];
}

/** The notes another hand added that change nothing of a talk's course;
 * null for any other change of it. */
function notesOnly(was, now) {
  if (!was || !now) return null;
  const { turns: had = [], ...before } = was;
  const { turns = [], ...after } = now;
  if (!same(before, after) || !same(turns.slice(0, had.length), had)) {
    return null;
  }
  const extra = turns.slice(had.length);
  return extra.every((x) => x.kind === 'event' && !x.released && !x.refusal
    && !x.silent) ? extra : null;
}

const refusedWords = (mine, was) => (mine.turns ?? [])
  .slice(was?.turns?.length ?? 0).map((t) => t.text).join(' / ')
  || 'no words';

const byId = (talks) => new Map(talks.map((t) => [t.id, t]));

/** One talk both may have changed. Where this writer's change no longer
 * fits what is filed, the filed talk stands and `lost(talk, words)`. */
function talkNow(was, mine, there, lost) {
  if (!there || same(there, was)) return mine;
  if (same(mine, was) || same(mine, there)) return there;
  const notes = notesOnly(was, there);
  if (notes) return { ...mine, turns: [...mine.turns, ...notes] };
  lost(mine, refusedWords(mine, was));
  return there;
}

function talksNow(base, mine, disk, lost) {
  const was = byId(base);
  const there = byId(disk);
  const held = new Set(mine.map((t) => t.id));
  return [...mine.map((t) => talkNow(was.get(t.id), t, there.get(t.id),
    lost)), ...disk.filter((t) => !held.has(t.id))];
}

/** Makes the object `old` hold `next`: a caller may still hold `old`. */
function taken(old, next) {
  if (!old || old === next) return next;
  for (const k of Object.keys(old)) if (!(k in next)) delete old[k];
  return Object.assign(old, next);
}

function put(order, key, next) {
  const list = order[key];
  if (!list) {
    if (next.length) order[key] = next;
    return;
  }
  const pairs = key === 'approvals' ? (x) => match(list, x)
    : (x) => list.find((t) => t.id === x.id);
  list.splice(0, list.length, ...next.map((x) => [pairs(x), x])
    .map(([old, x]) => taken(old, x)));
}

/** One row for a talk this writer could not write, keeping its words. */
function holdLost(order, talk, words) {
  const why = `Talk ${talk.id} is held: another writer changed it first. `
    + `Not written: ${words}`;
  const rows = order.approvals ?? [];
  const had = rows.find((r) => r.kind === 'held' && r.matter === talk.id);
  if (had?.why === why) return;
  const row = heldRow({ order: order.jobNumber ?? order.orderId,
    matter: talk.id, seat: 'account-manager', why,
    at: new Date().toISOString() });
  order.approvals = had ? rows.map((r) => (r === had ? { ...had, ...row,
    history: [...had.history ?? [], { why: had.why, at: had.at }] } : r))
    : [...rows, row];
}

/** Lays `order`'s lists on the file's (`disk`, as parsed now), in place. */
export function reconcile(order, disk) {
  const base = order[READ] && JSON.parse(order[READ]);
  const rows = base
    ? rowsNow(base.approvals, order.approvals ?? [], disk.approvals ?? [])
    : rowsAdded(order.approvals ?? [], disk.approvals ?? []);
  put(order, 'approvals', rows);
  const losses = [];
  const lost = (t, words) => losses.push([t, words]);
  for (const key of ['talks', 'contactTalks']) {
    if (!order[key] && !disk[key]) continue;
    const mine = order[key] ?? [];
    const filed = disk[key] ?? [];
    if (!order[key]) order[key] = [];
    put(order, key, base ? talksNow(base[key], mine, filed, lost)
      : [...filed, ...mine.filter((m) => !filed.some((t) => t.id === m.id))]);
  }
  for (const [talk, words] of losses) holdLost(order, talk, words);
}
