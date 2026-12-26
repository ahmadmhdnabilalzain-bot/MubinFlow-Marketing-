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

/** Each reason `row` holds for, with whose it is: 'talk', or the seat of
 * a road's own hold, which outlives the talk. */
const reasonsOf = (r) => r.reasons ?? [{ by: r.talk ? 'talk' : r.seat,
  seat: r.seat, why: r.why, at: r.at }];

/** `had` with what `row` adds: one row, the door's sentence first, every
 * field of either kept, each reason with its owner, the first time kept. */
export function joinRows(had, row) {
  if (doorsRow(had) === doorsRow(row)) return { ...row, ...had };
  const [door, other] = doorsRow(had) ? [had, row] : [row, had];
  const own = reasonsOf(door)[0];
  const reasons = [own, ...reasonsOf(other).filter((x) => x.why !== own.why)];
  return { ...other, ...door, reasons,
    why: reasons.map((x) => x.why).join(' '), at: had.at };
}

/** `row` holding for `reason` alone. */
const only = (row, reason) => {
  const { reasons, ...left } = row;
  return { ...left, seat: reason.seat, why: reason.why, at: reason.at };
};

/** Each side takes its own reason only; the row goes when none is left.
 * What is left of `row` once its talk has closed: a road's hold, or null. */
export function afterTalk(row) {
  const road = row.reasons?.find((x) => x.by !== 'talk');
  if (!road) return null;
  const { talk, ...left } = only(row, road);
  return left;
}

/** What is left once a road takes its hold back: the talk's, or null. The
 * door's row is the talk's: no road takes it. */
export function afterRoad(row) {
  if (doorsRow(row) && !row.reasons) return row;
  const talk = row.reasons?.find((x) => x.by === 'talk');
  if (!talk) return null;
  const { piece, places, ...left } = only(row, talk);
  return left;
}
