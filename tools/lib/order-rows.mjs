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
/** What names an approval that has no id: its matter and who, and the
 * version and time it was filed with, which no later edit changes. */
const nameOf = (r) => {
  const parts = [r.kind, r.matter ?? r.artifact, r.by ?? r.who ?? r.seat,
    r.version, r.at];
  return r.id ?? (parts.some((x) => x !== undefined) ? parts : r);
};
/** The same entry in two readings: a held row by its hold (held-join.mjs),
 * any other by its name. */
const sameEntry = (a, b) => (isHeld(a) || isHeld(b) ? sameHold(a, b)
  : same(nameOf(a), nameOf(b)));
const match = (list, r) => list.find((x) => same(x, r))
  ?? list.find((x) => sameEntry(x, r));
/** A hold's words written since `was` are a new failure, which no release
 * of the old one throws away; stamps and marks are not words. */
const newWords = (r, was) => isHeld(r) && r.why !== was.why;
/** Two writers changed one entry: a held row says both, any other takes
 * the fields this writer changed. */
const both = (there, mine, was) => (isHeld(mine) ? joinRows(there, mine)
  : { ...there, ...Object.fromEntries(Object.entries(mine)
    .filter(([k, v]) => !same(v, was?.[k]))) });

/** What becomes of this writer's row `r`. */
function rowNow(r, base, disk) {
  // a row whose seat moved says what it said: it is the one that was read
  const was = match(base, r) ?? (isHeld(r) ? base.find((x) => isHeld(x)
    && x.matter === r.matter && x.talk === r.talk && x.why === r.why)
    : undefined);
  const there = match(disk, r) ?? (was && match(disk, was));
  if (!there) return was && !newWords(r, was) ? [] : [r];
  if (was && same(r, was)) return [there];
  if (same(there, r) || (was && same(there, was))) return [r];
  return [both(there, r, was)];
}

/** A row somebody ended since the read stays ended, one this writer ended
 * goes, and a new failure either wrote meanwhile stands. */
function rowsNow(base, mine, disk) {
  const kept = mine.flatMap((r) => rowNow(r, base, disk));
  const others = disk.filter((r) => {
    if (mine.some((x) => sameEntry(x, r))) return false;
    const was = match(base, r);
    return !was || newWords(r, was);
  });
  return [...kept, ...others];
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

/** True where the filed talk already says all this writer adds, turn for
 * turn, and stands the same: two runs did the one thing, nothing is lost. */
function saidAlready(was, mine, there) {
  if (!was || mine.state !== there.state || mine.stands !== there.stands
    || Boolean(mine.acted) !== Boolean(there.acted)) return false;
  const said = (t) => JSON.stringify([t.by, t.kind, t.text]);
  const filed = (there.turns ?? []).slice(was.turns?.length ?? 0).map(said);
  return (mine.turns ?? []).slice(was.turns?.length ?? 0).every((t) => {
    const at = filed.indexOf(said(t));
    return at >= 0 && filed.splice(at, 1).length > 0;
  });
}

/** A time of when something was done: two runs never give the same. */
const isStamp = (k) => k === 'acted' || k.endsWith('At');

/** What this writer changed besides the turns that the filed talk does not
 * say: `add` where the filed talk left the field alone, else `clash`. */
function ownFields(was, mine, there) {
  const add = {};
  const clash = [];
  for (const [k, v] of Object.entries(mine)) {
    if (k === 'turns' || isStamp(k) || same(v, was[k]) || same(v, there[k])) {
      continue;
    }
    if (same(there[k], was[k])) add[k] = v;
    else clash.push(`${k}: ${JSON.stringify(v)}`);
  }
  return { add, clash };
}

const byId = (talks) => new Map(talks.map((t) => [t.id, t]));

/** One talk both may have changed. Where this writer's change no longer
 * fits what is filed, the filed talk stands and `lost(talk, words)`. */
function talkNow(was, mine, there, lost) {
  // removed by another and untouched here: it stays removed
  if (!there) return was && same(mine, was) ? undefined : mine;
  if (same(there, was)) return mine;
  if (same(mine, was) || same(mine, there)) return there;
  const notes = notesOnly(was, there);
  if (notes) return { ...mine, turns: [...mine.turns, ...notes] };
  if (!saidAlready(was, mine, there)) {
    lost(mine, refusedWords(mine, was));
    return there;
  }
  // every turn is filed: what else it changed is laid on, or told
  const { add, clash } = ownFields(was, mine, there);
  if (clash.length) lost(mine, clash.join(', '));
  return { ...there, ...add };
}

function talksNow(base, mine, disk, lost) {
  const was = byId(base);
  const there = byId(disk);
  const held = new Set(mine.map((t) => t.id));
  return [...mine.flatMap((t) => talkNow(was.get(t.id), t,
    there.get(t.id), lost) ?? []),
  // one this writer removed stays removed, unless another changed it since
  ...disk.filter((t) => !held.has(t.id)
    && !(was.has(t.id) && same(t, was.get(t.id))))];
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
  const pairs = key === 'approvals' ? (x) => match(list.filter(Boolean), x)
    : (x) => list.find((t) => t.id === x.id);
  list.splice(0, list.length, ...next.map((x) => [pairs(x), x])
    .map(([old, x]) => taken(old, x)));
}

/** One row for a talk this writer could not write, keeping its words. */
function holdLost(order, talk, words) {
  const why = `Talk ${talk.id} is held: another writer changed it first. `
    + `Not written: ${words}`;
  const rows = (order.approvals ?? []).filter(Boolean);
  const had = rows.find((r) => r.kind === 'held' && r.matter === talk.id);
  if (had?.why === why) return;
  const row = heldRow({ order: order.jobNumber ?? order.orderId,
    matter: talk.id, seat: 'account-manager', why,
    at: new Date().toISOString() });
  order.approvals = had ? rows.map((r) => (r === had ? { ...had, ...row,
    history: [...had.history ?? [], { why: had.why, at: had.at }] } : r))
    : [...rows, row];
}

/** True for an order read from a file, or a spread copy of one. */
export const wasRead = (order) => Boolean(order[READ]);

/** Lays `order`'s lists on the file's (`disk`, as parsed now), in place. */
export function reconcile(order, disk) {
  const base = JSON.parse(order[READ]);
  // an entry that is no row is dropped, never a reason to stop a writer
  const rows = (list) => (list ?? []).filter(Boolean);
  put(order, 'approvals', rowsNow(rows(base.approvals),
    rows(order.approvals), rows(disk.approvals)));
  const losses = [];
  const lost = (t, words) => losses.push([t, words]);
  for (const key of ['talks', 'contactTalks']) {
    if (!order[key] && !disk[key]) continue;
    const mine = order[key] ?? [];
    if (!order[key]) order[key] = [];
    put(order, key, talksNow(base[key], mine, disk[key] ?? [], lost));
  }
  for (const [talk, words] of losses) holdLost(order, talk, words);
}
