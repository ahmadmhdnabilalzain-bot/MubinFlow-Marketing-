// The fixed facts of the idea stage (LEDGER 4lk, 4ll, 4le): true product
// names and status per site-v2/src/content/source.js, the suite shown (not
// one product), UAE only, no compliance claim, no "AI" in page copy. These
// are the only things checked on a concept's content before it is chosen;
// build rules (a real screen, the swap test, stock looks) are not.
import { PRODUCTS } from '../../site-v2/src/content/products.js';
import { SOURCE } from '../../site-v2/src/content/source.js';
import { norm } from './concept-breadth.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const key = (v) => norm(String(v).replace(/mubinflow/gi, '')
  .replace(/&/g, ' and ')).replace(/^and | and$/g, '').replace(/ /g, '');

/** The products of the suite as the site has them: name and status. */
export const SUITE = PRODUCTS.map((p) => ({ id: p.id, live: p.live,
  name: SOURCE.en.sectors[p.id].name }));
const find = (name) => SUITE.find((p) => key(p.name) === key(name)
  || key(name) === key(p.name.replace(/&/g, 'and')));

/** The same against the suite as the order's signed client brief records
 * it (LEDGER 4lk, am-11): the live and the not-yet-live products by name
 * and a count of the coming ones, never their names. */
function recordedSuiteProblems(c, rec) {
  const at = `concept ${c.id}`;
  const out = [];
  for (const side of ['live', 'next']) {
    const want = new Set(list(rec[side]).map(key));
    const got = new Set(list(c.suite?.[side]).map(key));
    for (const n of list(c.suite?.[side])) {
      if (!want.has(key(n))) out.push(`${at}: "${n}" is not ${side} in `
        + 'the signed brief');
    }
    for (const n of list(rec[side])) {
      if (!got.has(key(n))) out.push(`${at}: ${n} is ${side} in the signed `
        + 'brief and the concept leaves it out');
    }
  }
  if (list(c.suite?.coming).length > 0) {
    out.push(`${at}: the signed brief names no coming product`);
  }
  if (rec.comingCount !== undefined
    && c.suite?.comingCount !== rec.comingCount) {
    out.push(`${at}: the signed brief says ${rec.comingCount} are coming`);
  }
  return out;
}

/** Why a concept does not show the suite truly: the live products named
 * as live, the coming ones as coming, none missing, none invented. With
 * `record` (the order's suite record) the signed brief decides. */
export function suiteProblems(c, record) {
  if (record) return recordedSuiteProblems(c, record);
  const at = `concept ${c.id}`;
  const out = [];
  const seen = { live: new Set(), coming: new Set() };
  for (const side of ['live', 'coming']) {
    for (const name of list(c.suite?.[side])) {
      const p = find(name);
      if (!p) out.push(`${at}: "${name}" is not a MubinFlow product`);
      else if (p.live !== (side === 'live')) {
        out.push(`${at}: ${p.name} is ${p.live ? 'live' : 'coming'}, `
          + `listed as ${side}`);
      } else seen[side].add(p.id);
    }
  }
  for (const side of ['live', 'coming']) {
    const all = SUITE.filter((p) => p.live === (side === 'live'));
    if (seen[side].size < all.length) {
      out.push(`${at}: it shows ${seen[side].size} of ${all.length} `
        + `${side} products; the suite is shown whole, not one product`);
    }
  }
  return out;
}

const OUTSIDE = ['saudi', 'ksa', 'riyadh', 'jeddah', 'qatar', 'doha',
  'kuwait', 'bahrain', 'manama', 'oman', 'muscat', 'egypt', 'cairo',
  'jordan', 'amman', 'lebanon', 'beirut', 'india', 'pakistan', 'uk',
  'london', 'usa', 'america', 'europe', 'gcc', 'mena', 'levant'];
const CLAIMS = new RegExp('\\b(certified|certification|compliant|'
  + 'compliance|accredited|approved by|regulator|regulated|guaranteed|'
  + 'iso \\d+|gdpr|best in|number one)\\b', 'i');
const AI = /\bAI\b|artificial intelligence|machine learning/;
const COPY = ['headline', 'message', 'leadBelief', 'heroTreatment'];

/** Why a concept's page copy breaks a fixed rule: another country, a
 * claim of compliance or certification, or the word "AI". */
export function factProblems(c) {
  const out = [];
  for (const k of COPY) {
    const t = String(c[k] ?? '');
    const w = new Set(norm(t).split(' '));
    const hit = OUTSIDE.find((o) => w.has(o));
    if (hit) out.push(`concept ${c.id}: ${k} names "${hit}"; UAE only`);
    const claim = t.match(CLAIMS);
    if (claim) out.push(`concept ${c.id}: ${k} makes a claim `
      + `("${claim[0]}")`);
    if (AI.test(t)) out.push(`concept ${c.id}: ${k} has "AI" in page copy`);
  }
  return out;
}

/** Why a concept changes the client's brand (LEDGER 4lu): it carries
 * the recorded logo and keeps every brand colour in its palette. */
export { conceptBrandProblems as brandProblems } from './brand-source.mjs';
