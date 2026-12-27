// Returned work (talk-release.mjs) is over once another piece of the same
// matter has passed a judge: its talk is closed as met and its row goes.
import { fileHeld } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { refusedWhy } from './lift-words.mjs';
import { replaced, sentBack, unlifted, waits } from './talk-state.mjs';
import { superseded } from './talk-superseded.mjs';

/** Closes each returned talk of `talks` that `ofMatter` names as met by
 * the new piece `by`, which a judge has passed; true where one was. `file`:
 * the order the rows lie on, where there is one; `held`: the copy of it a
 * caller keeps and writes later. */
export const closeSentBack = (talks, ofMatter, by, file, held) =>
  closeMet(sentBack, talks, ofMatter, by, file, held);

function closeMet(over, talks, ofMatter, by, file, held) {
  let any = false;
  talks.forEach((t, i) => {
    if (!over(t) || !ofMatter(t)) return;
    const at = new Date().toISOString();
    talks[i] = { ...t, acted: at, turns: [...t.turns, { by: t.to,
      kind: 'event', text: `A new piece passed: ${by}.`, at }] };
    const its = (r) => r.kind === 'held' && r.talk === t.id;
    for (const r of file ? openRows(file).filter(its) : []) {
      changeRows(file, r.order, r.matter, () => null);
    }
    if (held?.approvals) {
      held.approvals = held.approvals.filter((r) => !its(r));
    }
    any = true;
  });
  return any;
}

/** A "stands" refuses its bytes for ever, whatever becomes of its talk:
 * the one place for it. `piece`: the one now handed in, `{ by, passed,
 * refused(t) }`. Another piece that passed closes the talk and its row;
 * the refused bytes back open it again, with its one row. All from what is
 * stored, so any later run does what a dead one left owed. True where a
 * talk changed. `answers`, asked for the refused bytes, is what still
 * holds them. */
export function keepRefusal(talks, ofTalk, piece, file, job) {
  let changed = false;
  talks.forEach((t, i) => {
    const over = t.lifted === false || t.back === true;
    if (!ofTalk(t) || !over) return;
    const back = piece.refused(t);
    if (back && t.answered) {
      const { acted: _a, answered: _b, ...open } = t;
      talks[i] = { ...open, again: true };
      changed = true;
    } else if (!back && piece.passed && !t.acted) {
      const kept = { ...t, refused: piece.bytes?.(t) ?? t.refused,
        answered: piece.by };
      talks[i] = kept;
      closeMet(() => true, talks, (x) => x === kept, piece.by, file);
      changed = true;
    }
  });
  return changed;
}

/** The talk that refuses the bytes now handed in after another piece had
 * passed, with its one row filed. */
export function refusedAgain(talks, ofTalk, piece, file, job) {
  const t = talks.find((x) => ofTalk(x) && x.again && x.lifted === false
    && piece.refused(x));
  if (!t) return undefined;
  if (!openRows(file).some((r) => r.kind === 'held' && r.talk === t.id)) {
    fileHeld(file, heldRow({ order: job, matter: t.id, seat: t.to,
      talk: t.id, owner: 'talk', at: new Date().toISOString(),
      why: refusedWhy(t) }));
  }
  return refusedWhy(t);
}

/** A talk of a place that a newer piece takes the place of. */
const holdsOld = (t) => sentBack(t) || unlifted(t) || waits(t)
  || (replaced(t) && !t.judged);

/** The new piece in a place (`by` its talk) takes over from the older held
 * talks of it (`ofPlace`). They are replaced, never passed: the same words
 * handed in again are judged again. `passed`: the new piece is clean, so no
 * row is left; else the row of `by` is the place's one row, with how often
 * it was renewed. True where a talk closed. */
export function renewPlace(talks, ofPlace, by, file, held, passed = false) {
  const older = new Set();
  talks.forEach((t, i) => {
    if (t.id === by || !ofPlace(t) || !holdsOld(t)) return;
    const gone = superseded(t, by);
    talks[i] = passed ? { ...gone, judged: true } : gone;
    older.add(t.id);
  });
  if (older.size === 0) return false;
  const its = (r) => r.kind === 'held' && older.has(r.talk);
  const rows = [...(file ? openRows(file) : []), ...(held?.approvals ?? [])];
  const again = Math.max(0, ...rows.filter(its).map((r) => r.again ?? 0));
  const mark = (r) => (r.talk === by ? { ...r, again: again + 1 } : r);
  for (const r of file ? openRows(file).filter(its) : []) {
    changeRows(file, r.order, r.matter, () => null);
  }
  for (const r of file && !passed ? openRows(file) : []) {
    if (r.talk === by) changeRows(file, r.order, r.matter, mark);
  }
  if (held?.approvals) {
    held.approvals = held.approvals.filter((r) => !its(r)).map(mark);
  }
  return true;
}
