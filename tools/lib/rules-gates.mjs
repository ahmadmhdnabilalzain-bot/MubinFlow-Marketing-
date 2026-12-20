// LEDGER 4tn, 4tp: every gate a register row may name, with the file it
// lives in and the test that plants its fault. `needle` is a word the
// test file must hold, so a name cannot point at a test that never
// mentions it. tools/rules-register.test.mjs checks all of it.
import fs from 'node:fs';
import { GATES as UI_GATES } from './ui-bans.mjs';
import { ACTIVE_GATES } from './rules-gates-ui.mjs';
import { ASSET_GATES } from './rules-assets.mjs';
import { LOGO_MORE } from './logo-more-gates.mjs';
import { GATES as LOGO_GATES } from './logo-bans.mjs';
import { GATES as CARD_GATES } from './card-bans.mjs';
import { PROMPT_RULES } from './rules-prompt-words.mjs';
import { GATES as SEO_GATES } from './seo-geo-gates.mjs';

const T = 'tools/';
const ROOT = new URL('../../', import.meta.url);
const TESTS = fs.readdirSync(new URL('tools/', ROOT))
  .filter((f) => f.endsWith('.test.mjs')).map((f) => [`${T}${f}`,
    fs.readFileSync(new URL(`tools/${f}`, ROOT), 'utf8')]);
/** The test file that names a gate id (the ui-bans tests are several). */
const testFor = (id) => (TESTS.find(([, s]) => s.includes(`'${id}'`)
  || s.includes(`"${id}"`)) ?? [`${T}check-ui-bans.test.mjs`])[0];
const index = new Map();
const add = (id, file, test, needle = id, kind = 'text') => index
  .set(id, { id, file, test, needle, kind });

const ruleIds = new Set(ACTIVE_GATES.map((g) => g.id));
for (const g of UI_GATES) {
  if (ruleIds.has(g.id)) {
    add(g.id, `${T}lib/rules-gates-ui.mjs`, `${T}rules-gates-ui.test.mjs`,
      'RULE_GATES');
  } else add(g.id, `${T}lib/ui-bans.mjs`, testFor(g.id));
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
for (const name of Object.keys(LOGO_GATES)) {
  add(`logo:${name}`, `${T}lib/logo-bans.mjs`, `${T}logo-bans.test.mjs`,
    'logoBansGate', 'files');
}
for (const name of Object.keys(CARD_GATES)) {
  add(`card:${name}`, `${T}lib/card-bans.mjs`, `${T}card-bans.test.mjs`,
    'cardBansGate', 'files');
}
add('pre-make', `${T}lib/pre-make.mjs`, `${T}pre-make.test.mjs`, 'premake',
  'plan');
for (const r of PROMPT_RULES) {
  add(`prompt:${r.rule}`, `${T}lib/rules-prompt-words.mjs`,
    `${T}rules-prompt-words.test.mjs`, 'PLANTED', 'prompt');
}
for (const g of SEO_GATES) {
  add(`seo:${g.id}`, `${T}lib/seo-geo-gates.mjs`,
    `${T}seo-geo-gates.test.mjs`, 'FAULTS', 'site');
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
