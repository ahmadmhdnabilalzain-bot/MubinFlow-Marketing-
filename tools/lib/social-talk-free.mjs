// A go-on on a held picture's one row also reopens the judge's talk on that
// picture, so exactly one more take is allowed and judged as always. No
// other picture's talk is touched.
import path from 'node:path';
import { openRows } from './held-rows.mjs';
import { talkName } from './social-pictures.mjs';
import { releaseRow } from './talk-release.mjs';

export async function freeTalk({ folder, job, id }) {
  const file = path.join(folder, 'order.json');
  const matter = `${job}:picture:${talkName(`${id} cover`)}/made`;
  if (!openRows(file, job).some((r) => r.matter === matter)) return;
  await releaseRow(file, job, { matter, by: 'account-manager',
    words: 'go on: the piece\'s row' });
}
