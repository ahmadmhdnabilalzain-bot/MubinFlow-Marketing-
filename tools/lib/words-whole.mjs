// The cuts that stay (LEDGER 5dp): read by tools/words-whole-tools.test.mjs. A
// row names what is cut and who reads it. No seat's, person's or client's
// words are on this list.
const log = 'a program\'s log tail, no one\'s words; the run\'s operator';
const rows = (who, files) => files.map((file) => ({ file, who }));

export const CUTS = [
  ...rows(log, ['bed-duck', 'bed-measure', 'captions-loudness',
    'captions-run', 'claude-ask', 'door-ab-run', 'floor-preflight',
    'frame-measure', 'guide-audit', 'preview-capture-probe', 'second-read',
    'visit/agent/failed', 'visit/agent/main', 'web-bake-blocks']
    .map((f) => `lib/${f}.mjs`)),
  ...rows(log, ['claude-seat.mjs', 'host-smoke.mjs', 'scope-alert-run.mjs',
    'social-briefing-ask.mjs']),
  ...rows('a site-guard fault: the place of a cut text on a page; the '
    + 'builder, who holds the page', ['lib/site-guard.mjs']),
  ...rows('the provider\'s maximum input; the reranking model',
    ['lib/rerank-client.mjs']),
  ...rows('page elements, not words; the layout probe',
    ['lib/probe-dom.mjs']),
  ...rows('the provider\'s maximum input; the embedding model',
    ['lib/retrieval-corpus.mjs']),
  ...rows('a one-line card of a file the seat then opens whole; the seat '
    + 'choosing it', ['lib/interaction-index.mjs', 'lib/study-lines.mjs']),
  ...rows('a list of search hits, not words; the pool audit',
    ['lib/pool-audit.mjs']),
  ...rows('a sample of a public web page, not anyone here; the rival scan',
    ['lib/rival-scan.mjs', 'social-study-collect.mjs', 'social-study-ig.mjs',
      'social-study-probe.mjs', 'social-study-tt.mjs']),
  ...rows('a live or proof script\'s console print; the person running it',
    ['converge-replay.mjs', 'film-long-proof.mjs', 'genfilm-proof-b.mjs',
      'prompt-door-make-scenario.mjs', 'prompt-door-scenario.mjs',
      'prompt-pair-scenario.mjs', 'rule-hunt-words-find.mjs',
      'social-3d-live.mjs', 'social-design-live.mjs',
      'social-doors-live.mjs', 'social-film-board.mjs',
      'social-order-live.mjs', 'social-video-live.mjs',
      'web-blocks-live.mjs', 'web-orders-live.mjs',
      'web-reach-bake-live.mjs', 'visual-recapture.mjs']),
  ...rows('an art script\'s HTTP error; the person running it',
    ['app-art.mjs', 'card-art.mjs', 'effects-imagery.mjs',
      'template-art.mjs', 'social-study-read.mjs']),
  ...rows('the search query, not the ask itself; the retrieval model',
    ['lib/picked-pages.mjs']),
  ...rows('the last folders of a path, not words; the fit report',
    ['lib/picture-fit.mjs']),
  ...rows('test helpers: a fake seat and a test run\'s log; a developer',
    ['lib/gen-loop-fake.mjs', 'lib/script-test.mjs']),
  // stored shapes that refuse a longer field (packages/contract): raising
  // one is a contract change
  ...rows('the client dossier holds say 4000, notes 400, name 200; a '
    + 'seat reading the profile', ['lib/client-dossier-acts.mjs',
      'lib/order-profile.mjs', 'lib/document-sheet.mjs']),
  ...rows('a lesson holds evidence 160, the comment stays whole; a seat '
    + 'reading lessons', ['lib/app-lessons.mjs']),
  ...rows('a verdict holds a reason of 300; the reviewer\'s points stay '
    + 'whole beside it', ['lib/page-review-verdict.mjs']),
  ...rows('an Arabic tool finding holds a message of 300; the seat that '
    + 'holds the text', ['lib/arabic-tools-tier.mjs']),
  ...rows('a council record field and a core lookup key; the retrieval',
    ['lib/visual-flow-council.mjs']),
  ...rows('a quote that points at a line of the document the maker holds; '
    + 'the maker', ['lib/concept-whole-offer.mjs']),
  ...rows('a line picked out of a scraped page or a ledger of our own; '
    + 'the seat that reads the study, the person running the exam',
    ['lib/leaders-parse.mjs', 'lib/leaders-study.mjs',
      'lib/pool-exam-run.mjs']),
  ...rows('the first words of a search query, not anyone\'s ask; the '
    + 'search', ['lib/concept-rivals.mjs']),
  ...rows('a view of a filed document that says what is left out; the '
    + 'client on the order page', ['lib/site-client.mjs']),
  ...rows('a test\'s error tail; a developer',
    ['lib/site-ruled-order-testkit.mjs']),
  ...rows('test data: a page\'s meta description; a search engine',
    ['lib/site-standins-testkit.mjs', 'lib/site-build-fixture.mjs']),
];
