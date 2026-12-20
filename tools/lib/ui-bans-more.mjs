// More code gates from the 200 banned patterns (4sh). `items` are the
// numbers in docs/standards/ui-bans-3.md the gate covers.
import { declarations } from './ui-bans-css.mjs';
import { fileNeeds, linePattern, tagRule } from './ui-bans-lines.mjs';
import { parseColors } from './ui-bans-color.mjs';

const WEB = ['.html', '.css', '.tsx', '.js', '.mjs', '.ts'];
const MARK = ['.html', '.tsx', '.jsx'];
const STYLE = ['.html', '.css', '.tsx'];

const GENERIC = new Set(['sans-serif', 'serif', 'monospace', 'system-ui',
  'inherit', 'initial', 'unset', 'ui-monospace', 'ui-sans-serif',
  'ui-serif', 'cursive', 'fantasy', 'math', 'emoji']);

// 4se B, 4sh 21: at most two font families on a product.
function fontsMaxTwo({ text }) {
  const seen = new Map();
  for (const d of declarations(text, new Set(['font-family']))) {
    const f = d.value.split(',')[0].replace(/['"`;]/g, '').trim();
    if (!f || /^var\(|^\$|^\{/.test(f) || GENERIC.has(f.toLowerCase())) {
      continue;
    }
    if (!/mono|code|courier/i.test(f)) seen.set(f.toLowerCase(), d.line);
  }
  return seen.size > 2 ? [{ line: [...seen.values()][2],
    why: `${seen.size} font families (at most two)` }] : [];
}

// 4sh 42: a heavy black drop shadow (large, dark and opaque).
function blackShadow({ text }) {
  const out = [];
  for (const d of declarations(text, new Set(['box-shadow']))) {
    const blur = Math.max(0, ...[...d.value.matchAll(/(\d+)px/g)]
      .map((x) => +x[1]));
    const dark = parseColors(d.value).some((c) => c.r + c.g + c.b < 30
      && c.a >= 0.35);
    if (blur >= 20 && dark) {
      out.push({ line: d.line, why: 'muddy black drop shadow' });
    }
  }
  return out;
}

// 4sh 104: only transform and opacity move; never `transition: all`.
function layoutAnimation({ text }) {
  const out = [];
  const props = new Set(['transition', 'transition-property']);
  const bad = new RegExp('\\b(?:width|height|top|left|right|bottom'
    + '|margin|padding)\\b|\\ball\\b');
  for (const d of declarations(text, props)) {
    const v = d.value.replace(/var\([^)]*\)/g, '');
    if (bad.test(v)) {
      out.push({ line: d.line, why: 'animates layout or `all` (use '
        + 'transform and opacity)' });
    }
  }
  return out;
}

const ICON_LIBS = [/lucide/i, /fortawesome|font-?awesome/i, /react-icons/i,
  /@mui\/icons/i, /heroicons/i, /phosphor/i, /tabler/i, /material-symbols/i];
// 4sh 81: one icon family per page.
function iconLibraries({ text }) {
  const imp = /\b(?:import|from|href|src|require)\b/;
  const imports = text.split('\n').filter((l) => imp.test(l));
  const hit = ICON_LIBS.filter((re) => imports.some((l) => re.test(l)));
  return hit.length > 1 ? [{ line: 1, why: 'icon libraries mixed: '
    + hit.map((r) => r.source).join(' + ') }] : [];
}

const SECRET = new RegExp([
  'sk_live_[0-9A-Za-z]{10,}', 'AIza[0-9A-Za-z_-]{35}', 'ghp_[0-9A-Za-z]{30,}',
  'AKIA[0-9A-Z]{16}', 'xox[bp]-[0-9A-Za-z-]{10,}',
  '\\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}:[0-9a-f]{32}\\b',
].join('|'));

const HARSH = new RegExp('border[\\w-]*\\s*:\\s*[\\d.]+px\\s+solid\\s+'
  + '#(?:333|333333|ccc|cccccc|ddd|dddddd)\\b', 'i');
const PASTEL = new RegExp('\\bbg-(?:green|red|yellow|blue|purple|pink'
  + '|orange)-(?:100|200)\\b');
const PHYSICAL = new RegExp('\\b(?:margin|padding)-(?:left|right)\\s*:'
  + '|text-align\\s*:\\s*(?:left|right)\\b|\\b(?:ml|mr|pl|pr)-\\d');
const LOREM = /lorem ipsum|dolor sit amet/i;
const IMG = /<img\b[^>]*>/gi;
const hasAttr = (n) => (t) => new RegExp(`\\b${n}\\s*=`, 'i').test(t)
  || /\{\s*\.\.\./.test(t);
const sized = (t) => /\bwidth\s*=/i.test(t) && /\bheight\s*=/i.test(t)
  || /\{\s*\.\.\./.test(t) || /\b(?:fill|aspect)/.test(t);

// Scripts in lab/ and the command-line run scripts of an app
// (apps/<app>/scripts/) are tools, not shipped code: their output is
// the point. Nothing in an app's src imports them (a test says so).
export const TOOL_SCRIPT = /^apps\/[^/]+\/scripts\//;
const shipped = (fn) => (c) => ((c.rel.startsWith('apps/')
  && !TOOL_SCRIPT.test(c.rel)) || c.ext !== '.ts' ? fn(c) : []);

export const MORE = [
  { id: 'fonts-max-two', items: [21], exts: STYLE, detect: fontsMaxTwo,
    text: 'At most two font families on a product.' },
  { id: 'text-justify', items: [38], exts: STYLE,
    detect: linePattern(/text-align\s*:\s*justify|\btext-justify\b/,
      'justified body text'),
    text: 'Never justify body text.' },
  { id: 'black-shadow', items: [42], exts: STYLE, detect: blackShadow,
    text: 'No muddy, heavy black drop shadows.' },
  { id: 'harsh-border', items: [45], exts: STYLE,
    detect: linePattern(HARSH, 'harsh 1px solid opaque border'),
    text: 'No harsh 1px opaque borders on modern surfaces.' },
  { id: 'pastel-badge', items: [48], exts: MARK,
    detect: linePattern(PASTEL, 'loud pastel badge'),
    text: 'No saturated pastel badges in a dark UI.' },
  { id: 'outline-none', items: [55, 56], exts: STYLE,
    detect: fileNeeds(/outline\s*:\s*(?:none|0)\b|\boutline-none\b/,
      /:focus-visible|focus-visible:|focus:ring|focus:outline/,
      'focus indicator removed with no replacement'),
    text: 'Never remove focus indicators; replace them with a ring.' },
  { id: 'img-dims', items: [72], exts: MARK,
    detect: tagRule(IMG, sized, '<img> without width and height'),
    text: 'Images carry width and height.' },
  { id: 'img-alt', items: [173], exts: MARK,
    detect: tagRule(IMG, hasAttr('alt'), '<img> without alt'),
    text: 'Meaningful images have alt; decorative ones alt="".' },
  { id: 'object-fit-fill', items: [76], exts: STYLE,
    detect: linePattern(/object-fit\s*:\s*fill|\bobject-fill\b/,
      'distorted aspect ratio (object-fit: fill)'),
    text: 'Never distort aspect ratios.' },
  { id: 'media-autoplay', items: [77, 183], exts: MARK,
    detect: tagRule(/<(?:video|audio)\b[^>]*>/gi,
      (t) => !/autoplay/i.test(t)
        || (/<video/i.test(t) && /\bmuted\b/i.test(t)),
      'autoplay with sound'),
    text: 'Never auto-play video or audio with sound.' },
  { id: 'icon-libraries', items: [81], exts: WEB, detect: iconLibraries,
    text: 'One icon family per page.' },
  { id: 'layout-animation', items: [104], exts: STYLE,
    detect: layoutAnimation,
    text: 'Animate transform and opacity only.' },
  { id: 'no-reduced-motion', items: [107], exts: ['.html', '.css'],
    detect: fileNeeds(/@keyframes|animation\s*:|transition\s*:/,
      /prefers-reduced-motion/, 'motion without a reduced-motion rule'),
    text: 'Respect prefers-reduced-motion.' },
  { id: 'scroll-listener', items: [119], exts: WEB,
    detect: fileNeeds(/addEventListener\(\s*['"]scroll['"]/,
      /requestAnimationFrame|IntersectionObserver/,
      'scroll listener without requestAnimationFrame'),
    text: 'No raw scroll listeners.' },
  { id: 'target-blank', items: [131], exts: MARK,
    detect: tagRule(/<a\b[^>]*>/gi,
      (t) => !/target\s*=\s*["']?_blank/.test(t)
        || !/href\s*=\s*["']?(?:\/|\.|#)/.test(t),
      'internal link opens a new tab'),
    text: 'Internal links open in the same tab.' },
  { id: 'lorem-ipsum', items: [141], exts: WEB,
    detect: linePattern(LOREM, 'placeholder text'),
    text: 'No lorem ipsum.' },
  { id: 'viewport-100vh', items: [163], exts: STYLE,
    detect: fileNeeds(/(?:min-)?height\s*:\s*100vh|\bh-screen\b/,
      /100dvh|100svh|dvh|svh/, '100vh without dvh'),
    text: 'Use 100dvh, not 100vh, on mobile.' },
  { id: 'physical-direction', items: [164], exts: STYLE,
    detect: linePattern(PHYSICAL,
      'physical direction (use logical properties)'),
    text: 'Logical CSS properties, never left/right.' },
  { id: 'console-log', items: [167], exts: ['.tsx', '.ts', '.html'],
    detect: shipped(linePattern(/\bconsole\.log\(/,
      'console.log left in')),
    text: 'No console.log clutter in shipped code.' },
  { id: 'div-click', items: [132, 174], exts: MARK,
    detect: tagRule(/<(?:div|span)\b[^>]*\bon[Cc]lick\b[^>]*>/g,
      (t) => /\brole\s*=/.test(t) && /tabIndex|tabindex/.test(t),
      '<div onClick> without role and keyboard support'),
    text: 'Clickable things are buttons or links.' },
  { id: 'blocking-script', items: [162], exts: ['.html'],
    detect: tagRule(/<script\b[^>]*\bsrc\s*=\s*["']https?:[^>]*>/gi,
      (t) => /\b(?:async|defer)\b|type\s*=\s*["']module/.test(t),
      'third-party script blocks render'),
    text: 'Third-party scripts never block render.' },
  { id: 'hardcoded-secrets', items: [178], exts: WEB,
    detect: linePattern(SECRET, 'hard-coded key or secret',
      { comments: true }),
    text: 'No API keys or secrets in front-end code.' },
];
