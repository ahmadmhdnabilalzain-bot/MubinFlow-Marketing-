// Layout and type gates for the banned patterns (LEDGER 4sd, 4se, 4sh).
// Each gate has its planted fault; tools/rules-gates-ui.test.mjs proves
// it fails on the fault and passes the clean sample.
import {
  blocksWhere, decl, gate, matches, prop, pxOf, STYLE,
  R,
} from './rules-gate-kit.mjs';

const css = (b) => `<style>\n${b}\n</style>`;
const SPACING = 'margin margin-top margin-bottom margin-left margin-right '
  + 'margin-block margin-inline padding padding-top padding-bottom '
  + 'padding-left padding-right padding-block padding-inline gap '
  + 'row-gap column-gap';

function spacingScale({ text }) {
  const out = [];
  for (const d of decl(text, SPACING)) {
    for (const m of d.value.matchAll(/(?<![\d.#-])(\d+)px/g)) {
      if (+m[1] > 2 && +m[1] % 4) {
        out.push({ line: d.line, why: `${m[1]}px is off the 4/8 scale` });
      }
    }
  }
  return out;
}

const centredBody = ({ text }) => [
  ...matches(text, R('g',
    String.raw`<p\b[^>]*(?:text-center|text-align:\s*center)[^>]*>\s`,
    String.raw`*([^<]{200,})<`),
    'long paragraph centred'),
  ...blocksWhere(text, (b) => /(^|[\s,>])p\s*$/i.test(b.selector)
    && /text-align\s*:\s*center/i.test(b.body), 'p is centred')];

const measure = ({ text }) => matches(text,
  /max-width\s*:\s*(\d+)ch/gi, (m) => `measure ${m[1]}ch is over 75`,
  (m) => +m[1] > 75);

const stickyHeader = ({ text }) => blocksWhere(text, (b) => {
  const pos = prop(b.body, 'position') ?? '';
  const h = pxOf(prop(b.body, 'height') ?? '');
  return /sticky|fixed/.test(pos) && /header|nav|topbar|masthead/i
    .test(b.selector) && h !== null && h > 96;
}, 'sticky header over 12 per cent of the screen');

function headingWrap({ text }) {
  const heads = /(^|[\s,}])h[12]\b[^{}]*\{/.test(text);
  if (!heads || /text-wrap\s*:\s*(balance|pretty)/.test(text)) return [];
  return [{ line: 1, why: 'headings without text-wrap: balance' }];
}

const stickyBars = ({ text }) => {
  const bars = blocksWhere(text, (b) => /fixed|sticky/
    .test(prop(b.body, 'position') ?? '') && /(top|bottom)\s*:\s*0/
    .test(b.body) && !/modal|dialog|overlay|backdrop|toast|drawer|menu/i
    .test(b.selector), 'sticky bar');
  return bars.length > 2 ? [{ line: bars[2].line,
    why: `${bars.length} sticky or floating bars` }] : [];
};

const fixedWidth = ({ text }) => blocksWhere(text, (b) => {
  const w = pxOf(prop(b.body, 'width') ?? '');
  return w !== null && w >= 1000 && !/max-width/.test(b.body)
    && !/^@/.test(b.selector);
}, 'container with a fixed width of 1000 px or more');

const footerLinks = ({ text }) => {
  const f = /<footer[\s\S]*?<\/footer>/i.exec(text);
  const n = f ? (f[0].match(/<a\b/gi) ?? []).length : 0;
  return n > 30 ? [{ line: 1, why: `${n} links in the footer` }] : [];
};

function safeArea({ text }) {
  const fixed = blocksWhere(text, (b) => /fixed|sticky/
    .test(prop(b.body, 'position') ?? '') && /(top|bottom)\s*:\s*0/
    .test(b.body), 'fixed bar');
  return fixed.length && !/env\(\s*safe-area-inset/.test(text)
    ? [{ line: fixed[0].line, why: 'fixed bar ignores safe-area insets' }]
    : [];
}

const SKIP_FAMILY = R('i',
  String.raw`^(?:serif|sans-serif|monospace|system-ui|inherit|ui-`,
  String.raw`\S+|-apple-system|blinkmacsystemfont|segoe ui|emoji|`,
  String.raw`math|cursive|fantasy)$`);
function fontFamilies({ text }) {
  const names = new Set();
  for (const d of decl(text, 'font-family')) {
    const first = d.value.split(',')[0].replace(/["'`;]/g, '').trim();
    if (first && !SKIP_FAMILY.test(first) && !/^var\(/.test(first)
      && !/mono|icon/i.test(first)) names.add(first.toLowerCase());
  }
  return names.size > 2 ? [{ line: 1,
    why: `${names.size} font families: ${[...names].join(', ')}` }] : [];
}

const whiteOnBlack = ({ text }) => blocksWhere(text, (b) =>
  /^(#fff(fff)?|white)$/i.test(prop(b.body, 'color') ?? '')
  && /^(#000(000)?|black)$/i.test(prop(b.body, 'background-color')
    ?? prop(b.body, 'background') ?? ''), 'pure white text on pure black');

const bodyLeading = ({ text }) => blocksWhere(text, (b) => {
  const lh = parseFloat(prop(b.body, 'line-height') ?? '9');
  return /^(body|p|article|main|\.prose|\.body|\.lead|\.copy)(\s|,|$)/i
    .test(b.selector) && lh > 0 && lh < 1.3;
}, 'body line-height under 1.3');

const displayTracking = ({ text }) => blocksWhere(text, (b) => {
  const size = pxOf(prop(b.body, 'font-size') ?? '');
  const ls = prop(b.body, 'letter-spacing') ?? '';
  return size !== null && size >= 40 && /^[+]?0?\.\d+(em|px)$/.test(ls)
    && !/uppercase/.test(b.body);
}, 'loose tracking on a display headline');

const capsParagraph = ({ text }) => [
  ...blocksWhere(text, (b) => /(^|[\s,>])p\s*$/i.test(b.selector)
    && /text-transform\s*:\s*uppercase/.test(b.body), 'p set in capitals'),
  ...matches(text, /<p\b[^>]*\buppercase\b[^>]*>\s*([^<]{80,})</g,
    'long paragraph in capitals')];

const capsTracking = ({ text }) => [
  ...blocksWhere(text, (b) => /uppercase/.test(b.body)
    && !R('',
      String.raw`letter-spacing\s*:\s*0?\.(0[5-9]|[1-9])\d*em|letter-`,
      String.raw`spacing\s*:\s*[\d.]*[1-9]\d*px`)
      .test(b.body), 'capitals without positive tracking'),
  ...matches(text, /class="([^"]*)"/g, 'uppercase without tracking',
    (m) => /\buppercase\b/.test(m[1]) && !/tracking-/.test(m[1]))];

const synthesis = ({ text }) => /@font-face/.test(text)
  && !/font-synthesis\s*:\s*none/.test(text)
  ? [{ line: 1, why: '@font-face without font-synthesis: none' }] : [];

const NUMS = R('i',
  String.raw`price|amount|counter|timer|stat|metric|kpi|figure|cl`,
  String.raw`ock|countdown|\bnum\b|\bdate\b`);
const tabular = ({ text }) => /tabular-nums/.test(text) ? []
  : blocksWhere(text, (b) => NUMS.test(b.selector)
    && /font-size|font-weight/.test(b.body),
  'numbers without tabular-nums');

const underline = ({ text }) => [
  ...blocksWhere(text, (b) => /text-decoration[^:]*:\s*underline/
    .test(b.body) && !/(^|[\s,>+~.#:])a(\b|:|\[)|link|anchor|href|prose/i
    .test(b.selector), 'underline on text that is not a link'),
  ...matches(text, /<(?:span|p|h[1-6]|div)\b[^>]*class="[^"]*\bunderline\b/g,
    'underline on text that is not a link')];

const bodySize = ({ text }) => blocksWhere(text, (b) => {
  const s = pxOf(prop(b.body, 'font-size') ?? '');
  return /^(html|body|p|li|main|\.prose|\.body)(\s|,|$)/i
    .test(b.selector) && s !== null && s <= 12;
}, 'body text at 12 px or smaller');

const justify = ({ text }) => matches(text,
  /text-align\s*:\s*justify|\btext-justify\b/g, 'justified text');

const SHADOW_CLASS = /\bshadow-(md|lg|xl|2xl)\b/g;
const heavyShadow = ({ text }) => [
  ...decl(text, 'box-shadow').filter((d) => R('',
    String.raw`rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0?\.([3-9])`)
    .test(d.value) || /#000(000)?\b/.test(d.value)).map((d) => (
    { line: d.line, why: 'heavy black drop shadow' })),
  ...matches(text, SHADOW_CLASS, 'stock shadow-md/lg/xl class')];

function harshBorder({ text }) {
  const re = R('gi',
    String.raw`border(?:-\w+)?\s*:\s*[12]px\s+solid\s+(#[0-9a-f]{3,`,
    String.raw`6}|gray|grey|black|white)\b`);
  return matches(text, re, 'harsh opaque 1-2 px border', (m) => {
    const h = m[1].replace('#', '');
    if (!/^[0-9a-f]+$/i.test(h)) return true;
    const x = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    const v = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
    return Math.max(...v) - Math.min(...v) <= 16;
  });
}

const glassEdge = ({ text }) => blocksWhere(text, (b) =>
  /backdrop-filter\s*:\s*[^;]*blur/.test(b.body)
  && !/border-top|inset\s+0\s+0?\.?5?\d*px|box-shadow\s*:[^;]*inset/
    .test(b.body), 'backdrop blur without a top-edge light line');

export const RULES_A = [
  gate('spacing-scale', '4sh-11', STYLE,
    'Spacing sits on the 4/8 px scale.', spacingScale,
    css('.a{margin:13px 0}'), css('.a{margin:16px 0}')),
  gate('centred-paragraph', '4sh-5', STYLE,
    'No long paragraph is centred.', centredBody,
    css('p{text-align:center}'), css('p{text-align:start}')),
  gate('line-measure', '4sh-6', STYLE,
    'A text line is at most 75 characters wide.', measure,
    css('.a{max-width:90ch}'), css('.a{max-width:68ch}')),
  gate('sticky-header-height', '4sh-7', STYLE,
    'A sticky header is at most 96 px tall.', stickyHeader,
    css('header{position:sticky;height:140px}'),
    css('header{position:sticky;height:64px}')),
  gate('heading-wrap', '4sh-9', STYLE,
    'Headings use text-wrap: balance.', headingWrap,
    css('h1{font-size:3rem}'), css('h1{text-wrap:balance}')),
  gate('sticky-bars', '4sh-16', STYLE,
    'At most two sticky or floating bars.', stickyBars,
    css('.a{position:fixed;top:0}.b{position:fixed;bottom:0}'
      + '.c{position:fixed;bottom:0}'),
    css('.a{position:fixed;top:0}.b{position:fixed;bottom:0}')),
  gate('fixed-width', '4sh-17', STYLE,
    'No fixed-pixel container of 1000 px or more.', fixedWidth,
    css('.wrap{width:1200px}'), css('.wrap{width:1200px;max-width:100%}')),
  gate('footer-links', '4sh-18', ['.html'],
    'A footer holds at most 30 links.', footerLinks,
    `<footer>${'<a href="/a">a</a>'.repeat(31)}</footer>`,
    `<footer>${'<a href="/a">a</a>'.repeat(8)}</footer>`),
  gate('safe-area', '4sh-20', STYLE,
    'A fixed bar respects the safe-area insets.', safeArea,
    css('.bar{position:fixed;bottom:0}'),
    css('.bar{position:fixed;bottom:0;'
      + 'padding-bottom:env(safe-area-inset-bottom)}')),
  gate('font-families', '4sh-21', STYLE,
    'At most two font families.', fontFamilies,
    css('a{font-family:Inter}b{font-family:Lora}i{font-family:Poppins}'),
    css('a{font-family:Inter}b{font-family:"IBM Plex Sans Arabic"}')),
  gate('white-on-black', '4sh-23', STYLE,
    'No pure white text on pure black.', whiteOnBlack,
    css('.a{color:#fff;background:#000}'),
    css('.a{color:#f4f6f8;background:#08080a}')),
  gate('body-leading', '4sh-25', STYLE,
    'Body line-height is at least 1.3.', bodyLeading,
    css('p{line-height:1.1}'), css('p{line-height:1.6}')),
  gate('display-tracking', '4sh-26', STYLE,
    'No loose tracking on display headlines.', displayTracking,
    css('.hero{font-size:64px;letter-spacing:0.05em}'),
    css('.hero{font-size:64px;letter-spacing:-0.03em}')),
  gate('caps-paragraph', '4sh-27', STYLE,
    'No long paragraph in capitals.', capsParagraph,
    css('p{text-transform:uppercase}'), css('p{text-transform:none}')),
  gate('caps-tracking', '4sh-28', STYLE,
    'Capitals carry positive tracking.', capsTracking,
    css('.k{text-transform:uppercase}'),
    css('.k{text-transform:uppercase;letter-spacing:0.1em}')),
  gate('font-synthesis', '4sh-29', STYLE,
    'No faux bold or italic.', synthesis,
    css('@font-face{font-family:A;src:url(a.woff2)}'),
    css('@font-face{font-family:A;src:url(a.woff2)}\n'
      + 'body{font-synthesis:none}')),
  gate('tabular-nums', '4sd-13', STYLE,
    'Numbers use tabular figures.', tabular,
    css('.price{font-size:20px}'),
    css('.price{font-size:20px;font-variant-numeric:tabular-nums}')),
  gate('text-underline', '4sh-33', STYLE,
    'Only links are underlined.', underline,
    css('.title{text-decoration:underline}'),
    css('a{text-decoration:underline}')),
  gate('body-size', '4sh-37', STYLE,
    'Body text is over 12 px.', bodySize,
    css('p{font-size:12px}'), css('p{font-size:16px}')),
  gate('text-justify', '4sh-38', STYLE,
    'No justified text.', justify,
    css('p{text-align:justify}'), css('p{text-align:start}')),
  gate('heavy-shadow', '4sh-42', STYLE,
    'No heavy black drop shadows.', heavyShadow,
    css('.c{box-shadow:0 10px 30px rgba(0,0,0,0.8)}'),
    css('.c{box-shadow:0 20px 60px rgba(8,8,10,0.08)}')),
  gate('harsh-border', '4sh-45', STYLE,
    'No harsh opaque 1-2 px grey borders.', harshBorder,
    css('.c{border:1px solid #333}'),
    css('.c{border:0.5px solid rgba(255,255,255,0.06)}')),
  gate('glass-edge', '4sh-46', STYLE,
    'Glass has a top-edge light line.', glassEdge,
    css('.g{backdrop-filter:blur(20px)}'),
    css('.g{backdrop-filter:blur(20px);'
      + 'border-top:0.5px solid rgba(255,255,255,.2)}')),
];
