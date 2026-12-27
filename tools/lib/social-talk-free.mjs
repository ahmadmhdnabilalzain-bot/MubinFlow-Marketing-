// A go-on on a held picture's one row also reopens the judge's talk on that
// picture, so exactly one more take is allowed and judged as always. No
// other picture's talk is touched.
import path from 'node:path';
import { changeRows, openRows } from './held-rows.mjs';
import { talkName } from './social-pictures.mjs';
import { releaseRow } from './talk-release.mjs';

const talkOf = (job, id) => `${job}:picture:${talkName(`${id} cover`)}/made`;

/** While the piece's own row is open it is the one row: the talk's row is
 * kept, for what its release grants, and raises no alarm of its own. */
export function coverTalk({ folder, job, id }) {
  changeRows(path.join(folder, 'order.json'), job, talkOf(job, id),
    (r) => ({ ...r, covered: true }));
}

export async function freeTalk({ folder, job, id }) {
  const file = path.join(folder, 'order.json');
  const matter = talkOf(job, id);
  if (!openRows(file, job).some((r) => r.matter === matter)) return;
  await releaseRow(file, job, { matter, by: 'account-manager',
    words: 'go on: the piece\'s row' });
}
