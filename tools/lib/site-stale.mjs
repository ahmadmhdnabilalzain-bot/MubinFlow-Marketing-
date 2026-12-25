// A ruling on a website document after the site is built: what was built
// on it is stale. The build's signature and the client's approval of it
// come off before anything else moves, so the order stands at the build
// again; the build step makes the ruled document first. After delivery it
// is the client's change request, and nothing is taken back here.
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { unsettled } from './site-launch-due.mjs';
import { ruledOn } from './site-ruled.mjs';

export const SITE_DOCS = ['website-brief', 'measurement-plan',
  'arabic-brand-sheet', 'website-copy'];

/** The website documents whose ruled change is still due. */
export const ruledDocs = (order) => SITE_DOCS
  .filter((a) => ruledOn(order, a).length > 0);

const WHY = 'a ruled document changes: built and checked again';
const delivered = (o) => o.live === true || (o.delivered && !o.ownSite);

/** True when the build was taken back; the order file is then written. */
export function reopenForRuling(file) {
  const order = readOrderFile(file);
  // a switch stopped part way is settled first, from the build it began
  if (delivered(order) || !order.signed?.includes('website-build')
    || unsettled(order) || ruledDocs(order).length === 0) return false;
  const { approved, ...rest } = order;
  rest.signed = order.signed.filter((a) => a !== 'website-build');
  rest.remakes = [...(order.remakes ?? []), { at: new Date().toISOString(),
    artifact: 'website-build', why: WHY, version: approved?.version ?? 1,
    ...(approved ? { approved } : {}) }];
  writeOrderFile(file, rest);
  console.log(`REMAKE website-build: ${WHY}`);
  return true;
}
