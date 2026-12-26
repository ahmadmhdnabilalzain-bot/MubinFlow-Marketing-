// Kit: an order on a signed intake confirms its read-back the real way.
// The seat's answer comes from a stub translator (never a model call):
// the machine's own facts and a plain page that states them. The diff,
// the page checks, the client's queue and the typed confirming word are
// the real ones (tools/lib/read-back.mjs); no hold is bypassed.
import fs from 'node:fs';
import { confirmWordOf } from './make-util.mjs';
import { confirmReadBack, factsOf, recordReadBack } from './read-back.mjs';

const isWord = await confirmWordOf({});
const AR = 'موقعكم يضم الصفحات المتفق عليها بالعربية والإنجليزية';

/** The stub translator's page: both languages, every fact in words. */
export function pageOf(facts) {
  const named = [...facts.colours, ...facts.live, ...facts.coming]
    .join(', ');
  const hex = facts.colours.join(' ');
  return { en: 'You asked for a site with '
    + `${facts.deliverableCount} deliverable(s) in `
    + `${facts.languages.join(' and ')}; named: ${named}.`,
  ar: `${AR} ${hex}.` };
}

/** The confirmed talk the stand-in's page carries. */
export const TALKS = [{ id: 'read-back/stand-in', asker: 'account-manager',
  to: 'strategist', state: 'confirmed' }];

/** The order file's read-back made and confirmed with the client's
 * typed word; the order is written back. Returns the order. */
export function confirmedReadBack(file, typed = 'Confirmed') {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const facts = factsOf(order);
  const r = recordReadBack(order, { summary: pageOf(facts), facts },
    { now: '2026-12-18T09:00:00+04:00', talks: TALKS });
  const done = confirmReadBack(r.order, typed, order.client, isWord);
  if (done.problems) throw new Error(done.problems.join('; '));
  fs.writeFileSync(file, JSON.stringify(done.order, null, 2));
  return done.order;
}
