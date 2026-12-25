// Our own products on social media (LEDGER 4yy): each has its own order,
// facts and screens, and nothing of one is told to the seats of another.
// Every fact is a line of a signed document, never typed here.
import fs from 'node:fs';
import path from 'node:path';
import { OWN_POSITIONING } from './positioning-own.mjs';
import { byLanguage } from './site-page-text.mjs';
import { ownSite } from './own-site.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const SHOTS = 'docs/briefs/site-v3-client/screens';
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

// who each product is sold to and what is different (LEDGER 4zd), in
// the owner's words; a line is filed, never made up
const OWNER = 'owner, LEDGER 4zd';
const own = (...says) => says.map((say) => ({ say, source: OWNER }));
const BROKERS = {
  buyer: own('The owner or manager of a UAE insurance brokerage')[0],
  // the first line of each is the main contrast; the order matters
  today: own('A brokerage\'s work is spread over a quotation system, a CRM, '
    + 'an ERP, payroll and many more, with many staff, and leads, renewals '
    + 'and notifications not linked',
  'Their own clients usually have no app: only the company has a system'),
  cost: own('Leads, renewals and notifications are not linked'),
  difference: own('One complete system built for insurance brokerage: '
    + 'quotations, CRM, finance and HR, every side of the brokerage, with '
    + 'no separate modules to join up',
  'The brokerage\'s customers get their own separate app, where they sign '
    + 'up as an individual with their family or as a company with its fleet',
  'Less paperwork and less manual work: more of it is automated'),
  access: own('It is one system with different access, not three apps',
    'The brokerage\'s own side is not on the app stores'),
  notYet: own('Never say the customer app is on an app store today',
    'Say "many brokerages": never a number, never a named rival, never '
    + '"the only" or "the first"',
    'The brokerage\'s clients get "their own app": never say portal'),
};

export const SETS = {
  'Insurance Brokers': { page: '/insurance-brokers', positioning: BROKERS,
    shots: `${SHOTS}/insurance-brokers/social`,
    audience: 'UAE insurance brokerages of every size. Owners and managers '
      + 'decide.' },
  // its set is made once its app is built (4yy)
  Marketing: { page: '/marketing', shots: `${SHOTS}/marketing`,
    positioning: OWN_POSITIONING.Marketing,
    waits: 'the app is not built yet' },
};

export const fullName = (product) => `MubinFlow - ${product}`;

/** The set of a product, or a refusal that says why it waits. */
export function setOf(product) {
  const set = SETS[product];
  if (!set) throw new Error(`no social set for "${product}"`);
  if (set.waits) throw new Error(`${fullName(product)}: ${set.waits}`);
  return set;
}

/** What the product does: each paragraph of its page in the signed
 * website copy, as a fact with its source. */
export function pageFacts(product) {
  const SITE = ownSite();
  const doc = read(`${SITE}/docs/website-copy.json`);
  const page = byLanguage('website-copy', doc.body ?? doc).pages
    .find((p) => p.path === SETS[product].page);
  if (!page) throw new Error(`the signed copy has no page of ${product}`);
  // what their documents say comes from the profile, never from here
  return page.text.en.body.split(/\n\s*-{3,}/)[0].split(/\n+/)
    .filter((l) => l.trim() && !l.startsWith('#') && !/^Book /.test(l))
    .map((say) => ({ say, source: `${SITE}/docs/website-copy.json, ${
      SETS[product].page}` }));
}
