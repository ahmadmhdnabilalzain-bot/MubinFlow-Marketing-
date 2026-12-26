// What a writer of an order file keeps of what others filed since it read
// it (LEDGER 4ut: nothing filed is lost, nothing ended comes back). Rows,
// approvals and talks are laid on the file as it is now; every other field
// is the writer's own. Called only under the order's lock (hand-edit.mjs).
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
// two talks on one matter keep a row each (held-join.mjs)
const keyOf = (r) => (r.kind === 'held' ? `held ${r.matter} ${r.talk ?? ''}`
  : r.id ?? JSON.stringify(r));
const byKey = (rows, key) => new Map(rows.map((r) => [key(r), r]));

/** A row somebody ended since the read stays ended; one that appeared
 * since is kept; one this writer ended goes. */
function rowsNow(base, mine, disk) {
  const was = byKey(base, keyOf);
  const there = byKey(disk, keyOf);
  const kept = mine.flatMap((r) => {
    const k = keyOf(r);
    if (!was.has(k)) return [r];
    if (!there.has(k)) return [];
    return [same(r, was.get(k)) ? there.get(k) : r];
  });
  const held = new Set(kept.map(keyOf));
  return [...kept, ...disk.filter((r) => !was.has(keyOf(r))
    && !held.has(keyOf(r)))];
}

/** A writer whose read is not known only adds: no row on disk is dropped. */
function rowsAdded(mine, disk) {
  const held = new Set(mine.map(keyOf));
  return [...disk.filter((r) => !held.has(keyOf(r))), ...mine];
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
  const was = byKey(base, (t) => t.id);
  const there = byKey(disk, (t) => t.id);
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
  if (!order[key]) {
    if (next.length) order[key] = next;
    return;
  }
  const old = byKey(order[key], key === 'approvals' ? keyOf : (t) => t.id);
  order[key].splice(0, order[key].length, ...next.map((x) => taken(
    old.get(key === 'approvals' ? keyOf(x) : x.id), x)));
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
  for (const key of ['talks', 'contactTalks']) {
    if (!base && !order[key]) {
      if (disk[key]) order[key] = disk[key];
      continue;
    }
    put(order, key, talksNow(base?.[key] ?? [], order[key] ?? [],
      base ? disk[key] ?? [] : (disk[key] ?? []).filter((t) => !(order[key]
        ?? []).some((m) => m.id === t.id)),
      (t, words) => losses.push([t, words])));
  }
  for (const [talk, words] of losses) holdLost(order, talk, words);
}
