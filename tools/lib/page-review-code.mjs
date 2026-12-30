// A refused page brought back with the same code and the same look
// (lib/page-seen.mjs) goes back to the maker as "nothing changed", with
// nobody asked and no new review. Any other build is reviewed whole.
import { buildMark, refusedMarks } from './page-review-talk.mjs';

const SAME = 'nothing changed: the code of the pages is what was refused';

/** The step's result for a refused build filed again, else null. */
export async function nothingShows(ctx, order) {
  const refused = refusedMarks(order);
  if (!refused.length) return null;
  const tag = await buildMark(ctx, order);
  return refused.some((r) => r.mark === tag)
    ? { ok: false, returns: [SAME] } : null;
}
