// LEDGER 4me: where Arabic may be written in code, and what each place
// is. No Arabic reaches a client without the Arabic gate, so a file
// that holds Arabic letters must be one of:
//   gated    a source the gate attests (a record is filed for it)
//   matching words the code looks for or normalises; never shown
//   sample   a sample or test input; never sent to a client
//   internal the owner's own console and tools; no client sees it
//   queued   client-facing Arabic still written in code, waiting for
//            the gate (docs/verification/arabic-gate-queue.md lists it
//            by group). The list only shrinks: a new file is refused.
// First rule that matches wins. `at` is a path prefix or a RegExp.
export const KINDS = ['gated', 'matching', 'sample', 'internal', 'queued'];

const G = (at, why) => ({ at, kind: 'gated', why });
const M = (at, why) => ({ at, kind: 'matching', why });
const S = (at, why) => ({ at, kind: 'sample', why });
const I = (at, why) => ({ at, kind: 'internal', why });
const Q = (at, group) => ({ at, kind: 'queued', group });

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
  S('tools/lib/concept-flow-kit.mjs', 'fixture builder'),
  S('tools/lib/readback-testkit.mjs', 'fixture builder'),
  S('packages/site-runtime/scripts/', 'demo pages for our own checks'),
  Q(/^packages\/(page-templates|ui-library)\//,
    'site templates and samples'),
  Q(/^packages\/proof-[a-z]+\/src\//, 'site templates and samples'),
  Q('packages/site-editor/src/', 'site templates and samples'),
  Q('packages/site-runtime/src/consent/', 'site templates and samples'),
  Q(['packages/business-kit/src/labels.ts',
    'packages/business-kit/src/forms-labels.ts',
    'packages/business-kit/src/forms-letter.ts',
    'packages/business-kit/src/forms-commercial.ts',
    'packages/brand-kit/src/guide-ar.ts',
    'packages/signup/src/invoice.ts',
    'packages/signup/src/terms-plain.ts',
    'packages/email-build/src/footer.ts'], 'printed deliverables'),
  Q(['packages/contract/src/marketing-product-client.ts',
    'packages/contract/src/marketing-product.ts', 'org/services.json',
    'org/intake/', 'org/service-chats.json',
    'packages/engine/src/marketing/expectation.ts'],
  'intake questions and options'),
  Q(['packages/engine/src/marketing/gulf-calendar-data.ts',
    'packages/field-library/src/'], 'sector, city and occasion names'),
  Q(['tools/lib/client-questions.mjs', 'tools/lib/watermark.mjs'],
    'messages the flow tools write'),
  Q(['apps/web/src/lib/notify-words.ts',
    'packages/site-deploy/src/scheduler-words.ts'],
  'notices and reminders to clients'),
  I('apps/web/src/owner/', 'the owner console: no client sees it'),
  S('tools/w-e2-scenario.mjs', 'a scenario script'),
  S('tools/social-order-scenario.mjs', 'a scenario script'),
  S('tools/lib/social-order-seams-cases.mjs', 'test cases'),
  Q('org/social-client-lines.json', 'social order lines and guide'),
  Q(['apps/web/src/app/', 'apps/web/src/components/',
    'apps/web/src/lib/pwa.ts'], 'app pages and labels (not edited here)'),
  M(['packages/copy-lint/', 'packages/arabic-gate/',
    'packages/arabic-check/', 'packages/feed-opt/',
    'packages/audio-check/', 'packages/site-audit/',
    'packages/site-look/', 'packages/ai-visibility/',
    'packages/captions/', 'packages/reader-panel/',
    'packages/media-gen/', 'packages/web-capture/',
    'packages/stranger-test/', 'packages/vector-kit/',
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
];

/** The rule that covers a repository path, or undefined. */
export const ruleOf = (file) => RULES.find((r) => [r.at].flat().some(
  (a) => (typeof a === 'string' ? file.startsWith(a) : a.test(file))));
