// node ban-scan.mjs : a local pass over docs/standards/ui-bans.md (4sd)
// until tools/check-ui-bans.mjs lands. Prints each breach, exits 1.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const files = ['css', 'js', '.'].flatMap((d) => fs.readdirSync(
  path.join(here, d)).filter((f) => /\.(css|js|html)$/.test(f)).map(
  (f) => path.join(d, f)));
const RULES = [
  ['two-stop linear gradient', /linear-gradient\(/],
  ['drop shadow', new RegExp('box-shadow:\\s*(?!inset|none)[^;]*\\d+px'
    + '|drop-shadow\\(|shadow-(md|lg|xl)')],
  ['physical side property', new RegExp('(margin|padding|border)-(left|right)'
    + '\\b|text-align:\\s*(left|right)|[;{\\s](left|right):\\s*[-\\d]')],
  ['robotic easing', /ease-in-out|transition[^;]*\blinear\b[^;]*\d{3,}ms/],
  ['heavy stroke', /stroke-width:\s*(1\.[3-9]|[2-9])/],
  ['generic font', /\b(Arial|Roboto|Helvetica)\b|[^-]sans-serif/],
  ['pure white', /#fff\b|#ffffff\b|\bwhite\b(?!-)/i],
  ['saturated neon', /cyan|purple|magenta/i],
  ['inline svg over 28px', /<svg[^>]*(width|height)="(2[9]|[3-9]\d|\d{3})/],
  ['svg illustration', /<(circle|ellipse|rect|path)[^>]*fill="#/],
  ['idle animation', /animation:[^;]*infinite/],
];
let bad = 0;
for (const f of files) {
  const t = fs.readFileSync(path.join(here, f), 'utf8');
  t.split('\n').forEach((l, i) => {
    if (l.includes('ui-bans-ok')) return;
    for (const [n, re] of RULES) if (re.test(l)) {
      bad++; console.log(`${f}:${i + 1} ${n}: ${l.trim().slice(0, 70)}`);
    }
  });
}
const css = files.filter((f) => f.endsWith('.css')).map((f) =>
  fs.readFileSync(path.join(here, f), 'utf8')).join('');
if (!/tabular-nums/.test(css)) { bad++; console.log('no tabular-nums'); }
console.log(bad ? `${bad} breach(es)` : 'zero breaches');
process.exit(bad ? 1 : 0);
