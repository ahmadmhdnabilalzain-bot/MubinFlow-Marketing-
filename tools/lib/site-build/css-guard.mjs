// The only free text a seat gives the site is CSS. It may style; it may
// not add words (content:), hide words, fetch anything or pin a side
// that would not mirror in Arabic.
import fs from 'node:fs';
import { scanText } from '../../check-ui-bans.mjs';

export const CSS_LIMIT = 4000;

const BASE = fs.readFileSync(new URL('./base.css', import.meta.url), 'utf8');
const scan = (css) => scanText('index.html', `<style>\n${css}\n</style>`)
  .map((f) => `css: ${f.rule}: ${f.why}`);
const OWN = new Set(scan(BASE));

/** The owner's UI bans (LEDGER 4sd) read on the site's CSS with the
 * seat's after it, so a banned look is refused to the unit that asked
 * for it, and what the base already sets (heading wrap) is not missed. */
const bans = (css) => scan(`${BASE}\n${css}`).filter((f) => !OWN.has(f));

const BANNED = [
  [/url\s*\(|@import|@font-face|expression\s*\(|<\//i, 'it may not load '
    + 'or embed anything'],
  [/(^|[\s;{])content\s*:/i, 'content: would add words'],
  [new RegExp(['display\\s*:\\s*none', 'visibility\\s*:\\s*hidden',
    'opacity\\s*:\\s*0(\\.0+)?\\s*(;|}|!|$)', 'color\\s*:\\s*transparent',
    'font-size\\s*:\\s*0'].join('|'), 'i'),
    'it may not hide words'],
  [new RegExp(['(^|[\\s;{])((margin|padding|border)-)?(left|right)\\s*:',
    '(^|[\\s;{])float\\s*:', 'text-align\\s*:\\s*(left|right)'].join('|'), 'i'),
    'use logical properties (inline-start, start) so Arabic mirrors'],
  [/position\s*:\s*fixed/i, 'a fixed box would cover controls'],
  [/font-family\s*:|(^|[\s;{])font\s*:/i, 'the two site fonts are set'],
  [/letter-spacing\s*:/i, 'letter spacing would break Arabic'],
];

const balanced = (css) => {
  let depth = 0;
  for (const c of css) {
    if (c === '{') depth += 1;
    if (c === '}' && (depth -= 1) < 0) return false;
  }
  return depth === 0;
};

export function cssFaults(css) {
  if (css === undefined || css === '') return [];
  if (typeof css !== 'string') return ['css: not a string'];
  const out = BANNED.filter(([re]) => re.test(css))
    .map(([, why]) => `css: ${why}`);
  if (css.length > CSS_LIMIT) out.push(`css: over ${CSS_LIMIT} characters`);
  if (!balanced(css)) out.push('css: braces do not balance');
  return [...out, ...bans(css)];
}
