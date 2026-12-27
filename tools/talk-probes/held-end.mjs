// A road where the late yes must not let the work go on: its probe says
// what has to be true there and what closes it, and the walk proves both
// (tools/lib/talk-unhad-verdict.mjs). Nothing is skipped: a road that goes
// on, asks, buys or files anything else than it says here is red.
export const end = {};

/** `truth`, by kind of walk (stop, late, quiet):
 *   { words, asks, open, rows: [{ matter, talk, says }] }
 * `asks` is for side 1 and side 2; `talk` true where the row is the talk's
 * own; `words` and `says` are regex sources. `close()`: the act that ends
 * the hold, after which the same command goes on and leaves no row.
 * Or { goes: true, own, remade }: the release of the step's own rows,
 * named in `own`, is what closes it, and orders `remade` calls. */
export function endsHeld(truth, close) {
  Object.assign(end, { truth, close });
}

const seenRows = (heldRows) => heldRows().map((r) => ({ matter: r.matter,
  talk: r.talk === r.matter, why: r.why }));

/** What the walk of `kind` finds there, then what closing it leaves.
 * `rerun()`: the same command once more; its words, '' where it went on. */
export async function walkEnd(kind, { seen, heldRows, rerun }) {
  const truth = end.truth?.[kind];
  if (!truth) return;
  if (truth.goes) {
    seen.end = { truth };
    return;
  }
  const made = seen.remade;
  seen.end = { truth, rows: seenRows(heldRows), remade: made,
    asks: seen.asks, open: seen.open.length };
  await end.close();
  seen.end.closed = await rerun();
  seen.end.closedRows = heldRows().map((r) => r.matter);
}
