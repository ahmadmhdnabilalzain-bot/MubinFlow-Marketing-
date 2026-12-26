// A held row is its talk's (LEDGER 5ef), not its matter and seat: two talks
// never share a row, and one talk filed twice (by the door and by a step)
// is one row holding what both say. It loads nothing.

/** `row` names the talk `talk`, by its matter too (`<piece>/<talk>`). */
const named = (row, talk) => row.matter === talk
  || String(row.matter).endsWith(`/${talk}`);

/** The same hold: one talk's rows, or, where neither names a talk, one
 * seat's on one matter. */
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

/** `had` with what `row` adds: the door's sentence first, the step's after
 * it, every field of either kept, the first time kept. */
export function joinRows(had, row) {
  if (doorsRow(had) === doorsRow(row)) return { ...row, ...had };
  const [door, step] = doorsRow(had) ? [had, row] : [row, had];
  const own = door.step ? door.why.slice(0, -door.step.length - 1)
    : door.why;
  return { ...step, ...door, step: step.why, why: `${own} ${step.why}`,
    at: had.at };
}
