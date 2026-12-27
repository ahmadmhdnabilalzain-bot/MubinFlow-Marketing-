// A held row is its talk's (LEDGER 5ef), not its matter and seat: two talks
// never share a row, and one talk filed twice (by the door and by a step)
// is one row holding what both say. It loads nothing.

/** `row` names the talk `talk`, by its matter too (`<piece>/<talk>`). */
const named = (row, talk) => row.matter === talk
  || String(row.matter).endsWith(`/${talk}`);

/** The same hold: one talk's rows, or, where neither names a talk, one
 * seat's on one matter. A road's own hold that names no talk, on the
 * talk's matter, is shown in the talk's row under its own name. */
export function sameHold(a, b) {
  if (a.kind !== 'held' || a.matter !== b.matter) return false;
  if (a.talk && b.talk) return a.talk === b.talk;
  if (a.talk) return named(b, a.talk);
  if (b.talk) return named(a, b.talk);
  return a.seat === b.seat;
}

/** The row the one door wrote, known by its opening words. */
export const doorsRow = (r) => Boolean(r.talk)
  && r.why.startsWith(`Talk ${r.talk} is held: `);

/** Whose a row's reason is: 'talk' (the door's, and `owner: 'door'`, what
 * unfinished() files for it), 'talk:<seat>' (a step that says only what
 * the talk says: `owner: 'talk'`) or the seat of a road's own hold, which
 * outlives the talk even where it names it. */
const owner = (r) => {
  if (doorsRow(r) || r.owner === 'door') return 'talk';
  return r.owner === 'talk' ? `talk:${r.seat}` : r.seat;
};
const dies = (x) => x.by === 'talk' || x.by.startsWith('talk:');

/** The row's sentences: the same one from two owners is said once. */
const said = (list) => [...new Set(list.map((x) => x.why))].join(' ');

const reasonsOf = (r) => r.reasons
  ?? [{ by: owner(r), seat: r.seat, why: r.why, at: r.at }];

/** `had` with what `row` adds: one row, the door's sentence first, every
 * field of either kept. Each owner has one reason, its latest; a reason
 * that changed gives the row its new time (news to the alarm). */
export function joinRows(had, row) {
  if (!had.reasons && !row.reasons && doorsRow(had) === doorsRow(row)
    && owner(had) === owner(row)) {
    // a road's words follow what is true now
    return !doorsRow(had) && had.why !== row.why
      ? { ...had, ...row } : { ...row, ...had };
  }
  const by = new Map(reasonsOf(had).map((x) => [x.by, x]));
  let changed = false;
  for (const x of reasonsOf(row)) {
    if (by.get(x.by)?.why === x.why) continue;
    by.set(x.by, x);
    changed = true;
  }
  const reasons = [...by.values()]
    .sort((a, b) => (b.by === 'talk') - (a.by === 'talk'));
  const base = doorsRow(row) ? { ...had, ...row } : { ...row, ...had };
  return { ...base, ...(reasons.length > 1 && { reasons }),
    why: said(reasons),
    at: changed ? row.at : had.at };
}

/** `row` holding for `list` alone; null where that is nothing. */
const only = (row, list) => {
  if (!list.length) return null;
  const { reasons, ...left } = row;
  return { ...left, seat: list[0].seat, at: list[0].at,
    why: said(list),
    ...(list.length > 1 && { reasons: list }) };
};

/** Each side takes its own reasons only; the row goes when none is left.
 * What is left of `row` once its talk has closed: a road's hold, or null. */
export function afterTalk(row) {
  const left = only(row, reasonsOf(row).filter((x) => !dies(x)));
  if (!left) return null;
  const { talk, ...road } = left;
  return road;
}

/** What is left once a road takes its hold back: the talk's, or null. The
 * door's row is the talk's: no road takes it. */
export function afterRoad(row) {
  if (!row.reasons) return doorsRow(row) ? row : null;
  const left = only(row, row.reasons.filter(dies));
  if (!left) return null;
  const { piece, places, ...talks } = left;
  return talks;
}

/** What a person's answer leaves of `row`: where talk and road share it,
 * the answer is the talk's and the road's hold stands, new to the alarm. */
export function afterRelease(row) {
  const left = row.reasons && afterTalk(row);
  return left ? { ...left, at: new Date().toISOString() } : null;
}
