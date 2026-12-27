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
import { isSilence } from './seat-silence.mjs';
import fs from 'node:fs';

const KEY = 'silentJudges';

const keep = (file, matter, state) => {
  const order = readOrderFile(file);
  const { [matter]: _was, ...rest } = order[KEY] ?? {};
  writeOrderFile(file, { ...order,
    [KEY]: state ? { ...rest, [matter]: state } : rest });
};

/** The order's clock says `matter` is due: its seat is asked at the next
 * run, whatever this machine's time. A folder with no order file keeps no
 * clock here, and one that cannot be read waits for the next look. */
export function clockDue(file, matter) {
  if (!fs.existsSync(file)) return;
  let state;
  try { state = readOrderFile(file)[KEY]?.[matter]; } catch { return; }
  if (state) keep(file, matter, { ...state, clock: true });
}

/** The refusals after a silence that leave the piece to a person. */
const TRIES = 3;

/** Asks `ask()` unless this judge's silence is not yet due again.
 * `q`: { file, job, matter, seat, what (the step, in words) }. Returns
 * { got }, or { silent: why } with nothing counted; any other throw is
 * thrown on, for the caller's own count. A refusal after a silence leaves
 * the piece its one row: on the clock, then, after `TRIES`, a person's. */
export async function askJudge(q, ask) {
  const { file, job, matter } = q;
  const state = readOrderFile(file)[KEY]?.[matter];
  const row = openRows(file, job).find((r) => r.matter === matter);
  // a person took the row: one real ask, whatever the clock says
  const refused = row ? state?.refused ?? 0 : 0;
  if (row && (refused >= TRIES || (state && !state.clock && Date.now()
    < Date.parse(state.since) + dueAfter(state.n - 1) * 60_000))) {
    return { silent: row.why };
  }
  const over = () => {
    if (state) keep(file, matter, null);
    rowGone(file, matter);
  };
  /** The piece is still held: its one row now says `said`. */
  const stands = (count, said, clock) => {
    keep(file, matter, { since: state?.since ?? new Date().toISOString(),
      n: (state?.n ?? 0) + 1, ...(count && { refused: count }) });
    return refile(q, said, clock);
  };
  const no = (message, counts) => {
    const count = refused + (counts ? 1 : 0);
    stands(count, refusal(message, count), count < TRIES);
  };
  try {
    const got = await ask();
    // a refusal handed back after a silence ends no hold
    if (got?.ok === false && row) no(got.message, got.code === 'failed');
    else over();
    return { got };
  } catch (e) {
    // a held run asked nothing: the holder's row stands, not a second one
    if (e.held) throw e;
    if (isSilence(e)) {
      return { silent: stands(refused, silence(e), true) };
    }
    // a refused key is the team's, told by the job runner: no row here
    if (e.account || !row) over();
    else no(e.message, true);
    throw e;
  }
}

const silence = (e) => `the seat gave no answer (${e.message}); the clock `
  + 'asks again, and the order goes on once it answers';
const refusal = (message, count) => `the seat refused (${message}); ${
  count < TRIES ? 'the clock tries again'
    : `${TRIES} tries are used: answer to have it tried again`}`;

/** The one row of `matter`, saying how things stand now. */
function refile({ file, job, matter, seat, what }, said, clock) {
  const why = `${what} is held: ${said}`;
  const row = heldRow({ order: job, matter, seat, why,
    at: new Date().toISOString() });
  rowGone(file, matter);
  fileHeld(file, clock ? silentRow(row) : row);
  return why;
}
