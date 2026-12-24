// A page already written for this order and passed by the director's
// review is taken as it stands: no writer is called for it again. It
// still meets today's code checks, so a page the order has since outgrown
// is written afresh.
import fs from 'node:fs';
import path from 'node:path';
import { SCORE_FLOOR } from './make-rules.mjs';

const read = (file, none) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : none);

/** The filed English pages whose review score passes, by name. `dir`:
 * the order's docs folder. */
export function passedPages(dir) {
  const { scores = {} } = read(path.join(dir,
    'website-copy-pages-review.json'), {});
  const { pages = [] } = read(path.join(dir, 'website-copy-pages.json'),
    {});
  return new Map(pages.filter((p) => p.en && scores[p.name] >= SCORE_FLOOR)
    .map((p) => [p.name, p.en]));
}
