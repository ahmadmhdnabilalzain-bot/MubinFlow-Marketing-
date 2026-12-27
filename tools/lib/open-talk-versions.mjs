// Which piece and which version of its work an open talk is on. A later
// run with other work is a new version: the old talk ends as replaced and
// its row goes. Two works at once under one name, with no pieceId to tell
// them apart, are held with a row.
import path from 'node:path';
import { actionContext } from './actions.mjs';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { printOf, versionOf } from './talk-piece.mjs';
import { succeeded } from './talk-state.mjs';
import { superseded } from './talk-superseded.mjs';
import { unsettled } from './talks.mjs';

/** A talk's piece is named from what every call carries: job, step and
 * channel; a caller with more than one piece under them adds its
 * pieceId. Never from the task's words. */
export const pieceName = (t) => printOf([t.seat.job, t.seat.step,
  t.o.channel, actionContext().pieceId ?? ''].join('/'));

/** What a new talk records of the work it is on. */
export const workMarks = (t) => ({ piece: pieceName(t),
  content: versionOf(t.o) });

const jobOf = (t) => path.dirname(path.dirname(t.seat.file));

/** True where this version's talk with `to` is on file and not confirmed:
 * the seat is told, and no second ask is paid. */
export const stillOpen = (t, list, to) => list.some((x) => unsettled(x)
  && !x.replacedBy && x.to === to && x.piece === pieceName(t)
  && x.content === versionOf(t.o));

/** Nothing is guessed: that talk is held with its row and the run goes on
 * with its own work. A test run throws, so that the walk finds the
 * caller. */
function whichPiece(t, talk, keep) {
  const why = `which piece is this? ${t.seat.step} on ${t.o.channel} came `
    + `with other work while talk ${talk.id} is open: its caller names no `
    + 'pieceId';
  // the row's release ends the talk (talk-release)
  keep(t, { ...talk, unclear: true });
  fileHeldIn(jobOf(t), heldRow({ order: t.seat.job, matter: talk.id,
    seat: 'operations-manager', why, at: new Date().toISOString() }));
  if (process.env.NODE_TEST_CONTEXT) throw new Error(`open talk: ${why}`);
}

/** A talk filed before pieces were recorded is never passed over. The call
 * its id is about takes it up, as that piece; else one row asks which piece
 * it is, and it stays held until that piece runs or the row is released.
 * Gives the talk to take up, else undefined. */
function adopted(t, talk, keep) {
  if (talk.id.includes(`@${t.seat.about}#`)) {
    const { unclear, ...rest } = talk;
    const named = { ...rest, ...workMarks(t) };
    keep(t, { ...named, unclear: false });
    rowGoneIn(jobOf(t), talk.id);
    return named;
  }
  if (talk.unclear) return undefined;
  keep(t, { ...talk, unclear: true });
  fileHeldIn(jobOf(t), heldRow({ order: t.seat.job, matter: talk.id,
    seat: 'operations-manager', at: new Date().toISOString(),
    why: `which piece is this talk about? ${talk.id} (${t.seat.step}) was `
      + 'filed with no piece named' }));
  return undefined;
}

/** Nobody has judged the piece since `x` was replaced: its one row. */
const unjudged = (t, x) => fileHeldIn(jobOf(t), heldRow({ order: t.seat.job,
  matter: x.id, seat: 'operations-manager', at: new Date().toISOString(),
  why: `replaced, not yet judged: ${x.id}` }));

/** Takes up what a run left open on this piece. `list`: the talks on file;
 * `going(talk)`: true where this process still runs it; `keep`, `run`:
 * the road's own. Gives back the reply that came with a confirmation. */
export async function takeUp(t, { list, going, keep, run }) {
  let r = null;
  const name = pieceName(t);
  const version = versionOf(t.o);
  // a replaced talk is never taken up or replaced again
  for (const y of list.filter((z) => unsettled(z) && !z.replacedBy)) {
    const x = y.piece === undefined ? adopted(t, y, keep) : y;
    if (x?.piece !== name) continue;
    const other = x.content !== version;
    if (going(x)) {
      if (other && !actionContext().pieceId) whichPiece(t, x, keep);
      continue;
    }
    if (!other) {
      r = await run(t, x);
      continue;
    }
    keep(t, { ...superseded(x, 'a new version of this piece'),
      latest: version });
    rowGoneIn(jobOf(t), x.id);
    unjudged(t, x);
  }
  // one replaced earlier and still unjudged, by a release too, keeps a row
  for (const x of list.filter((z) => z.replacedBy && z.piece === name
    && !succeeded(z, list))) {
    // the bytes the piece last ran with: what a release would pass
    if (x.latest !== version) keep(t, { ...x, latest: version });
    unjudged(t, x);
  }
  return r;
}

/** The rows of replaced talks a later talk on the work has cleared. */
export function clearJudged(t, list) {
  for (const x of list) {
    if (succeeded(x, list)) rowGoneIn(jobOf(t), x.id);
  }
}
