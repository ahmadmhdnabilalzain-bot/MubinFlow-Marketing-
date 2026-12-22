// Our own products on social media (LEDGER 4yy): each has its own order,
// facts and screens, and nothing of one is told to the seats of another.
// Every fact is a line of a signed document, never typed here.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const SITE = 'jobs/mubinflow-ae-site';
const SHOTS = 'docs/briefs/site-v3-client/screens';
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));

export const SETS = {
  'Insurance Brokers': { page: '/insurance-brokers',
    shots: `${SHOTS}/insurance-brokers/social`,
    audience: 'UAE insurance brokerages of every size. Owners and managers '
      + 'decide.' },
  // its set is made once its app is built (4yy)
  Marketing: { page: '/marketing', shots: `${SHOTS}/marketing`,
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
  const doc = read(`${SITE}/docs/website-copy.json`);
  const page = (doc.body ?? doc).pages
    .find((p) => p.path === SETS[product].page);
  if (!page) throw new Error(`the signed copy has no page of ${product}`);
  return page.english.split(/\n\s*-{3,}/)[0].split(/\n+/)
    .filter((l) => l.trim() && !l.startsWith('#') && !/^Book /.test(l))
    .map((say) => ({ say, source: `${SITE}/docs/website-copy.json, ${
      SETS[product].page}` }));
}
