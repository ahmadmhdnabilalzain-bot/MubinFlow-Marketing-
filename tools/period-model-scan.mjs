// LEDGER 4nr: we sell per job and as packages. No pack may offer or
// assume a monthly plan, retainer, subscription or month-to-month
// contract of ours. This is the scan; the test is
// tools/period-model-packs.test.mjs.
import fs from 'node:fs';
import path from 'node:path';

export const EXT = /\.(md|json|mjs)$/;
export const RULES = [
  ['retainer', /\bretainers?\b/i],
  ['monthly-offer', new RegExp('\\bmonthly (fees?|plans?|packages?|'
    + 'prices?|programmes?|subscriptions?|contracts?|bundles?|'
    + 'membership|engagement)\\b', 'i')],
  ['month-to-month', /\bmonth[- ]to[- ]month\b/i],
  ['fee-a-month', new RegExp('\\b(fee|fees|package|packages|price|'
    + 'plan|agency|our|add-on|charge|charges|bill|bills|billed)\\b'
    + '[^.\\n]{0,30}\\bAED ?[0-9][0-9,.]*k? ?'
    + '(a|per|/|each) ?month\\b', 'i')],
  ['a-month-fee', new RegExp('\\bAED ?[0-9][0-9,.]*k? ?(a|per|/) ?'
    + 'month\\b[^.\\n]{0,20}\\b(fee|package|plan|price)\\b', 'i')],
  ['fee-per-month', /\b(fee|fees) (a|per|each) month\b/i],
  ['month-term', /\b[0-9]+-month (plan|package|contract|term|minimum)/i],
  ['month-slot', new RegExp('\\bslot[-_ ]?ids?\\b[^\\n]{0,40}'
    + '\\b(month|20[0-9]{2}-[01][0-9])', 'i')],
];

export function walk(root, dir = 'skills', out = []) {
  for (const e of fs.readdirSync(path.join(root, dir),
    { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') walk(root, rel, out);
    } else if (EXT.test(e.name) && e.name !== 'package-lock.json') {
      out.push(rel);
    }
  }
  return out;
}

/** A file name is an address, not words offered to a client. */
const bare = (line) => line.replace(/[\w./-]+\.(md|json)\b/g, 'file');

/** The lines of one text that break a rule: [rule, n, line, match]. */
export function hits(text) {
  return text.split('\n').flatMap((line, i) => RULES
    .filter(([, re]) => re.test(bare(line)))
    .map(([rule, re]) => [rule, i + 1, line,
      bare(line).match(re)[0].toLowerCase()]));
}
