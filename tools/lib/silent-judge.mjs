// A seat (a judge, a maker) who gives no answer is no try on the work:
// nothing is counted against it and nothing gives up. The clock asks again
// 10 minutes, one hour and six hours after the first silence, then every
// six hours, on one row; the answer closes it. A person's done or go-on
// takes the row, and the next run asks at once.
import { fileHeld, rowGone } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import { silentRow } from './silent-row.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { dueAfter } from './talk-due.mjs';

const KEY = 'silentJudges';

const keep = (file, matter, state) => {
  const order = readOrderFile(file);
  const { [matter]: _was, ...rest } = order[KEY] ?? {};
  writeOrderFile(file, { ...order,
    [KEY]: state ? { ...rest, [matter]: state } : rest });
};

/** The order's clock says `matter` is due: its seat is asked at the next
 * run, whatever this machine's time. */
export function clockDue(file, matter) {
  const state = readOrderFile(file)[KEY]?.[matter];
  if (state) keep(file, matter, { ...state, clock: true });
}

/** Asks `ask(heard)` unless this judge's silence is not yet due again;
 * `heard(seat)` wraps the seat's call, so an answer is known from none:
 * the last call decides.
 * `q`: { file, job, matter, seat, what (the step, in words) }. Returns
 * { got }, or { silent: why } with nothing counted; a failure after the
 * judge answered is thrown, for the caller's own count. */
export async function askJudge(q, ask) {
  const { file, job, matter, seat, what } = q;
  const state = readOrderFile(file)[KEY]?.[matter];
  const row = openRows(file, job).find((r) => r.matter === matter);
  // a person took the row: one real ask, whatever the clock says
  if (state && row && !state.clock && Date.now() < Date.parse(state.since)
    + dueAfter(state.n - 1) * 60_000) {
    return { silent: row.why };
  }
  let answered = false;
  const heard = (call) => async (...args) => {
    answered = false;
    const said = await call(...args);
    answered = true;
    return said;
  };
  const over = () => {
    if (state) keep(file, matter, null);
    rowGone(file, matter);
  };
  try {
    const got = await ask(heard);
    over();
    return { got };
  } catch (e) {
    if (answered) {
      over();
      throw e;
    }
    const since = state?.since ?? new Date().toISOString();
    keep(file, matter, { since, n: (state?.n ?? 0) + 1 });
    const why = `${what} is held: the seat gave no answer (${e.message}); `
      + 'the clock asks again, and the order goes on once it answers';
    fileHeld(file, silentRow(heldRow({ order: job, matter, seat, why,
      at: new Date().toISOString() })));
    return { silent: why };
  }
}
