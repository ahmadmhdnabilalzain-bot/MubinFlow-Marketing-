// A film sent with no job id cannot be looked up: the paid record holds
// it and the team gets the paid door's row (tools/lib/paid-call.mjs).
import { holdRow } from "../../../tools/lib/paid-call.mjs";
import type { Claim } from "../../../tools/lib/paid-jobs.mjs";

export type FilmRow = { dir: string; job: string; page: string };

/** The claim, knowing whether it is left with a send and no job id. */
export function watched(open: Claim) {
  let lost = !!open.rec?.unknown && !open.rec.id;
  // the answer that bought a send stays on the record through it
  const freedBy = open.rec?.freedBy;
  return { lost: () => lost, open: { ...open,
    put: (next: { unknown?: boolean; id?: string }) => {
      lost = !!next.unknown && !next.id;
      open.put({ ...next, ...(freedBy && { freedBy }) });
    },
    drop: () => { lost = false; open.drop(); } } };
}

/** The paid door's row: its release lets exactly one more send go. */
export function teamRow(key: string, width: number,
  row: FilmRow | undefined) {
  if (!row) return;
  holdRow(`paid:${key}`, "we can't tell whether this film was bought: no "
    + `answer came. ${row.page}, ${width} px wide. `
    + "Look at the studio's list; go on buys it once more, stop buys "
    + "nothing", { dir: row.dir, job: row.job });
}
