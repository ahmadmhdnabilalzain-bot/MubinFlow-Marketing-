// LEDGER 4me: where Arabic may be written in code, and what each place
// is. No Arabic reaches a client without the Arabic gate, so a file
// that holds Arabic letters must be one of:
//   gated    a source the gate attests (a record is filed for it)
//   matching words the code looks for or normalises; never shown
//   sample   a sample or test input; never sent to a client
//   internal the owner's own console and tools; no client sees it
//   fixed    a legal name written once, the same in every text
//   queued   client-facing Arabic still written in code, waiting for
//            the gate (docs/verification/arabic-gate-queue.md lists it
//            by group). The list only shrinks: a new file is refused.
// First rule that matches wins. `at` is a path prefix or a RegExp.
export const KINDS = ['gated', 'matching', 'sample', 'internal', 'queued',
  'fixed'];

const G = (at, why) => ({ at, kind: 'gated', why });
const M = (at, why) => ({ at, kind: 'matching', why });
const S = (at, why) => ({ at, kind: 'sample', why });
const I = (at, why) => ({ at, kind: 'internal', why });
const Q = (at, group) => ({ at, kind: 'queued', group });
const F = (at, why) => ({ at, kind: 'fixed', why });

export const RULES = [
  G('org/client-arabic/', 'the store client code reads (group files)'),
  G('apps/web/src/messages/', 'the app messages and their records'),
  G('packages/domain-connect/guides/', 'the guide records'),
  G(/^packages\/domain-connect\/src\/(guide-|plain)/,
    'the domain guides, gated by their own records'),
  S(/^packages\/captions\/accuracy\//, 'accuracy references'),
  S(/^packages\/studio\/(src\/families|compositions)\//,
    'render cases'),
  S('packages/studio/src/components/pair.ts', 'render sample'),
  S(/^packages\/e2e-agency\/src\/client\.ts$/, 'made-up client'),
  S('packages/road/src/steps-start.ts', 'made-up client'),
  S('tools/lib/site-fixture.mjs', 'fixture builder'),
  S(/^tools\/lib\/seo-geo-(fixture|faults)/, 'fixture and planted faults'),
  M(/^tools\/lib\/seo-geo-(g-|util|page)/, 'SEO and GEO gate detectors'),
  M(['tools/lib/owner-terms-gate.mjs', 'tools/lib/client-ai-word.mjs',
    'packages/marketing/src/marketing/owner-terms-gate.ts',
    'packages/marketing/src/marketing/owner-terms-table.ts'],
  'owner-terms gate detectors'),
  M(['tools/lib/briefing-gate.mjs', 'tools/social-briefing-check.mjs'],
    'briefing output check detectors'),
  S('tools/lib/concept-flow-kit.mjs', 'fixture builder'),
  S('tools/lib/readback-testkit.mjs', 'fixture builder'),
  I('org/knowledge-pool.json', 'index of the pool files; no client sees it'),
  S('packages/site-runtime/scripts/', 'demo pages for our own checks'),
  // FIX-FOLLOWUPS-7: invented demo sites no client page reads (the
  // sample list is SAMPLE_FILES in tools/arabic-site-samples.test.mjs)
  M('packages/proof-clinic/src/validate.ts',
    'Arabic-Indic and Persian digits read as 0-9; no words'),
  S(/^packages\/(page-templates|proof-[a-z]+\/src)\//,
    'invented demo sites; no client page reads them (4me, '
    + 'tools/arabic-site-samples.test.mjs)'),
  S(['packages/ui-library/src/samples-ar.ts',
    'packages/ui-library/src/samples.ts',
    'packages/ui-library/src/elements/index-views/sample.ts',
    'packages/ui-library/src/elements/forms/words.ts',
    'packages/ui-library/src/elements/kit-words.ts'],
  'ui-library sample files: invented demo text no client page reads '
    + '(tools/arabic-site-samples.test.mjs)'),
  M('packages/signup/src/terms-plain.ts',
    'marker words the terms are checked for; never shown'),
  M('packages/field-library/src/',
    'activity and place words matched against licences; never shown'),
  S(['packages/host-prod/scripts/w-f2-run.ts',
    'packages/host-prod/scripts/w-mail-run.ts', 'tools/lib/logo-fixture.mjs',
    'tools/logo-live-run.mjs'], 'made-up clients in live runs'),
  I('apps/web/src/owner/', 'the owner console: no client sees it'),
  I('org/rules-register.json', 'rule register quoting pack lines'),
  I(['tools/lib/ui-bans-rules-c.mjs', 'tools/lib/ui-bans-rules-d.mjs',
    'tools/lib/ui-bans-rules-e.mjs'], 'detector patterns, not copy'),
  S('tools/w-e2-scenario.mjs', 'a scenario script'),
  S('tools/social-order-scenario.mjs', 'a scenario script'),
  S('tools/lib/social-order-seams-cases.mjs', 'test cases'),
  F('packages/signup/src/issuer.ts',
    'the Arabic trade name of the issuer is a legal name (4vk)'),
  M(/^tools\/(arabic-check|arabic-tools|lib\/arabic-tools)/,
    'checker rules, allow list and cleared findings; never shown'),
  M(['packages/worker-service/src/ads-number-words.ts',
    'packages/worker-service/src/ads-reply-rules.ts'],
  'words the ads reply rules read; never shown'),
  S(['packages/site-blog/scripts/proof.ts',
    'packages/site-booking/live/run.ts',
    'packages/site-shop/scripts/live-run.ts', 'tools/social-film-live.mjs',
    'tools/lib/social-genfilm-cases.mjs'], 'made-up clients in live runs'),
  M('packages/site-shop/src/card-guard.ts',
    'Arabic-Indic digits read as 0-9 before the card check; no words'),
  I('apps/web/src/app/gallery/',
    'a development page: a 404 in a production build'),
  I('apps/web/src/app/owner/', 'the owner console behind requireOwner'),
  F(['apps/web/src/components/lang-switch.tsx',
    'apps/web/src/components/app/language-switch.tsx'],
  'the name of a language in its own script, the same in every text'),
  M(['packages/copy-lint/', 'packages/arabic-gate/',
    'packages/arabic-check/', 'packages/feed-opt/',
    'packages/audio-check/', 'packages/site-audit/',
    'packages/site-look/', 'packages/ai-visibility/',
    'packages/captions/', 'packages/reader-panel/',
    'packages/media-gen/', 'packages/web-capture/',
    'packages/stranger-test/', 'packages/vector-kit/',
    'packages/particle-form/',
    'packages/rival-find/', 'packages/ig-study/',
    'packages/shop-read/', 'packages/edit/',
    'packages/delivery-profiles/', 'packages/piece-make/',
    'packages/topics/', 'packages/site-check/',
    'packages/business-kit/src/', 'tools/lib/ambition-gate.mjs',
    'tools/lib/read-back.mjs', 'tools/lib/read-back-facts.mjs',
    'tools/lib/product-names.mjs', 'org/product-names.json',
    'tools/lib/brief-arabic.mjs',
    'tools/no-hosting-scan.mjs'],
  'lexicons, detectors, normalisers and shaping code'),
  M(['packages/engine/src/marketing/',
    'packages/marketing/src/marketing/services/concept-chat.ts'],
  'lexicons and detectors'),
  M(['packages/contract/src/marketing-art-',
    'packages/contract/src/marketing-product-card',
    'packages/contract/src/marketing-hidden-names',
    'packages/contract/src/marketing-fields-b5',
    'packages/contract/src/marketing-cd-count',
    'packages/contract/src/marketing-product-review',
    'packages/contract/src/marketing-promises',
    'packages/contract/src/marketing-attention-lists',
    'packages/connect-meta/src/dm-ops.ts',
    'packages/intake-reader/src/fields.ts',
    'packages/intake-reader/src/order.ts', 'org/copy-gate.json',
    'packages/e2e-agency/src/gate.ts',
    'packages/e2e-agency/src/recorded.ts',
    'packages/motion-html/src/tokens.ts',
    'packages/email-build/src/check.ts', 'packages/signup/src/pdf.ts',
    'packages/brand-kit/src/checks.ts',
    'packages/brand-kit/src/guide-pages2.ts',
    'packages/studio/src/prepare.ts', 'packages/studio/src/runtime.ts',
    'packages/studio/kit/words.ts',
    'packages/studio/src/components/counter.ts',
    'packages/studio/src/families/graphics/chartkit.ts',
    'packages/marketing/src/marketing/services/gate-arabic.ts',
    'packages/marketing/src/marketing/services/intake-',
    'packages/marketing/src/marketing/services/toolhost-recommend.ts',
    'packages/marketing/src/marketing/services/survey-map.ts',
    'apps/web/src/client/figures.ts', 'apps/web/src/lib/change-rules.ts',
    'apps/web/src/server/data/mine-brief.ts'], 'detectors and word lists'),
  // FIX-INTEG-2: the files left over from the first scan, one reason each
  M('packages/asset-pipe/src/msdf-atlas.ts',
    'the Arabic letters the glyph atlas is cut for; never shown'),
  M('packages/marketing/src/marketing/services/combo-chat.ts',
    'price and ask words the combo chat looks for; never shown'),
  M('packages/social-templates/src/trend.ts',
    'honorific titles the trend check looks for; never shown'),
  M('packages/site-runtime/src/web-b/ar/claims.ts',
    'words the AR notes must not contain; matched, never shown'),
  S(['packages/layer-stack/live/run.ts', 'packages/lottie-kit/live/run.ts',
    'packages/text-presets/scripts/prove.ts'],
  'proof runs with made-up sample words'),
  S('packages/ui-micro/src/specs-demo.ts',
    'gallery demo content of our own; the control words are gated'),
  // the night merges (FIX-INTEG-1): ads, site kits, the Arabic tools
  // FIX-GREEN-2: sample and test cases, and one generated catalogue
  S('tools/lib/social-film-cases.mjs', 'test cases for the film checks'),
  S('tools/lib/social-motion-steps-cases.mjs',
    'test cases for the motion steps; a word to write on'),
  S('tools/lib/social-design-cases.mjs',
    'test cases for the design step; scripted writer, never sent'),
  S('tools/live/web-blocks/fixtures.mjs', 'fixtures of a live run'),
  S('tools/seat-sees-social-live.mjs', 'made-up client in a live run'),
  S('org/web-blocks.json',
    'generated catalogue; its one Arabic is the particle block sample '
    + 'word (a test holds it to that)'),
  M('packages/site-runtime/src/fx/micro-tactile/scrub.ts',
    'Arabic-Indic digits the number scrub reads and writes; no words'),
  S('packages/site-runtime/src/fx/webcam-grid/page-entry.ts',
    'lab page for our own browser test; never sent to a client'),
];

/** The rule that covers a repository path, or undefined. */
export const ruleOf = (file) => RULES.find((r) => [r.at].flat().some(
  (a) => (typeof a === 'string' ? file.startsWith(a) : a.test(file))));
