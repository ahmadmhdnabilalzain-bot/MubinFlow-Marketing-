// The only free text a seat gives the site is CSS. It may style; it may
// not add words (content:), hide words, fetch anything or pin a side
// that would not mirror in Arabic.
import fs from 'node:fs';
import { scanText } from '../../check-ui-bans.mjs';
import { MESH_CSS } from '../code-look.mjs';
import { arabicCss } from './arabic-css.mjs';
import { oneScale } from './corners.mjs';
import { hiddenWords } from './css-hide.mjs';

// every style of our own that a seat's CSS can stand beside on a page
const cssIn = (dir) => fs.readdirSync(new URL(dir, import.meta.url))
  .filter((f) => f.endsWith('.css')).sort()
  .map((f) => fs.readFileSync(new URL(dir + f, import.meta.url), 'utf8'));
const BASE = [...cssIn('./'), ...cssIn('./pages/')].join('\n');
const scan = (css) => scanText('index.html', `<style>\n${css}\n</style>`)
  .map((f) => `css: ${f.rule}: ${f.why}`);
const OWN = new Set(scan(BASE));

/** The owner's UI bans (LEDGER 4sd) read on the site's CSS with the
 * seat's after it, so a banned look is refused to the unit that asked
 * for it, and what the base already sets (heading wrap) is not missed. */
const bans = (css) => scan(`${BASE}\n${oneScale(css)}`)
  .filter((f) => !OWN.has(f));

const BANNED = [
  [/url\s*\(|@import|@font-face|image-set\s*\(|expression\s*\(|<\//i,
    'it may not load or embed anything'],
  // an escape spells any banned word in letters the rules below cannot see
  [/\\/, 'write it without backslash escapes'],
  [/(^|[\s;{])content\s*:/i, 'content: would add words'],
  [new RegExp(['(^|[\\s;{])((margin|padding|border)-)?(left|right)\\s*:',
    '(^|[\\s;{])float\\s*:', 'text-align\\s*:\\s*(left|right)'].join('|'), 'i'),
    'use logical properties (inline-start, start) so Arabic mirrors'],
  [MESH_CSS, 'a mesh of colour blobs is a picture drawn by code: use a '
    + 'picture of the order, or one plain ground'],
  [/(conic|repeating-(linear|radial|conic))-gradient\s*\(/i,
    'a swept or repeating gradient is a pattern drawn by code'],
  [/position\s*:\s*fixed/i, 'a fixed box would cover controls'],
  [/font-family\s*:|(^|[\s;{])font\s*:/i, 'the two site fonts are set'],
];

const balanced = (css) => {
  let depth = 0;
  for (const c of css) {
    if (c === '{') depth += 1;
    if (c === '}' && (depth -= 1) < 0) return false;
  }
  return depth === 0;
};

const breaches = (css) => [...BANNED.filter(([re]) => re.test(css))
  .map(([, why]) => `css: ${why}`), ...hiddenWords(css)];

/** What is wrong with a seat's CSS, as written and as an Arabic page
 * takes it: a change made after the check could undo the check. */
export function cssFaults(css) {
  if (css === undefined || css === '') return [];
  if (typeof css !== 'string') return ['css: not a string'];
  const out = [...new Set([...breaches(css), ...breaches(arabicCss(css))])];
  if (!balanced(css)) out.push('css: braces do not balance');
  return [...out, ...bans(css)];
}
