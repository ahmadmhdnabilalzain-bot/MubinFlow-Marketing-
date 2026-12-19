// What code reads from a preview page without a browser (LEDGER 4qe):
// its CSS, the colours and font families the CSS sets, the words a
// visitor reads, the files it shows and the language it is set in. A
// small reader for the one page shape the maker is told to write; the
// browser checks (fonts that load) are tools/lib/preview-browser.mjs.

const NAMED = { white: 'FFFFFF', black: '000000', red: 'FF0000',
  green: '008000', blue: '0000FF', yellow: 'FFFF00', orange: 'FFA500',
  purple: '800080', pink: 'FFC0CB', brown: 'A52A2A', gray: '808080',
  grey: '808080', silver: 'C0C0C0', gold: 'FFD700', navy: '000080',
  teal: '008080', cyan: '00FFFF', aqua: '00FFFF', magenta: 'FF00FF',
  fuchsia: 'FF00FF', maroon: '800000', lime: '00FF00', olive: '808000' };
const KEEP = new Set(['transparent', 'currentcolor', 'inherit', 'initial',
  'unset', 'none', 'auto']);
const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive',
  'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'inherit',
  'initial', 'unset', 'math', 'emoji']);

const HEX = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n)))
  .toString(16).padStart(2, '0');

/** All CSS of a page: its `<style>` blocks and its `.css` files. */
export function cssOf(files) {
  const own = Object.entries(files).filter(([n]) => n.endsWith('.css'))
    .map(([, t]) => t);
  const inline = Object.entries(files).filter(([n]) => n.endsWith('.html'))
    .flatMap(([, h]) => [...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
      .map((m) => m[1]));
  const attrs = Object.entries(files).filter(([n]) => n.endsWith('.html'))
    .flatMap(([, h]) => [...h.matchAll(/\bstyle\s*=\s*"([^"]*)"/gi)]
      .map((m) => `x{${m[1]}}`));
  return [...own, ...inline, ...attrs].join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}

/** The declarations of a stylesheet as [property, value] pairs. */
export function declarations(css) {
  return [...css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+)(?=[;}])/gi)]
    .map((m) => [m[1].toLowerCase(), m[2].trim()]);
}

const fromRgb = (a) => a.slice(0, 3).map((x) => /%$/.test(x)
  ? (parseFloat(x) * 2.55) : parseFloat(x));

function hslToHex(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)].map((x) => hex2(x * 255)).join('');
}

/** The colours written in one value, as upper-case six-digit hex. */
export function coloursIn(value) {
  const v = value.replace(/url\([^)]*\)/gi, ' ');
  const out = [];
  for (const m of v.matchAll(HEX)) {
    const h = m[1].length <= 4 ? [...m[1]].map((c) => c + c).join('')
      : m[1];
    out.push(h.slice(0, 6).toUpperCase());
  }
  for (const m of v.matchAll(/rgba?\(([^)]*)\)/gi)) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean);
    out.push(fromRgb(p).map(hex2).join('').toUpperCase());
  }
  for (const m of v.matchAll(/hsla?\(([^)]*)\)/gi)) {
    const [h, s, l] = m[1].split(/[\s,/]+/).filter(Boolean)
      .map((x) => parseFloat(x));
    out.push(hslToHex(h, s / 100, l / 100).toUpperCase());
  }
  for (const w of v.toLowerCase().split(/[^a-z-]+/)) {
    if (NAMED[w]) out.push(NAMED[w]);
  }
  return out;
}

const COLOUR_PROP = new RegExp('colou?r|background|border|outline|fill|'
  + 'stroke|shadow|gradient');

/** Every colour the CSS sets, with the property that sets it. */
export function coloursOf(css) {
  return declarations(css).filter(([p, v]) => (COLOUR_PROP.test(p)
    || p.startsWith('--')) && !KEEP.has(v.toLowerCase()))
    .flatMap(([p, v]) => coloursIn(v).map((hex) => ({ prop: p, hex })));
}

/** The font families the CSS sets (`font-family`), in order of use,
 * each with whether it is a generic keyword. */
export function familiesOf(css) {
  const out = [];
  for (const [p, v] of declarations(css)) {
    if (p !== 'font-family' && !p.startsWith('--font')) continue;
    for (const raw of v.split(',')) {
      const name = raw.replace(/["']/g, '').trim();
      if (name && !/^var\(/i.test(name)) out.push({ name,
        generic: GENERIC.has(name.toLowerCase()) });
    }
  }
  return out;
}

/** Whether the CSS uses the `font` shorthand, which hides a family. */
export const usesFontShorthand = (css) => declarations(css)
  .some(([p]) => p === 'font');

const BLOCK = new RegExp('</?(p|div|section|header|footer|nav|main|'
  + 'article|li|ul|ol|h[1-6]|figure|figcaption|tr|td|th|table|button|a|'
  + 'br|label|form|aside)\\b[^>]*>', 'gi');

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
  '&#39;': '\'', '&nbsp;': ' ', '&middot;': '\u00b7', '&copy;': '\u00a9' };

/** The words a visitor reads, one line a block: no script, style,
 * comment, attribute or tag. */
export function visibleLines(html) {
  const t = html.replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(BLOCK, '\n')
    .replace(/<[^>]+>/g, ' ');
  return t.replace(/&#?\w+;/g, (e) => ENT[e] ?? ' ').split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

/** The words of the page's `<header>`, link by link. */
export function headerLinks(html) {
  const h = /<header[\s\S]*?<\/header>/i.exec(html)?.[0] ?? '';
  return [...h.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]
    .map((m) => visibleLines(m[1]).join(' ')).filter(Boolean);
}

/** Every file the page loads by `src` or `href` that is its own (no
 * scheme, no fragment). */
export function localRefs(html) {
  return [...html.matchAll(/\b(?:src|href)\s*=\s*"([^"#]+)"/gi)]
    .map((m) => m[1]).filter((r) => !/^[a-z][a-z0-9+.-]*:|^\/\//i.test(r));
}

/** `lang` and `dir` of the page's `<html>` tag. */
export function pageLang(html) {
  const tag = /<html\b[^>]*>/i.exec(html)?.[0] ?? '';
  return { lang: /\blang\s*=\s*"([^"]*)"/i.exec(tag)?.[1] ?? '',
    dir: /\bdir\s*=\s*"([^"]*)"/i.exec(tag)?.[1] ?? '' };
}

/** The word "AI" as a reader sees it (LEDGER 4kl), in any case. */
export const AI_WORD = /(^|[^\p{L}\p{N}])A\.?I\.?(?![\p{L}\p{N}])/iu;

/** The share of letters that are Arabic script in a text. */
export function arabicShare(text) {
  const letters = String(text).match(/\p{L}/gu) ?? [];
  const ar = String(text).match(/[\u0600-\u06ff]/g) ?? [];
  return letters.length === 0 ? 0 : ar.length / letters.length;
}
