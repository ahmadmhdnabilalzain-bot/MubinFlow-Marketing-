// Layout, colour, copy and icon gates, the last of the measurable
// banned patterns (LEDGER 4sd, 4se, 4sh). Planted faults are in
// tools/rules-gates-ui.test.mjs.
import { parseColors, toHsl } from './ui-bans-color.mjs';
import {
  blocksWhere, decl, gate, matches, prop, pxOf, R, STYLE,
} from './rules-gate-kit.mjs';

const css = (b) => `<style>\n${b}\n</style>`;
const CLS = 'class="';

const sectionGap = ({ text }) => blocksWhere(text, (b) =>
  /^(section|\.section|main > section)$/i.test(b.selector)
  && ['margin-top', 'margin-bottom', 'padding-top', 'padding-bottom']
    .some((k) => { const v = pxOf(prop(b.body, k) ?? ''); return v !== null
      && v > 0 && v < 48; }), 'sections packed under 48 px apart');

const uniformGrid = ({ text }) => {
  const n = (text.match(R('g', String.raw`repeat\(\s*3\s*,|\bgrid-cols-3\b`),
  ) ?? []).length;
  return n >= 3 ? [{ line: 1,
    why: `${n} identical three-column grids on one page` }] : [];
};

const VOID = new Set(['img', 'br', 'hr', 'input', 'meta', 'link', 'source']);
function nestedCards({ text }) {
  const out = [];
  const stack = [];
  const re = /<(\/?)([a-z][a-z0-9-]*)\b([^>]*)>/gi;
  for (const m of text.matchAll(re)) {
    const name = m[2].toLowerCase();
    if (m[1]) { stack.pop(); continue; }
    if (VOID.has(name) || m[3].endsWith('/')) continue;
    const card = /\bclass="[^"]*\b(card|panel|tile)\b/.test(m[3]);
    if (card && stack.includes(true)) {
      out.push({ line: text.slice(0, m.index).split('\n').length,
        why: 'a card inside a card' });
    }
    stack.push(card);
  }
  return out;
}

// status colours (danger, warning, success, info) are not competing accents
const STATUS = new RegExp(String.raw`--[\w-]*(danger|warn|success|error|info|`
  + String.raw`status|ok|bad|good)[\w-]*\s*:[^;]*;`, 'gi');
function accentCount({ text }) {
  const hues = new Set();
  for (const c of parseColors(text.replace(STATUS, ''))) {
    const { h, s, l } = toHsl(c);
    if (c.a > 0.5 && s > 0.55 && l > 0.25 && l < 0.75) {
      hues.add(Math.round(h / 40) % 9);
    }
  }
  return hues.size > 2 ? [{ line: 1,
    why: `${hues.size} competing saturated accent hues` }] : [];
}

const lazyInvert = ({ text }) => matches(text,
  /filter\s*:\s*invert\(|\binvert-\d+\b|\bdark:invert\b/g,
  'dark mode made by inverting colours');

function mixedGreys({ text }) {
  const kinds = new Set();
  for (const c of parseColors(text)) {
    const { h, s, l } = toHsl(c);
    if (s > 0.05 && s < 0.3 && l > 0.08 && l < 0.96) {
      if (h >= 15 && h <= 60) kinds.add('warm');
      if (h >= 190 && h <= 260) kinds.add('cool');
    }
  }
  return kinds.size > 1 ? [{ line: 1,
    why: 'warm and cool greys on one canvas' }] : [];
}

// a hairline ring (no blur) is a border, not an elevation
const blurred = (v) => v.split(/,(?![^(]*\))/).some((s) => {
  const n = s.trim().match(/-?[\d.]+(?:px)?/g) ?? [];
  return n.length >= 3 && parseFloat(n[2]) > 0;
});
function elevations({ text }) {
  const set = new Set(decl(text, 'box-shadow').map((d) => d.value.trim())
    .filter((v) => v && !/^(none|inherit|var\()/.test(v)
      && !/inset/.test(v) && blurred(v)));
  return set.size > 3 ? [{ line: 1,
    why: `${set.size} elevation levels; keep to three` }] : [];
}

const clicheIcons = ({ text }) => matches(text,
  R('gi',
    String.raw`\b(?:fa-)?floppy(?:-disk)?\b|\bicon-save-disk\b|\b(?`,
    String.raw`:fa-)?lightbulb\b|\bbulb-icon\b|\bicon-rocket\b|\bfa`,
    String.raw`-rocket\b`),
  'a clichéd icon (floppy disk, light bulb, rocket)');

const parallax = ({ text }) => matches(text,
  /\bparallax\b|\brellax\b|\bjarallax\b|\bskrollr\b|data-speed=/gi,
  'a parallax effect');

const modalTransition = ({ text }) => R('i',
  String.raw`\.(modal|dialog|dropdown|tooltip|popover)\b|<dialog\b`)
  .test(text) && !/transition|@keyframes|animation/.test(text)
  ? [{ line: 1, why: 'a modal or menu pops in with no transition' }] : [];

const hoverOnly = ({ text }) => blocksWhere(text, (b) =>
  /:hover/.test(b.selector) && !/:focus/.test(b.selector)
  && /(display\s*:\s*(block|flex)|visibility\s*:\s*visible|opacity\s*:\s*1)/
    .test(b.body) && !/:focus/.test(text) && !/hover\s*:\s*hover/
    .test(text), 'content that appears on hover only');

const formColumns = ({ text }) => blocksWhere(text, (b) =>
  /form/i.test(b.selector) && /grid-template-columns\s*:\s*repeat\(\s*[2-9]/
    .test(b.body), 'a multi-column form');

const logoWall = ({ text }) => matches(text,
  R('gi',
    String.raw`<(?:div|ul|section)\b[^>]*class="[^"]*(?:logos?|badg`,
    String.raw`es?|trusted|press|as-seen)[^"]*"[^>]*>[\s\S]*?<\/(?:`,
    String.raw`div|ul|section)>`),
  'a wall of badges or logos', (m) => (m[0].match(/<img\b/gi) ?? [])
    .length > 8);

const caseOf = (s) => {
  const w = s.trim().split(/\s+/);
  if (w.length < 2) return null;
  return w.every((x) => /^[A-Z]/.test(x)) ? 'title' : 'sentence';
};
function navCase({ text }) {
  const out = [];
  for (const n of text.matchAll(/<nav\b[\s\S]*?<\/nav>/gi)) {
    const kinds = new Set([...n[0].matchAll(/<a\b[^>]*>([^<]+)<\/a>/g)]
      .map((m) => caseOf(m[1])).filter(Boolean));
    if (kinds.size > 1) {
      out.push({ line: text.slice(0, n.index).split('\n').length,
        why: 'Title Case and Sentence case mixed in one nav' });
    }
  }
  return out;
}

const iconButton = ({ text }) => matches(text,
  /<button\b[^>]*>\s*<svg[\s\S]*?<\/svg>\s*<\/button>/gi,
  'an icon-only button with no label', (m) => !/aria-label|title=/
    .test(m[0]));

const genericErrors = ({ text }) => matches(text,
  R('gi',
    String.raw`>[^<>]*(Error \d{3}|Invalid input|Something went wro`,
    String.raw`ng|An error occurred)[^<>]*<`),
  (m) => `generic error text "${m[1]}"`);

const longParagraph = ({ text }) => matches(text, /<p\b[^>]*>([^<]+)<\/p>/gi,
  'a paragraph over 150 words with no break', (m) =>
    m[1].trim().split(/\s+/).length > 150);

const blame = ({ text }) => matches(text,
  R('gi',
    String.raw`(?:You (?:entered|typed|put|used) the wrong|Your (?:`,
    String.raw`password|code|input|email) is (?:wrong|incorrect|inv`,
    String.raw`alid)|You made a mistake)`),
  'an error that blames the user');

const tooltipEcho = ({ text }) => matches(text,
  /<(button|a)\b[^>]*\btitle="([^"]+)"[^>]*>\s*\2\s*</gi,
  'a tooltip that repeats the button text');

const apology = ({ text }) => matches(text,
  />[^<>]*\b(Oops|Sorry|Unfortunately|We apologi[sz]e)\b[^<>]*</g,
  'apologetic microcopy');

const bidi = ({ text }) => matches(text, R('gi',
  String.raw`<(p|li|h[1-6]|td)\b([^>]*)>([^<]*)<\/\1>`),
  'Arabic and English mixed with no dir="auto" or <bdi>', (m) =>
    /[\u0600-\u06ff]/.test(m[3]) && /[A-Za-z]{2,}/.test(m[3])
    && !/\bdir=/.test(m[2]));

export const RULES_E = [
  gate('section-gap', '4sh-4', STYLE, 'Sections sit 48 px or more apart.',
    sectionGap, css('section{padding-bottom:12px}'),
    css('section{padding-bottom:96px}')),
  gate('uniform-grid', '4sd-03', STYLE,
    'Not every section is the same three-column grid.', uniformGrid,
    css('.a{grid-template-columns:repeat(3,1fr)}.b{grid-template-columns:'
      + 'repeat(3,1fr)}.c{grid-template-columns:repeat(3,1fr)}'),
    css('.a{grid-template-columns:repeat(3,1fr)}.b{grid-template-columns:'
      + '2fr 1fr}')),
  gate('nested-cards', '4sh-2', ['.html', '.tsx'], 'No card inside a card.',
    nestedCards, `<div ${CLS}card"><div ${CLS}card"><p>a</p></div></div>`,
    `<div ${CLS}card"><p>a</p></div>`),
  gate('accent-count', '4sh-43', STYLE, 'One accent colour, not several.',
    accentCount, css('a{color:#ff2d55}b{color:#22c55e}c{color:#3b82f6}'),
    css('a{color:#c9a24a}b{color:#d8b45c}')),
  gate('lazy-invert', '4sh-51', STYLE, 'No dark mode made by inverting.',
    lazyInvert, css('html.dark{filter:invert(1)}'),
    css('html.dark{color-scheme:dark}')),
  gate('mixed-greys', '4sh-53', STYLE, 'Warm and cool greys are not mixed.',
    mixedGreys, css('a{color:#8a8070}b{color:#6a7686}'),
    css('a{color:#6a7686}b{color:#8b95a3}')),
  gate('elevation-levels', '4sh-59', STYLE, 'At most three elevations.',
    elevations, css('a{box-shadow:0 1px 2px #0001}b{box-shadow:0 2px 4px '
      + '#0001}c{box-shadow:0 4px 8px #0001}d{box-shadow:0 8px 16px #0001}'),
    css('a{box-shadow:0 1px 2px #0001}b{box-shadow:0 2px 4px #0001}')),
  gate('cliche-icons', '4sh-88', STYLE, 'No cliché icons.', clicheIcons,
    '<i class="fa-floppy-disk"></i>', '<i class="icon-download"></i>'),
  gate('parallax', '4sh-109', STYLE, 'No parallax.', parallax,
    '<div class="parallax"></div>', '<div class="hero"></div>'),
  gate('modal-transition', '4sh-111', ['.css', '.html'],
    'A modal or menu eases in.', modalTransition,
    css('.modal{display:none}'),
    css('.modal{opacity:0;transition:opacity 200ms}')),
  gate('hover-only', '4sh-120', STYLE,
    'Nothing appears on hover alone.', hoverOnly,
    css('.menu:hover .sub{display:block}'),
    css('.menu:hover .sub,.menu:focus-within .sub{display:block}\n'
      + '.a:focus{outline:1px solid}')),
  gate('form-columns', '4sh-139', STYLE, 'A form has one column.',
    formColumns, css('form{display:grid;grid-template-columns:repeat(2,1fr)}'),
    css('form{display:grid;gap:16px}')),
  gate('logo-wall', '4sh-182', ['.html', '.tsx'],
    'No wall of badges or logos.', logoWall,
    `<div ${CLS}logos">${'<img src="a.svg">'.repeat(9)}</div>`,
    `<div ${CLS}logos">${'<img src="a.svg">'.repeat(4)}</div>`),
  gate('nav-case', '4sh-32', ['.html', '.tsx'],
    'One capitalisation style in the nav.', navCase,
    '<nav><a>Our Services</a><a>Contact us</a></nav>',
    '<nav><a>Our services</a><a>Contact us</a></nav>'),
  gate('icon-button', '4sh-84', ['.html', '.tsx'],
    'An icon-only button has a label.', iconButton,
    '<button><svg width="16" height="16"></svg></button>',
    '<button aria-label="Close"><svg width="16" height="16"></svg>'
      + '</button>'),
  gate('generic-errors', '4sh-123', ['.html', '.tsx'],
    'Errors say how to fix them.', genericErrors,
    '<p>Error 422</p>', '<p>That code did not match. Try again.</p>'),
  gate('long-paragraph', '4sh-144', ['.html', '.tsx'],
    'No paragraph over 150 words.', longParagraph,
    `<p>${'word '.repeat(160)}</p>`, `<p>${'word '.repeat(40)}</p>`),
  gate('blame-copy', '4sh-148', ['.html', '.tsx'],
    'An error never blames the user.', blame,
    '<p>You entered the wrong code.</p>',
    '<p>That code did not match. Try again.</p>'),
  gate('tooltip-echo', '4sh-156', ['.html', '.tsx'],
    'A tooltip adds to the button text.', tooltipEcho,
    '<button title="Save">Save</button>',
    '<button title="Save to the shared drive">Save</button>'),
  gate('apology', '4sh-158', ['.html', '.tsx'],
    'Confident microcopy, not apologetic.', apology,
    '<p>Oops, we could not load this.</p>',
    '<p>This did not load. Reload to try again.</p>'),
  gate('bidi-isolate', '4sh-146', ['.html'],
    'Mixed Arabic and English is isolated (dir="auto" or <bdi>).', bidi,
    '<p>مرحبا بك في MubinFlow اليوم</p>',
    '<p dir="auto">مرحبا بك في MubinFlow اليوم</p>'),
];
