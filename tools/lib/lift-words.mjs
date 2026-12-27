// What is said of a "stands" that lifted nothing: the words of its held
// row and how long its seats have been silent. It loads nothing, so the
// one door for held rows can use it.

/** The first asking of a seat and three by the clock: from then on the row
 * is raised daily, and only a seat that gives nothing is still asked. */
export const ASKS = 4;

export const WAY_OUT = 'hand over a changed piece, or a person releases it '
  + 'for a new one (answer this row, or node tools/talk-reopen.mjs <its talk '
  + 'file> --talk <this talk> --words "…" --by <who>)';

export const whyRefused = (id) => `${id} is held: a ruling of "stands" `
  + 'lifts nothing here, because no two marks say the fault is taste; the '
  + `piece stays refused. Way out: ${WAY_OUT}`;

const DAY = 86_400_000;

/** What a held row says of a talk whose "stands" lifted nothing: one hard
 * fault holds them all, and the manager is told so. */
export const refusedWhy = (talk) => `${whyRefused(talk.id)}${talk.notLifted
  ? `. Every fault stays, any of taste too: ${talk.notLifted}` : ''}`;

/** Once a seat has been asked that often, the days since the first asking:
 * the row is raised for each, so it never goes quiet. */
export function silentDays(talk) {
  const stopped = [talk.lifting?.own, talk.lifting?.second]
    .find((x) => x?.since !== undefined && x.asked >= ASKS);
  return stopped ? Math.floor((Date.now() - stopped.since) / DAY) : 0;
}
