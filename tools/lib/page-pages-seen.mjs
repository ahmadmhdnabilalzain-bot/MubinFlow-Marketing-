// The reviewer is shown every page of a build no ruling narrows: each view,
// six to an ask. The walk that is scored sees two pages; this sees them all.
import { buildSystem } from '../media-review.mjs';
import { readOrderFile as readOrder } from './hand-edit.mjs';
import { batchesOf, untriedNote } from './page-met-shown.mjs';
import { answered, partSeen } from './page-met-wait.mjs';
import { lookNow, metOf } from './page-review-talk.mjs';

const REVIEWER = 'creative-director';
const ASKED = 'Answer with JSON only: {"met": true or false, "words": "why, '
  + 'in your own words"}. "met" is false where any page shown is broken, '
  + 'unfinished, unreadable or says what must not be said.';

/** { met, words } over every page of the newest build, one fault being a
 * fault; { silent: true } where an ask had no answer. */
export async function pagesSeen(ctx, ask) {
  const now = await lookNow(ctx, readOrder(ctx.file));
  const batches = batchesOf({ now, views: Object.keys(now.views),
    files: [] });
  const note = untriedNote(now);
  let got;
  for (const [i, files] of batches.entries()) {
    got = await partSeen(ctx.file, ['pages', note], files,
      () => answered(ask, REVIEWER, metOf, { step: 'pages', files,
        pieceId: `pages-${i + 1}`,
        system: `${buildSystem(REVIEWER).text}\n\n${ASKED}`,
        task: '--- every page of the site, as a visitor sees it: part '
          + `${i + 1} of ${batches.length} ---\nMay these pages go to the `
          + `client?${note}` }));
    if (!got.met) break;
  }
  return got;
}
