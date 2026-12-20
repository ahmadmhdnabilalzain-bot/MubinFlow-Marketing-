// LEDGER 4tn, 4tp: every gate a register row may name, with the file it
// lives in and the test that plants its fault. `needle` is a word the
// test file must hold, so a name cannot point at a test that never
// mentions it. tools/rules-register.test.mjs checks all of it.
import { GATES as UI_GATES } from './ui-bans.mjs';
import { RULE_GATES } from './rules-gates-ui.mjs';
import { ASSET_GATES } from './rules-assets.mjs';
import { LOGO_MORE } from './logo-more-gates.mjs';
import { PROMPT_RULES } from './rules-prompt-words.mjs';
import { GATES as SEO_GATES } from './seo-geo-gates.mjs';
import { MORE as SEO_MORE } from './seo-geo-g-more.mjs';

const T = 'tools/';
const index = new Map();
const add = (id, file, test, needle = id, kind = 'text') => index
  .set(id, { id, file, test, needle, kind });

const ruleIds = new Set(RULE_GATES.map((g) => g.id));
for (const g of UI_GATES) {
  if (ruleIds.has(g.id)) {
    add(g.id, `${T}lib/rules-gates-ui.mjs`, `${T}rules-gates-ui.test.mjs`,
      'RULE_GATES');
  } else add(g.id, `${T}lib/ui-bans.mjs`, `${T}check-ui-bans.test.mjs`);
}
for (const g of ASSET_GATES) {
  add(g.id, `${T}lib/rules-assets.mjs`, `${T}rules-assets.test.mjs`,
    `'${g.id}'`, 'files');
}
add('aspect-ratio', `${T}lib/rules-assets.mjs`, `${T}rules-assets.test.mjs`,
  'ratio', 'files');
for (const g of LOGO_MORE) {
  add(g.id, `${T}lib/logo-more-gates.mjs`, `${T}logo-more-gates.test.mjs`,
    'LOGO_MORE', 'svg');
}
for (const r of PROMPT_RULES) {
  add(`prompt:${r.rule}`, `${T}lib/rules-prompt-words.mjs`,
    `${T}rules-prompt-words.test.mjs`, 'PLANTED', 'prompt');
}
for (const g of SEO_GATES) {
  add(`seo:${g.id}`, `${T}lib/seo-geo-gates.mjs`,
    `${T}seo-geo-gates.test.mjs`, 'FAULTS', 'site');
}

for (const g of SEO_MORE) {
  add(`seo-more:${g.id}`, `${T}lib/seo-geo-g-more.mjs`,
    `${T}seo-geo-more.test.mjs`, 'PLANT', 'site');
}

// Gates that live elsewhere in the repository, each with its own test.
const OTHER = [
  ['site-states', 'packages/site-check/src/bar/checks.mjs',
    `${T}site-bar-check.test.mjs`, 'statesResult'],
  ['site-pure-colour', 'packages/site-check/src/bar/checks.mjs',
    `${T}site-bar-check.test.mjs`, 'pureColourResult'],
  ['site-preloader', 'packages/site-check/src/bar/checks.mjs',
    `${T}site-bar-check.test.mjs`, 'preloaderResult'],
  ['site-overflow', 'packages/site-check/src/bar/checks.mjs',
    `${T}rules-gates-site.test.mjs`, 'overflowResult'],
  ['site-vitals', `${T}lib/site-vitals.mjs`, `${T}site-vitals.test.mjs`,
    'budgetProblems'],
  ['product-names', `${T}lib/product-names.mjs`,
    `${T}check-product-names.test.mjs`, 'planted: "MubinFlow for X"'],
  ['product-arabic-name', `${T}lib/product-names.mjs`,
    `${T}check-product-names.test.mjs`, 'translated into Arabic'],
  ['product-logo', `${T}lib/product-names.mjs`,
    `${T}check-product-names.test.mjs`, 'per-product logo'],
  ['product-self-serve', `${T}lib/product-names.mjs`,
    `${T}check-product-names.test.mjs`, 'sign-up, price or start'],
  ['product-live', `${T}lib/product-names.mjs`,
    `${T}check-product-names.test.mjs`, '4sx'],
  ['made-by-path', `${T}lib/made-by-paths.mjs`,
    `${T}made-by-paths.test.mjs`, 'madeByProblems'],
  ['judging-hold', `${T}lib/judging-hold.mjs`, `${T}judging-hold.test.mjs`,
    '4ok'],
  ['no-gemini-arabic', `${T}lib/no-gemini-arabic.mjs`,
    `${T}no-gemini-arabic.test.mjs`, 'seatProblems'],
  ['dialect-markers', `${T}lib/dialect-markers.mjs`,
    `${T}arabic-dialect.test.mjs`, 'dialectIn'],
  ['copy-gate', `${T}lib/copy-gate.mjs`, `${T}copy-gate.test.mjs`,
    'firstScreenFaults'],
  ['mistakes-register', `${T}lib/mistakes-of-agents.mjs`,
    `${T}mistakes-of-agents.test.mjs`, 'mistakeProblems'],
];
for (const [id, f, t, n] of OTHER) add(id, f, t, n, 'other');

export const GATE_INDEX = index;
