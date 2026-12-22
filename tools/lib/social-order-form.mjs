// The social order's month helpers (LEDGER 4wm): how many pieces are
// made at once, the package form of a written piece, and the words the
// copywriter chooses hashtags from. Split from social-order-seams.mjs.
import { isFilm } from './social-film.mjs';
import { gateCopy } from './social-order-text.mjs';
import { languagesOf } from './social-languages.mjs';
import { checkHashtags, keptHashtags } from
  '../../packages/worker-service/src/social-hashtags.ts';

/** How many pieces of the month are made at once (LEDGER 4wm). */
export const PARALLEL = 6;

/** The package form a written piece is made as (4wm). */
export const formOfWritten = (w) => isFilm(w)
  ? (w.film !== undefined ? 'cinematic' : 'motion')
  : w.kind === 'carousel' ? 'carousel' : 'static';

/** The words the copywriter is given to choose hashtags from. */
export const basisOf = (b) => ({ business: b.business, sector: b.sector,
  words: String(b.goals ?? '').split(/[^\p{L}\p{N}]+/u)
    .filter((x) => x.length > 3) });

/** (On in the production wiring) hashtags are checked in words: a bad
 * one is left out; with none left the copywriter is asked, twice. */
export const makeTagged = ({ hashtags, agents, door, briefOf,
  catalogue }) => async (c, o, w) => {
  if (!hashtags) return w;
  let cur = w;
  const b = await briefOf(c, o);
  for (let tries = 0; ; tries++) {
    const v = checkHashtags(cur.hashtags, cur.platform, basisOf(b));
    if (v.ok) return { ...cur, hashtags: v.tags };
    // what stands without the bad tags is enough: no call is paid for it
    const kept = keptHashtags(cur.hashtags, cur.platform, basisOf(b));
    if (kept.ok) return { ...cur, hashtags: kept.tags };
    if (tries === 2) throw new Error(`the hashtags for ${cur.day} `
      + `are refused: ${v.faults.join(' ')}`);
    cur = gateCopy(await door('social-repair', 'copywriter', c, o,
      async () => agents.repair(b, cur, v.faults.map(
        (x) => `hashtags: ${x}`), catalogue)), languagesOf(b));
  }
};

/** What the order says as fact, in its own words: the only source of a
 * figure. Where a fact came from is not part of it. */
export const factsText = (b) => said([b?.facts, b?.offer, b?.business])
  .join('\n');

function said(v) {
  if (typeof v === 'string') return [v];
  if (!v || typeof v !== 'object') return [];
  return Object.entries(v).flatMap(([k, x]) => (
    k === 'source' ? [] : said(x)));
}
