// Motion, forms, copy and engineering gates (LEDGER 4sd, 4se, 4sh).
import {
  blocksWhere, decl, gate, matches, prop, pxOf, STYLE,
  R,
} from './rules-gate-kit.mjs';

const css = (b) => `<style>\n${b}\n</style>`;
const CLS = 'class="';
const secs = (v) => (/ms$/.test(v) ? parseFloat(v) / 1000 : parseFloat(v));

const easing = ({ text }) => [
  ...decl(text, 'transition transition-timing-function '
    + 'animation-timing-function').filter((d) => /\blinear\b/.test(d.value)
    && !/infinite|spin|loader|marquee/.test(d.value)).map((d) => (
    { line: d.line, why: 'linear easing on a UI change' })),
  ...matches(text, /transition\s*:\s*all\b|\btransition-all\b/g,
    'transition: all')];

function slowUi({ text }) {
  const out = [];
  for (const d of decl(text, 'transition transition-duration')) {
    for (const m of d.value.matchAll(/(?<![\w.])(\d*\.?\d+)(ms|s)\b/g)) {
      if (secs(m[0]) > 0.5) {
        out.push({ line: d.line, why: `UI transition of ${m[0]}` });
      }
    }
  }
  return out;
}

const LAYOUT_PROP = /\b(width|height|top|left|right|bottom|margin|padding)\b/;
const layoutAnim = ({ text }) => decl(text,
  'transition transition-property').filter((d) => LAYOUT_PROP
  .test(d.value.replace(/transform|opacity/g, ''))
  && !/^\s*(none|inherit)/.test(d.value)).map((d) => (
  { line: d.line, why: 'animates a layout property' }));

const bounce = ({ text }) => [
  ...decl(text, 'animation animation-name').filter((d) =>
    /bounce|pulse|shake|wiggle|jello|rubber|wobble/i.test(d.value)
    && /infinite|\b\d+s\b/.test(d.value)).map((d) => (
    { line: d.line, why: 'bouncing or pulsing for attention' })),
  ...matches(text, /\banimate-(bounce|pulse|ping)\b/g,
    'bouncing or pulsing for attention', (m) => !/motion-reduce:animate-none/
      .test(text.slice(Math.max(0, m.index - 120), m.index + 120)))];

const reducedMotion = ({ text }) => R('',
  String.raw`@keyframes|animation\s*:|transition\s*:|animate-`)
  .test(text) && !/prefers-reduced-motion|motion-reduce|useReducedMotion/
  .test(text) ? [{ line: 1,
    why: 'motion with no prefers-reduced-motion rule' }] : [];

const cubeFlips = ({ text }) => matches(text,
  /rubber-?band|star-?wipe|cube-?flip|flip-?card-?3d/gi,
  'novelty transition (cube flip, star wipe, rubber band)');

const scrollListener = ({ text }) => /addEventListener\(\s*['"]scroll['"]/
  .test(text) && !/requestAnimationFrame|IntersectionObserver|passive/
  .test(text) ? [{ line: 1,
    why: 'scroll listener without requestAnimationFrame' }] : [];

const placeholderLabel = ({ text }) => /<input\b[^>]*placeholder=/i
  .test(text) && !/<label\b|aria-label|aria-labelledby/i.test(text)
  ? [{ line: 1, why: 'placeholder used as the only label' }] : [];

const targetBlank = ({ text }) => matches(text, /<a\b[^>]*>/gi,
  'internal link opens a new tab', (m) => /target=["']_blank/.test(m[0])
    && /href=["'](?:\/|#|\.|[a-z0-9-]+\/)/i.test(m[0])
    && !/href=["']https?:/i.test(m[0]));

const divClick = ({ text }) => matches(text, /<(?:div|span)\b[^>]*>/gi,
  'clickable <div> or <span> without a role', (m) =>
    /\bon[Cc]lick\s*=/.test(m[0]) && !/\brole=/.test(m[0]));

const buttonCopy = ({ text }) => matches(text,
  /<(button|a)\b[^>]*>\s*(Submit|Click here|OK|Learn more)\s*<\/\1>/gi,
  (m) => `vague button copy "${m[2]}"`);

const infiniteScroll = ({ text }) => matches(text,
  /infinite-?scroll|InfiniteScroll|react-infinite/g,
  'infinite scroll');

const lorem = ({ text }) => matches(text,
  /lorem ipsum|dolor sit amet/gi, 'dummy Lorem ipsum text');

// `!!value` after an operator is code turning a value to yes or no
const BOOLEAN = /((?:=>|&&|\|\||[=(,?:[]|\breturn\b)\s*)!!(?=[\w$(])/g;
const exclaim = ({ text }) => matches(text.replace(BOOLEAN, '$1'),
  />[^<>{}]*!{2,}[^<>]*</g, 'excessive exclamation marks');

const dateFormat = ({ text }) => matches(text,
  />[^<>]*\b\d{1,2}\/\d{1,2}\/\d{2,4}\b[^<>]*</g,
  'ambiguous numeric date; write 2 Feb 2026');

const currency = ({ text }) => matches(text, R('g',
  String.raw`>[^<>]*[$\u00a3\u20ac]\s?\d[^<>]*<`),
  'a figure with a currency symbol instead of AED');

const popupDelay = ({ text }) => matches(text,
  R('gi',
    String.raw`(?:newsletter|subscribe|popup)[\s\S]{0,160}?setTimeo`,
    String.raw`ut\([^,]+,\s*(\d{1,4})\s*\)`),
  'newsletter popup inside 2 seconds', (m) => +m[1] < 2000);

const errorTrace = ({ text }) => matches(text,
  /at \S+ \(\S+:\d+:\d+\)|Traceback \(most recent|Cannot GET \//g,
  'raw stack trace on a page');

const weekStart = ({ text }) => matches(text,
  R('gi',
    String.raw`weekStartsOn\s*:\s*[06]\b|firstDay\s*:\s*0\b|first_?`,
    String.raw`day_?of_?week\s*[:=]\s*['"]?(sunday|0)`),
  'week starts on Sunday; the UAE week starts on Monday');

const viewport = ({ text }) => matches(text, /\b100vh\b/g,
  '100vh without dvh', () => !/\b100d?svh\b|\b100dvh\b|\b100lvh\b/
    .test(text));

const LOGICAL = R('g',
  String.raw`(?:^|[;{\s])(margin-left|margin-right|padding-left|p`,
  String.raw`adding-right|border-left|border-right|float)\s*:|\bt`,
  String.raw`ext-align\s*:\s*(left|right)\b`);
const physicalCss = ({ text }) => [
  ...matches(text, LOGICAL, (m) => `physical CSS ${m[0].trim()}`),
  ...matches(text, /class="([^"]*)"/g, 'physical Tailwind class',
    (m) => /(?:^|\s)(ml|mr|pl|pr)-\d|\btext-(left|right)\b|\brounded-(l|r)-/
      .test(m[1]))];

function fontWeights({ text }) {
  const w = new Set();
  for (const d of decl(text, 'font-weight')) {
    for (const m of d.value.matchAll(/\b([1-9]00)\b/g)) w.add(m[1]);
  }
  const g = /wght@([\d;,.]+)/.exec(text);
  if (g) g[1].split(R('',
    String.raw`[;,]`)).filter((v) => R('',
    String.raw`^\d+$`).test(v)).forEach((v) => w.add(v));
  return w.size > 4 ? [{ line: 1,
    why: `${w.size} font weights: ${[...w].join(', ')}` }] : [];
}

// a modal (aria-modal, <dialog>, .modal) holds the page still; a plain
// popover with role="dialog" does not have to
const scrollLock = ({ text }) => R('',
  String.raw`aria-modal|<dialog\b|class="[^"]*\bmodal\b`)
  .test(text) && !R('i', String.raw`overscroll-behavior|overflow\s*:\s*hidden`,
    String.raw`|style\.overflow\s*=[^;]*["']hidden|\boverflow-hidden\b|`,
    String.raw`scroll-?lock`).test(text) ? [{ line: 1,
    why: 'a modal lets the page scroll behind it' }] : [];

const consoleLog = ({ text, rel }) => /(^|\/)apps\//.test(rel)
  ? matches(text, /\bconsole\.(log|debug)\(/g, 'console.log in a shipped app')
  : [];

const escapeKey = ({ text }) => /role=["']dialog["']|aria-modal/.test(text)
  && !/Escape|onCancel|onKeyDown|keydown|<dialog\b/.test(text)
  ? [{ line: 1, why: 'a dialog with no Escape key to close it' }] : [];

const SECRET = R('gi',
  String.raw`\bsk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}|(?:ap`,
  String.raw`i[_-]?key|secret|token)\s*[:=]\s*["'][A-Za-z0-9_\-]{`,
  String.raw`16,}["']|https?:\/\/(?:[a-z0-9-]+\.)*staging[a-z0-9.`,
  String.raw`-]*|[a-z0-9-]+\.vercel\.app`);
const secrets = ({ text, rel }) => /(^|\/)apps\/[^/]+\/(src|public)\//
  .test(rel)
  ? matches(text, SECRET, 'a secret or staging address in front-end code')
  : [];

const rawId = ({ text }) => matches(text,
  />[^<>]*\b(?:usr|ord|cus|acc|job)_[a-z0-9]{6,}\b[^<>]*</gi,
  'a raw internal id shown to the client');

const tapTarget = ({ text }) => blocksWhere(text, (b) => {
  const h = pxOf(prop(b.body, 'min-height') ?? prop(b.body, 'height')
    ?? '');
  return /(^|[\s,>.])(button|\.btn|input|select|\.button)\b/i
    .test(b.selector) && h !== null && h < 44;
}, 'tap target under 44 px');

const machineWords = ({ text }) => matches(text,
  R('gi',
    String.raw`\b(unlock|elevate|empower|seamless(?:ly)?|effortless`,
    String.raw`(?:ly)?|revolutioni[sz]e|supercharge|cutting-edge|ga`,
    String.raw`me-changer|next level|harness the power|navigate the`,
    String.raw` landscape|delve|tapestry|testament)\b|in today's fa`,
    String.raw`st-paced|look no further|whether you're`),
  (m) => `machine-made phrase "${m[0]}"`);

const arabicStock = ({ text }) => matches(text,
  /في عالمنا المتسارع|حلول مبتكرة|نقلة نوعية|الارتقاء بأعمالك|لا تبحث بعيدًا/g,
  'stock Arabic phrase');

export const RULES_C = [
  gate('easing', '4sd-18', STYLE, 'No linear easing or transition: all.',
    easing, css('a{transition:all .3s linear}'),
    css('a{transition:transform 200ms cubic-bezier(.2,.8,.2,1)}')),
  gate('slow-ui', '4sh-102', STYLE, 'UI transitions are 500 ms or less.',
    slowUi, css('a{transition:opacity 900ms}'),
    css('a{transition:opacity 200ms}')),
  gate('layout-anim', '4sh-104', STYLE,
    'Only transform and opacity are animated.', layoutAnim,
    css('a{transition:width 200ms}'), css('a{transition:transform 200ms}')),
  gate('bounce', '4sd-20', STYLE, 'No bouncing or pulsing for attention.',
    bounce, css('.cta{animation:pulse 2s infinite}'),
    css('.cta{animation:none}')),
  gate('reduced-motion', '4sh-107', STYLE,
    'Motion respects prefers-reduced-motion.', reducedMotion,
    css('a{transition:opacity 200ms}'),
    css('a{transition:opacity 200ms}\n@media '
      + '(prefers-reduced-motion:reduce){a{transition:none}}')),
  gate('novelty-transition', '4sh-114', STYLE,
    'No cube flips, star wipes or rubber bands.', cubeFlips,
    css('.a{animation:rubberBand 1s}'), css('.a{animation:fade 1s}')),
  gate('scroll-listener', '4sh-119', ['.js', '.ts', '.tsx', '.html'],
    'Scroll listeners use requestAnimationFrame.', scrollListener,
    { ext: '.js', text: "addEventListener('scroll', fn)" },
    { ext: '.js', text: "addEventListener('scroll', fn, {passive:true})" }),
  gate('placeholder-label', '4sh-121', ['.html'],
    'A field has a visible label.', placeholderLabel,
    '<input placeholder="Email">',
    '<label for="e">Email</label><input id="e" placeholder="a@b.ae">'),
  gate('target-blank', '4sh-131', ['.html', '.tsx'],
    'Internal links stay in the tab.', targetBlank,
    '<a href="/pricing" target="_blank">Pricing</a>',
    '<a href="https://x.example" target="_blank" rel="noopener">x</a>'),
  gate('div-click', '4sh-132', ['.html', '.tsx'],
    'A clickable element is a button or has a role.', divClick,
    '<div onClick={go}>Go</div>', '<button onClick={go}>Go</button>'),
  gate('button-copy', '4sh-136', ['.html', '.tsx'],
    'Buttons name the action.', buttonCopy,
    '<button>Submit</button>', '<button>Send code</button>'),
  gate('infinite-scroll', '4sh-138', ['.html', '.tsx', '.js', '.ts'],
    'No infinite scroll.', infiniteScroll,
    { ext: '.tsx', text: '<InfiniteScroll next={f}/>' },
    { ext: '.tsx', text: '<Pager next={f}/>' }),
  gate('lorem', '4sh-141', ['.html', '.tsx', '.ts', '.js', '.css'],
    'No Lorem ipsum.', lorem, '<p>Lorem ipsum dolor sit amet</p>',
    '<p>We run your campaigns.</p>'),
  gate('exclamations', '4sh-143', ['.html', '.tsx'],
    'No doubled exclamation marks.', exclaim,
    '<p>Welcome back!! All caught up!</p>',
    '<p>Welcome back. You are up to date.</p>'),
  gate('date-format', '4sh-154', ['.html', '.tsx'],
    'Dates read 2 Feb 2026, not 02/03/2026.', dateFormat,
    '<p>Due 02/03/2026</p>', '<p>Due 2 Mar 2026</p>'),
  gate('currency-code', '4sh-155', ['.html', '.tsx'],
    'Amounts carry AED.', currency,
    '<p>$1,200</p>', '<p>AED 1,200</p>'),
  gate('popup-delay', '4sh-157', ['.html', '.js', '.tsx'],
    'No newsletter popup inside 2 seconds.', popupDelay,
    { ext: '.js', text: 'showNewsletter(); setTimeout(openPopup, 800)' },
    { ext: '.js', text: 'showNewsletter(); setTimeout(openPopup, 30000)' }),
  gate('error-page', '4sh-159', ['.html'],
    'An error page shows no stack trace.', errorTrace,
    '<pre>at render (/srv/app.js:10:5)</pre>', '<h1>Page not found</h1>'),
  gate('week-start', '4sh-160', ['.js', '.ts', '.tsx'],
    'The week starts on Monday.', weekStart,
    { ext: '.js', text: 'const o = { weekStartsOn: 0 }' },
    { ext: '.js', text: 'const o = { weekStartsOn: 1 }' }),
  gate('viewport-unit', '4sh-163', STYLE, 'Use 100dvh, not 100vh.',
    viewport, css('.a{height:100vh}'), css('.a{height:100vh;height:100dvh}')),
  gate('logical-css', '4sd-12', STYLE,
    'Logical properties, so Arabic mirrors.', physicalCss,
    css('.a{margin-left:16px}'), css('.a{margin-inline-start:16px}')),
  gate('font-weights', '4sh-165', STYLE, 'At most four font weights.',
    fontWeights, css('a{font-weight:100}b{font-weight:300}c{font-weight:500}'
      + 'd{font-weight:700}e{font-weight:900}'),
    css('a{font-weight:400}b{font-weight:500}c{font-weight:600}')),
  gate('scroll-lock', '4sh-166', ['.html', '.tsx'],
    'A modal stops the page scrolling behind it.', scrollLock,
    '<div role="dialog" aria-modal="true">x</div>',
    '<style>body{overflow:hidden}</style><div aria-modal="true">x</div>'),
  gate('console-log', '4sh-167', ['.ts', '.tsx', '.js'],
    'No console.log in a shipped app.', consoleLog,
    { ext: '.ts', text: 'console.log("x")', rel: 'apps/web/src/a.ts' },
    { ext: '.ts', text: 'logger.info("x")', rel: 'apps/web/src/a.ts' }),
  gate('escape-key', '4sh-171', ['.html', '.tsx'],
    'A dialog closes on Escape.', escapeKey,
    '<div role="dialog">x</div>',
    '<div role="dialog" onKeyDown={esc}>x</div>'),
  gate('frontend-secrets', '4sh-178', ['.ts', '.tsx', '.js', '.html'],
    'No secret or staging address in front-end code.', secrets,
    { ext: '.ts', text: 'const k = "sk-aaaaaaaaaaaaaaaaaaaaaaaa"',
      rel: 'apps/web/src/a.ts' },
    { ext: '.ts', text: 'const k = process.env.KEY',
      rel: 'apps/web/src/a.ts' }),
  gate('raw-id', '4sh-184', ['.html', '.tsx'],
    'No internal id shown to a client.', rawId,
    '<td>usr_98a7sd98f</td>', '<td>Layla Hassan</td>'),
  gate('tap-target', '4sh-133', STYLE, 'Tap targets are 44 px or more.',
    tapTarget, css('button{height:32px}'), css('button{min-height:44px}')),
  gate('machine-words', '4se-C14', ['.html', '.tsx', '.md'],
    'No machine-made marketing phrases.', machineWords,
    '<h1>Unlock seamless growth</h1>', '<h1>Run your campaigns</h1>'),
  gate('arabic-stock', '4se-C17', ['.html', '.tsx', '.md'],
    'No stock Arabic phrases.', arabicStock,
    '<p>حلول مبتكرة لأعمالك</p>', '<p>نشغّل حملاتك</p>'),
];
