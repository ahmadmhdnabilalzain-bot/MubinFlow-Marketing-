// What the website maker is told of the gates its page must pass (R4,
// LEDGER 4tc, 4vc): one line for every page-level SEO and GEO gate the
// build runs, from the gates' own list and constants, so a gate added
// later reaches the maker, the reviewer and the judge through the same
// generated segment. A live build was refused four times for what the
// maker had not been told: the head's share tags and the meta lengths.
import { gatesAt, ORIGIN_GATES } from './seo-geo-gates.mjs';
import { MAX_TITLE, MAX_DESC } from './seo-geo-g-links.mjs';
import { SOCIAL } from './seo-geo-g-schema2.mjs';

/** Gates whose own words carry a number or a list the gate holds as a
 * constant: the sentence is built from the constant. */
export const FROM_CONSTANTS = {
  'meta-lengths': () => `the title is at most ${MAX_TITLE} characters, `
    + `the meta description at most ${MAX_DESC}; both are present`,
  'social-tags': () => `the head holds meta ${SOCIAL.join(', ')}; the `
    + 'og:image is the address of a picture the page can serve (a file '
    + 'of the order), and it must answer 200',
};

/** The gate lines, page level (the level a build runs). */
export function gateLines() {
  return gatesAt('page').map((g) => `- ${g.id} (item ${g.items.join(', ')}`
    + `): ${FROM_CONSTANTS[g.id]?.() ?? g.title}${ORIGIN_GATES.includes(
      g.id) ? ' [runs once the site has an address]' : ''}`);
}

/** The ids of the gates a build runs at page level. */
export const gateIds = () => gatesAt('page').map((g) => g.id);
