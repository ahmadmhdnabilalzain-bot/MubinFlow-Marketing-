// The stylesheet a seat writes for the app: what code can refuse in it
// before any judge, and its lines broken to the repository's length.
import { scanText } from '../../check-ui-bans.mjs';

const OUTSIDE = new RegExp(['url\\(\\s*["\']?\\s*(https?:)?//', '@import']
  .join('|'), 'i');
const LAYOUT = new RegExp('(?<![\\w-])(width|height|top|left|right|bottom|'
  + 'margin|padding)\\s*:', 'g');
const bare = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/g, '""');

export function cssFaults(css) {
  const out = [];
  const code = bare(css);
  const open = code.split('{').length;
  if (open < 2 || open !== code.split('}').length) {
    out.push('not a whole stylesheet (braces do not balance)');
  }
  if (OUTSIDE.test(css)) out.push('it loads something from outside');
  if (/@keyframes|animation\s*:/.test(code)
    && !/prefers-reduced-motion/.test(code)) {
    out.push('it moves and no prefers-reduced-motion rule stops it');
  }
  // movement of anything but transform, opacity and filter drops frames
  for (const [, body] of code.matchAll(
    /@keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)) {
    const bad = [...body.matchAll(LAYOUT)];
    if (bad.length) out.push(`an animation moves ${bad[0][1]}: use `
      + 'transform or opacity');
  }
  for (const f of scanText('apps/web/src/styles/app-look.css', css)) {
    out.push(`ban ${f.rule} at line ${f.line}: ${f.why}`);
  }
  return [...new Set(out)].slice(0, 20);
}

/** Where a line may break before `max`: after a space, comma or the end
 * of a rule outside quotes; else inside the quoted string it is in. */
function breakAt(line, max, open) {
  let quote = open; let at = -1; let atQuote = '';
  for (let i = 0; i < max - 1; i += 1) {
    const c = line[i];
    if (c === '\\') i += 1;
    else if (quote) { if (c === quote) quote = ''; }
    else if (c === '"' || c === "'") quote = c;
    else if (' ,;{}'.includes(c) && i > 8) { at = i + 1; atQuote = ''; }
  }
  return { at, atQuote, quote };
}

function wrapLine(line, max) {
  const out = [];
  let rest = line; let open = '';
  while (rest.length > max) {
    const { at, atQuote, quote } = breakAt(rest, max, open);
    if (at > 0) {
      out.push(rest.slice(0, at).trimEnd());
      rest = `  ${rest.slice(at).trimStart()}`;
      open = atQuote;
    } else if (quote) {
      let cut = max - 2;
      while (rest[cut - 1] === '\\') cut -= 1;
      out.push(`${rest.slice(0, cut)}\\`);
      rest = rest.slice(cut);
      open = quote;
    } else break;
  }
  return [...out, rest].join('\n');
}

/** Comments are dropped: a quote in one would hide where strings are. */
export const wrapCss = (css, max = 80) => `${css
  .replace(/\/\*[\s\S]*?\*\//g, '').trim().split('\n')
  .map((l) => wrapLine(l, max)).join('\n')}\n`;
