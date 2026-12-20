// LEDGER 4qt: we never host a client's site. No client-facing text or
// pack may offer, price or assume hosting by us. This is the scan; the
// test is tools/no-hosting.test.mjs. Staging and previews are ours;
// the client's live host never is.
import fs from 'node:fs';
import path from 'node:path';

export const DIRS = ['skills', 'apps/web/src', 'packages'];
export const EXT = /\.(md|json|ts|tsx|mjs|txt)$/;
const SKIP = new Set(['node_modules', 'tests', 'test', 'dist', '.next',
  'arabic-records', 'jobs', 'lab']);
export const RULES = [
  ['we-host', /\bwe(?:'ll| will| can| also| do)? host\b/i],
  ['our-hosting', /\bour (?:own )?(?:web )?hosting\b/i],
  ['hosted-by-us', /\bhosted (?:by|on|with) (?:us|our|mubinflow)\b/i],
  ['host-for-you', /\bhost(?:ing)? (?:it |your (?:site|website) )?for you\b/i],
  ['hosting-included', /\b(?:free|included|includes?) (?:web )?hosting\b/i],
  ['hosting-price', /\bhosting[^.\n]{0,30}\bAED ?[0-9]/i],
  ['arabic', /نستضيف|استضافتنا|نقوم باستضافة|نوفر (?:لك )?استضافة/],
];
/** A line that says we do not host is not an offer. */
const DENIAL = /\b(?:never|not|no longer|do not|don't|cannot|without)\b/i;
/** The same in Arabic: a negation just before the verb ("لا نستضيف",
 * "ولا نستضيف", "لن نقوم باستضافة"), within two words of it. */
const AR_VERB = '(?:نستضيف|استضافتنا|نقوم باستضافة|نوفر (?:لك )?استضافة)';
const AR_DENIAL = new RegExp('(?:^|[\\s"،,.])(?:ولا|لا|لن|لسنا|ليس|بدون|'
  + `دون)\\s+(?:[^\\s"،,.]+\\s+){0,2}${AR_VERB}`);
/** Open items kept in view until their owner clears them: path to the
 * reason. A listed file is still reported, under `pending`. */
export const PENDING = {
  'packages/engine/src/marketing/proposal-price.ts':
    'fixed price line "hosting": pricing is parked (LEDGER 4qq)',
};

function walk(root, dir, out) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return out;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(root, rel, out); }
    else if (EXT.test(e.name) && e.name !== 'package-lock.json') {
      out.push(rel);
    }
  }
  return out;
}

/** The offers of hosting by us found under `root`. */
export function scanNoHosting(root, dirs = DIRS) {
  const found = [], pending = [];
  for (const rel of dirs.flatMap((d) => walk(root, d, []))) {
    const lines = fs.readFileSync(path.join(root, rel), 'utf8')
      .split('\n');
    lines.forEach((text, i) => {
      for (const [rule, re] of RULES) {
        const denied = rule === 'arabic' ? AR_DENIAL.test(text)
          : DENIAL.test(text);
        if (re.test(text) && !denied) {
          found.push({ file: rel, line: i + 1, rule, text: text.trim() });
        }
      }
    });
    if (PENDING[rel.split(path.sep).join('/')]
      && /"hosting"\s*:\s*\d/.test(lines.join('\n'))) {
      pending.push({ file: rel, why: PENDING[rel.split(path.sep)
        .join('/')] });
    }
  }
  return { found, pending };
}
