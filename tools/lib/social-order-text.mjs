// The social order's text doors (LEDGER 4rr, 4sk, 4su, 4sv): the days
// posts are due, the signed brief the knowledge door reads, and the one
// gate every post's copy passes. Split from social-order-seams.mjs.
import { gulfDay }
  from '../../packages/worker-service/src/social-calendar.ts';
import { keyNow } from './social-folder-owner.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { gateClientText } from './owner-terms-gate.mjs';
import { oneProductOnly } from './one-product.mjs';
import { gateDesign } from './social-order-design.mjs';
import { lostCaptions, namesOf, onlyAsked }
  from './social-languages.mjs';

const DAY = 86_400_000;

/** Today in Dubai, `YYYY-MM-DD`: the day a brief is signed and the day
 * the memory files by. */
export const dubaiDay = (at = Date.now()) => gulfDay(at);

/** The next `n` working days (Monday to Friday, the UAE week) from
 * `at`, every second day, starting two days on. */
export function postingDays(at, n) {
  const out = [];
  // the day in Dubai (UTC+4, no summer time), whatever the hour in UTC
  let t = Date.parse(at) + 4 * 3_600_000 + 2 * DAY;
  while (out.length < n) {
    const wd = new Date(t).getUTCDay();
    if (wd !== 0 && wd !== 6) { out.push(new Date(t).toISOString()
      .slice(0, 10)); t += 2 * DAY; } else t += DAY;
  }
  return out;
}

const readJson = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return null;
  }
};

function setAside(file) {
  let n = 1;
  const at = () => file.replace(/\.json$/, `.corrupt-${n}.json`);
  while (fs.existsSync(at())) n++;
  fs.renameSync(file, at());
  console.error(`client brief unreadable, set aside: ${at()}`);
}

/** The signed brief the knowledge door reads for an order (LEDGER 4sk,
 * 4su): the brief the client confirmed after the read-back, as the
 * signed-off document the door's briefOf accepts. A brief that changed
 * is taken up as its next version, the one before kept beside it. */
export function writeBrief(jobsRoot, order, brief, date) {
  const file = path.join(jobsRoot, keyNow(order), 'docs',
    'client-brief.json');
  const was = readJson(file);
  // a file that cannot be read is kept aside and said so, never written over
  if (!was && fs.existsSync(file)) setAside(file);
  if (was && JSON.stringify(was.body) === JSON.stringify(brief)) return;
  const version = (was?.envelope?.version ?? 0) + 1;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (was) fs.copyFileSync(file, file.replace(/\.json$/,
    `.v${was.envelope?.version ?? 1}.json`));
  fs.writeFileSync(file, JSON.stringify({ envelope: { status: 'signed-off',
    version, date, signOff: { by: 'account-manager', date },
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
  return oneProductOnly(w);
}
