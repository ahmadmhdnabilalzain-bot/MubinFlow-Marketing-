// The social order's text doors (LEDGER 4rr, 4sk, 4su, 4sv): the days
// posts are due, the signed brief the knowledge door reads, and the one
// gate every post's copy passes. Split from social-order-seams.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { gateClientText } from './owner-terms-gate.mjs';
import { oneProductOnly } from './one-product.mjs';
import { gateDesign } from './social-order-design.mjs';
import { beatsOf, shownLines } from './social-story.mjs';
import { lostCaptions, namesOf, onlyAsked }
  from './social-languages.mjs';

const DAY = 86_400_000;

/** The next `n` working days (Monday to Friday, the UAE week) from
 * `at`, every second day, starting two days on. */
export function postingDays(at, n) {
  const out = [];
  let t = Date.parse(at) + 2 * DAY;
  while (out.length < n) {
    const wd = new Date(t).getUTCDay();
    if (wd !== 0 && wd !== 6) { out.push(new Date(t).toISOString()
      .slice(0, 10)); t += 2 * DAY; } else t += DAY;
  }
  return out;
}

/** The signed brief the knowledge door reads for an order (LEDGER 4sk,
 * 4su): the brief the client confirmed after the read-back, as the
 * signed-off document the door's briefOf accepts. Written once. */
export function writeBrief(jobsRoot, order, brief, date) {
  const file = path.join(jobsRoot, order, 'docs', 'client-brief.json');
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ envelope: { status: 'signed-off',
    version: 1, date, signOff: { by: 'account-manager', date },
    clientApproval: { name: brief.business, role: 'client-owner', date,
      proof: 'read-back confirmed' } }, body: brief }, null, 1));
}

/** The post copy leaves the writer only when it keeps the owner terms
 * (the one gate of every client-facing text, `post-copy`); a refused
 * post is thrown, never kept, shown or sent. Only the order's languages
 * stay (`langs`), and one of them missing is refused. */
export function gateCopy(w, langs) {
  onlyAsked(w, langs);
  const lost = lostCaptions(w.caption, langs);
  if (lost.length) throw new Error(`the ${w.kind ?? 'post'} has no `
    + `${namesOf(lost)} caption`);
  for (const l of langs) gateClientText(w.caption[l], 'post-copy');
  gateDesign(w.design);
  for (const t of (beatsOf(w.motion) ?? []).flatMap((x) => [...shownLines(x),
    x.moves])) gateClientText(String(t ?? ''), 'post-copy');
  return oneProductOnly(w);
}
