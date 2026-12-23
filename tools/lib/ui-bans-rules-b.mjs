// Colour, artwork, icon and media gates (LEDGER 4sd, 4se, 4sf, 4sh).
import { balanced } from './ui-bans-css.mjs';
import { parseColors } from './ui-bans-color.mjs';
import {
  blocksWhere, contrast, decl, firstColour, gate, matches, prop, pxOf,
  STYLE,
  R,
} from './rules-gate-kit.mjs';

const css = (b) => `<style>\n${b}\n</style>`;
const CLS = 'class="';
const PASTEL = R('',
  String.raw`\bbg-(green|red|yellow|blue|emerald|amber|orange|pur`,
  String.raw`ple|pink|sky|teal|rose)-(50|100|200)\b`);

const pastelBadge = ({ text }) => matches(text, /class="([^"]*)"/g,
  'pastel status badge', (m) => PASTEL.test(m[1])
    && R('',
      String.raw`\btext-(green|red|yellow|blue|emerald|amber|orange|p`,
      String.raw`urple|pink|sky|teal|rose)-(700|800|900)\b`)
      .test(m[1]));

const iconBox = ({ text }) => matches(text, /class="([^"]*)"/g,
  'icon in a tinted rounded square', (m) => /\bbg-\w+-\d{3}\/(5|10|15|20)\b/
    .test(m[1]) && /\brounded(-(md|lg|xl|2xl|full))?\b/.test(m[1])
    && /\bp-[2-4]\b/.test(m[1]));

function focusRing({ text }) {
  const ok = /:focus-visible[^{]*\{[^}]*(outline|box-shadow)/.test(text);
  const out = blocksWhere(text, (b) => /outline\s*:\s*(none|0)\b/
    .test(b.body) && !/box-shadow|border-color|ring/.test(b.body)
    && !ok, 'focus ring removed with nothing in its place');
  const auto = matches(text, /outline\s*:\s*auto\b/g,
    'default browser focus ring left on a custom control');
  const tw = matches(text, /class="([^"]*)"/g, 'outline-none without a ring',
    (m) => /\boutline-none\b/.test(m[1]) && !/focus(-visible)?:ring|ring-/
      .test(m[1]));
  return [...out, ...auto, ...tw];
}

const selection = ({ text, ext }) => ext === '.css' && /\bbody\s*\{/
  .test(text) && !/::selection/.test(text)
  ? [{ line: 1, why: 'no custom ::selection colour' }] : [];

const imgSize = ({ text }) => matches(text, /<img\b[^>]*>/gi,
  'image without width and height', (m) => !(/\bwidth\s*=/.test(m[0])
    && /\bheight\s*=/.test(m[0])) && !/aspect-ratio|\baspect-/.test(m[0]));
const imgAlt = ({ text }) => matches(text, /<img\b[^>]*>/gi,
  'image without alt', (m) => !/\balt\s*=/.test(m[0]));
const objectFill = ({ text }) => matches(text, /object-fit\s*:\s*fill/g,
  'object-fit: fill distorts the picture');
const videoSound = ({ text }) => [
  ...matches(text, /<video\b[^>]*\bautoplay\b[^>]*>/gi,
    'autoplay video with sound', (m) => !/\bmuted\b/.test(m[0])),
  ...matches(text, /<audio\b[^>]*\bautoplay\b/gi, 'autoplaying audio')];
const gifMotion = ({ text }) => matches(text,
  /(?:src|url|href)\s*[=(]\s*["']?[^"')\s]+\.gif\b/gi, 'GIF used for motion');

const LIBS = { fontawesome: /font-?awesome|fa-solid|fa-regular/i,
  material: /material-(icons|symbols)/i, lucide: /lucide/i,
  feather: /feather-icons|feather\.replace/i, heroicons: /heroicons/i,
  bootstrap: /bootstrap-icons|\bbi-[a-z]/i, phosphor: /phosphor/i,
  tabler: /tabler-icons|@tabler/i, ionicons: /ionicons|ion-icon/i };
function iconLibs({ text }) {
  const hit = Object.entries(LIBS).filter(([, r]) => r.test(text))
    .map(([k]) => k);
  return hit.length > 1 ? [{ line: 1,
    why: `icon libraries mixed: ${hit.join(', ')}` }] : [];
}

const iconStroke = ({ text }) => matches(text,
  /stroke-width\s*[=:]\s*["']?(1\.[5-9]|[2-9](?:\.\d+)?)\b/g,
  (m) => `icon stroke ${m[1]} px is heavy; use 1 to 1.25 px`);

const faviconIco = ({ text }) => matches(text,
  /<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*>/gi,
  'favicon is a low-resolution .ico', (m) => /\.ico\b/.test(m[0])
    && !/svg|png/i.test(text.slice(0, text.indexOf('</head>') + 1 || 4000)
      .replace(m[0], '')));

// A page that sets out to be shared or found (a canonical, an og:title or
// a favicon) needs the touch icon and the share picture; an offline or
// error stub that sets none of them is not asked.
const shareMeta = ({ text }) => /<html\b/i.test(text) && /<head\b/i
  .test(text) && /rel=["'](canonical|icon)["']|property=["']og:title/i
  .test(text) && (!/apple-touch-icon/.test(text)
  || !/property=["']og:image/.test(text))
  ? [{ line: 1, why: 'no apple-touch-icon or og:image' }] : [];

function radiusScale({ text }) {
  const set = new Set();
  for (const d of decl(text, 'border-radius')) {
    for (const m of d.value.matchAll(/(\d+(?:\.\d+)?)px/g)) set.add(+m[1]);
  }
  set.delete(0);
  // 99 px and up is a pill (a fully round end), not a corner size
  [...set].filter((v) => v >= 99).forEach((v) => set.delete(v));
  return set.size > 3 ? [{ line: 1,
    why: `${set.size} corner radii: ${[...set].join(', ')}` }] : [];
}

const selectArrow = ({ text }) => /<select\b/i.test(text)
  && !/appearance\s*:|\bappearance-none\b/.test(text)
  ? [{ line: 1, why: '<select> with the raw browser arrow' }] : [];

function twoStopGradient({ text }) {
  const out = [];
  for (const m of text.matchAll(/linear-gradient\(/g)) {
    const g = balanced(text, m.index + m[0].length - 1);
    const inner = g.slice(1, -1);
    let depth = 0;
    let commas = 0;
    for (const ch of inner) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && !depth) commas++;
    }
    const first = /^\s*(to\s|-?[\d.]+deg)/.test(inner);
    const stops = commas + 1 - (first ? 1 : 0);
    if (stops === 2) {
      out.push({ line: text.slice(0, m.index).split('\n').length,
        why: 'flat two-stop linear gradient' });
    }
  }
  return out;
}

const flatLightCard = ({ text }) => [
  ...decl(text, 'background background-color').filter((d) => R('i',
    String.raw`#(f8fafc|f3f4f6|f9fafb|f1f5f9|f5f2eb|f5f0e8|faf7f2)\b`)
    .test(d.value)).map((d) => ({ line: d.line,
    why: 'light-grey or beige template card background' })),
  ...matches(text, /class="([^"]*)"/g, 'gray-50 box with a gray-200 outline',
    (m) => /\bborder-gray-200\b/.test(m[1]) && /\bbg-(white|gray-50)\b/
      .test(m[1]))];

// 4sf self-audit: an empty, hidden div filled with one flat colour is a
// solid decorative shape. (Gradients, blur and content are not.)
const HIDDEN = /aria-hidden\s*=\s*["']true["']|role=["']presentation["']/;
const SOLID = /\bbg-(?!transparent|gradient|none|clip)[a-z]+(-\d{2,3})?\b/;
const solidDecorDiv = ({ text }) => matches(text,
  /<div\b([^>]*)>\s*<\/div>/gi, 'solid decorative div (4sf)', (m) =>
    HIDDEN.test(m[1]) && SOLID.test(m[1])
    && !/blur|backdrop|gradient|mask/.test(m[1]));

const gradientText = ({ text }) => matches(text,
  /(?:-webkit-)?background-clip\s*:\s*text|\bbg-clip-text\b/g,
  'gradient text on a headline word');
const sparkle = ({ text }) => matches(text,
  /\u2728|\bsparkles?(?:-icon|-fill)?\b|\bicon-sparkle|<Sparkles?\b/gi,
  'sparkle icon');
const blobBg = ({ text }) => matches(text,
  /\b(?:aurora|mesh-gradient|gradient-blob|blob-\d|bg-blob)\b|\bblur-3xl\b/gi,
  'blob, mesh or aurora filler background');
const gimmicks = ({ text }) => matches(text,
  /typewriter|typed\.js|particles\.js|tsparticles|react-particles/gi,
  'particle field or typewriter headline');

function lowContrast({ text }) {
  return blocksWhere(text, (b) => {
    const fg = firstColour(prop(b.body, 'color'));
    const bg = firstColour(prop(b.body, 'background-color')
      ?? prop(b.body, 'background'));
    if (!fg || !bg || fg.a < 1 || bg.a < 1) return false;
    const big = pxOf(prop(b.body, 'font-size') ?? '') >= 24;
    return contrast(fg, bg) < (big ? 3 : 4.5);
  }, 'text contrast under WCAG AA');
}

const harshShadowColour = ({ text }) => decl(text, 'box-shadow').filter(
  (d) => parseColors(d.value).some((c) => c.a > 0.3 && c.b > c.r + 80
    && c.b > 180)).map((d) => ({ line: d.line, why: 'coloured glow' }));

export const RULES_B = [
  gate('pastel-badge', '4sd-09', STYLE,
    'No pastel status badges.', pastelBadge,
    `<span ${CLS}bg-green-100 text-green-800 rounded">Paid</span>`,
    `<span ${CLS}text-neutral-300">Paid</span>`),
  gate('icon-box', '4sd-15', STYLE,
    'No icon inside a tinted rounded square.', iconBox,
    `<div ${CLS}bg-blue-500/10 p-3 rounded-xl"><svg></svg></div>`,
    `<div ${CLS}p-3"><svg></svg></div>`),
  gate('focus-ring', '4sh-55', STYLE,
    'A focus ring is restyled, never removed.', focusRing,
    css('button{outline:none}'),
    css('button{outline:none}\nbutton:focus-visible{outline:2px solid #fff}')),
  gate('selection-style', '4sh-196', ['.css'],
    'A stylesheet sets ::selection.', selection,
    { ext: '.css', text: 'body{margin:0}' },
    { ext: '.css', text: 'body{margin:0}\n::selection{background:#c9a24a}' }),
  gate('img-size', '4sh-72', ['.html', '.tsx'],
    'Every image has width and height.', imgSize,
    '<img src="a.webp" alt="a">',
    '<img src="a.webp" alt="a" width="800" height="600">'),
  gate('img-alt', '4sh-173', ['.html', '.tsx'],
    'Every image has an alt.', imgAlt,
    '<img src="a.webp" width="8" height="8">',
    '<img src="a.webp" alt="" width="8" height="8">'),
  gate('object-fit-fill', '4sh-76', STYLE,
    'No object-fit: fill.', objectFill,
    css('img{object-fit:fill}'), css('img{object-fit:cover}')),
  gate('video-sound', '4sh-77', ['.html', '.tsx'],
    'No autoplay with sound.', videoSound,
    '<video autoplay src="a.mp4"></video>',
    '<video autoplay muted playsinline src="a.mp4"></video>'),
  gate('gif-motion', '4sh-78', STYLE,
    'No GIF for motion.', gifMotion,
    '<img src="/a/loop.gif" alt="">', '<video src="/a/loop.mp4"></video>'),
  gate('icon-libs', '4sh-81', STYLE,
    'One icon family only.', iconLibs,
    '<i class="fa-solid fa-x"></i><span class="material-icons">x</span>',
    '<i class="fa-solid fa-x"></i>'),
  gate('icon-stroke', '4sd-16', ['.html', '.tsx', '.svg'],
    'Icon strokes are 1 to 1.25 px.', iconStroke,
    '<svg width="24" height="24"><path stroke-width="2"/></svg>',
    '<svg width="24" height="24"><path stroke-width="1.25"/></svg>'),
  gate('favicon-ico', '4sh-92', ['.html'],
    'The favicon is vector or PNG, not a low-resolution .ico.', faviconIco,
    '<head><link rel="icon" href="/favicon.ico"></head>',
    '<head><link rel="icon" href="/favicon.svg" type="image/svg+xml"></head>'),
  gate('share-meta', '4sh-93', ['.html'],
    'A page has an apple-touch-icon and og:image.', shareMeta,
    '<html><head><link rel="canonical" href="/a"></head></html>',
    '<html><head><link rel="apple-touch-icon" href="/a.png">'
      + '<meta property="og:image" content="/o.png"></head></html>'),
  gate('radius-scale', '4se-B05', STYLE,
    'At most three corner radii.', radiusScale,
    css('a{border-radius:4px}b{border-radius:8px}c{border-radius:12px}'
      + 'd{border-radius:20px}'),
    css('a{border-radius:4px}b{border-radius:8px}c{border-radius:16px}'
      + 'd{border-radius:99px}')),
  gate('select-arrow', '4sh-97', ['.html'],
    'A select is styled.', selectArrow,
    '<select><option>a</option></select>',
    '<style>select{appearance:none}</style><select></select>'),
  gate('flat-gradient', '4sd-08', STYLE,
    'No flat two-stop linear gradients.', twoStopGradient,
    css('.a{background:linear-gradient(to right,#111,#333)}'),
    css('.a{background:radial-gradient(at 20% 0%,#222,#111 60%,#08080a)}')),
  gate('flat-light-card', '4sf-E04', STYLE,
    'No light-grey or beige template cards.', flatLightCard,
    css('.card{background:#F8FAFC;border:1px solid #e5e7eb}'),
    css('.card{background:#08080A}')),
  gate('gradient-text', '4se-C10', STYLE,
    'No gradient text.', gradientText,
    css('h1 span{background-clip:text}'), css('h1 span{color:#f4f6f8}')),
  gate('sparkle', '4se-C10', STYLE,
    'No sparkle icons.', sparkle,
    '<span>\u2728 New</span>', '<span>New</span>'),
  gate('blob-bg', '4se-C09', STYLE,
    'No blob, mesh or aurora filler.', blobBg,
    `<div ${CLS}aurora blur-3xl"></div>`, `<div ${CLS}hero"></div>`),
  gate('decorative-div', '4sf-S1', STYLE,
    'No solid decorative divs.', solidDecorDiv,
    `<div aria-hidden="true" ${CLS}absolute bg-zinc-800 h-4"></div>`,
    `<div aria-hidden="true" ${CLS}absolute backdrop-blur bg-zinc-900/40"`
      + '></div>'),
  gate('gimmick-libs', '4se-C13', ['.html', '.tsx', '.js', '.ts'],
    'No particle fields or typewriter headlines.', gimmicks,
    '<script src="typed.js"></script>', '<script src="app.js"></script>'),
  gate('low-contrast', '4sh-24', STYLE,
    'Text contrast is at least WCAG AA.', lowContrast,
    css('p{color:#999;background:#fff}'),
    css('p{color:#333;background:#fff}')),
  gate('blue-glow', '4sd-06', STYLE,
    'No coloured glows.', harshShadowColour,
    css('.a{box-shadow:0 0 20px rgba(0,120,255,0.8)}'),
    css('.a{box-shadow:0 20px 60px rgba(8,8,10,0.08)}')),
];
