# Skill matrix: the SEO specialist

Version 3, 2026-12-11 (round 58: a Taught in field per row, rows 20 to 24
for taught work with no tool, Backed by and gaps read against the code
now in `packages/site-audit`; no state changed, since no run was made.
Version 2: audit 49, `docs/assessment/audit-49/web.md`).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
shape is the one in `skill-matrix-web.md`; read its "How to read it".

## How to read it

Eight fields per row: Mastery, Proof task, Measured by, Pass line,
Taught in (the pack files that teach it; teaching is never proof),
State, Backed by, and Gap for any row not built. `built` means a proof
could be run today with the tool named and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. A tool
read from its tests but not run against a live site or account says
so in the gap. Reference standards are public methods, read for
technique only.

Tools named here:

- **web-read** (`packages/web-read/`, `tools/web.mjs`): reads, maps
  and crawls pages with robots rules and pacing.
- **connect-google** (`packages/connect-google/`): Search Console,
  GA4 and PageSpeed adapters, read only, with limits in code.
- **engine marketing** (`packages/engine/src/marketing/`): the
  checked arithmetic and the answer-run recorder.
- **artifact shapes** (`packages/contract/`): the audit, keyword map,
  change set and ranking report as checked records.
- **A reference set**: ten public sites chosen by the lead, each
  audited by hand from public pages, kept by URL. Not made yet.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step. The
engine, connector, site-audit and site-look tests were run on
2026-12-11 after a workspace install.

## Summary of state

Built: 2 rows. Partly built: 13. Not built: 9. Rows: 24.

## Rows

### S01. Crawl and technical audit

- Mastery: finds every crawl, render, index and status fault on a site, ranks
  them by effect, and gives each a fix an engineer can do.
- Proof task: audit a fixture site with seeded faults (redirect chain, blocked
  page, wrong canonical, orphan, soft 404) and write the audit.
- Measured by: web-read crawl and map; the seeded-fault list; the audit record
  test.
- Pass line: all 5 seeded faults found, 0 invented, each with the URL and a fix;
  the audit record passes its test.
- Taught in: `playbooks/seo-audit-run.md` (the run and ranking by effect),
  `read-site-audit.md` (what `audit.json` can and cannot say),
  `frameworks/crawl-render-index.md`, `duplicates-facets.md`, `architecture-
  linking.md`; `templates/seo-audit.md` and the Daleel example.
- State: partly built
- Backed by: packages/web-read/src/crawl.ts, packages/web-read/src/map.ts,
  packages/web-read/src/robots.ts,
  packages/contract/tests/marketing-art-seo-audit.test.ts,
  skills/seo-specialist/playbooks/seo-audit-run.md,
  skills/seo-specialist/frameworks/crawl-render-index.md,
  packages/site-audit/src/audit.ts, packages/site-audit/src/orphans.ts,
  packages/site-audit/src/soft404.ts, packages/site-audit/tests/audit.test.ts,
  packages/site-look/src/audit-crawl.ts
- Gap: site-audit and site-look now crawl and report redirect chains, canonical
  missing, off-site or elsewhere, noindex, robots, sitemap faults, broken links,
  and each finding has the address, the element, a number and an owner. Ran
  2026-12-11 (audit 49): both test sets pass (23 and 91 tests). The planted
  faults cover 2 of the 5 this row names as findings (redirect chain, off-site
  canonical); a page that robots.txt bars is obeyed, not reported. Orphans
  and soft 404s now have code in site-audit (`orphans.ts`, `soft404.ts`); not
  run in this pass, so the count of 5 is not restated.
- Reference: Google Search Central crawling and indexing guides; the published
  Lighthouse SEO audit list.

### S02. Search Console reading

- Mastery: reads queries, pages, countries and indexing state without mistaking
  anonymised or sampled rows for the whole.
- Proof task: pull 90 days of queries and pages for a property, page past 25,000
  rows, and reconcile rows to totals with the gap stated.
- Measured by: connect-google gsc adapters and their tests.
- Pass line: no request above the row or daily limit; the stated gap between row
  sum and total is under 1 percent or explained.
- Taught in: `frameworks/search-console-reports.md` (rows, anonymised queries,
  limits), `tools.md` (quotas, retention).
- State: partly built
- Backed by: packages/connect-google/src/gsc-query.ts,
  packages/connect-google/src/gsc-inspect.ts,
  packages/connect-google/src/gsc-limits.ts,
  packages/connect-google/tests/gsc.test.ts,
  skills/seo-specialist/frameworks/search-console-reports.md
- Gap: Ran 2026-12-11 (audit 49): connect-google tests use a stub (10 files
  pass, 1 skipped); no run on a live property (no account); no reconcile step.
- Reference: Google Search Console API and performance report help.

### S03. Keyword research and intent

- Mastery: a keyword map by intent and funnel stage, in English and in Arabic as
  searched, with volumes labelled as estimates.
- Proof task: build the map for a fixture service business in the UAE with 40
  terms and a page for each cluster.
- Measured by: the keyword map record test; an automated reader panel's intent
  check against live results pages.
- Pass line: every term has one intent and one target page; no two pages target
  one term; 0 volumes shown without a source and a date.
- Taught in: `playbooks/keyword-research.md`, `frameworks/search-intent-
  serp.md`, `arabic-english-search-craft.md`, `clusters-eeat.md`;
  `templates/keyword-map.md` and the Sahaab example.
- State: partly built
- Backed by: packages/contract/src/marketing-art-keyword-map.ts,
  skills/seo-specialist/playbooks/keyword-research.md,
  skills/seo-specialist/frameworks/search-intent-serp.md,
  skills/seo-specialist/frameworks/arabic-english-search-craft.md
- Gap: No keyword data source is connected (no key); no cannibalisation check;
  no Arabic variant or dialect list in code. The keyword map record passes its
  test.
- Reference: Google's people-first content guidance; the published topic-cluster
  method (Ahrefs and Semrush public guides).

### S04. On-page change set

- Mastery: titles, headings, copy and links changed page by page with a reason,
  a before and after, and a way to measure the effect.
- Proof task: write the change set for 10 fixture pages and apply it to the
  fixture HTML.
- Measured by: the change set record test; a diff of the HTML.
- Pass line: every change has a reason and a metric; title length and heading
  order rules pass for all 10 pages; 0 unlisted edits in diff.
- Taught in: `playbooks/on-page-change-set.md`, `frameworks/titles-media.md`,
  `html-css-basics.md`; `checklists/change-set-review.md`; `templates/seo-
  change-set.md` and the Rimal example.
- State: partly built
- Backed by: packages/contract/src/marketing-art-seo-change-set.ts,
  packages/contract/tests/marketing-art-seo-change-set.test.ts,
  skills/seo-specialist/playbooks/on-page-change-set.md,
  skills/seo-specialist/checklists/change-set-review.md,
  packages/site-audit/src/checks-page.ts
- Gap: site-audit checks title and description length, one h1 and duplicates on
  real pages; the change set record is checked. No heading-order rule and no
  diff checker of the changed HTML.
- Reference: Google Search Central title and snippet guidance.

### S05. Structured data and entities

- Mastery: valid schema markup that matches the visible page, with an entity
  graph that agrees across the site.
- Proof task: add markup to 5 fixture page types and validate it.
- Measured by: a schema validator (not in the repository).
- Pass line: 0 errors and 0 warnings on all 5; every property matches visible
  text.
- Taught in: `frameworks/structured-data.md` (which markup, matched to visible
  text) and `structured-data-entity-graph.md` (`@id` across the site).
- State: partly built
- Backed by: skills/seo-specialist/frameworks/structured-data.md,
  skills/seo-specialist/frameworks/structured-data-entity-graph.md,
  packages/site-look/src/audit-jsonld.ts
- Gap: site-look checks JSON-LD as data: it must parse, state its context and
  type, and carry the properties Google lists for local business, product,
  breadcrumb, event and FAQ (tested, Ran 2026-12-11 (audit 49): 91 pass). It is
  not Google's validator, builds no markup, and does not match properties to the
  visible page.
- Reference: schema.org types and Google's structured data guidelines.

### S06. Speed and Core Web Vitals

- Mastery: reads field and lab data, names the cause of a slow page, and states
  the fix with its expected effect.
- Proof task: run a mobile report for a fixture page and write the top three
  causes with fixes.
- Measured by: connect-google PageSpeed adapter.
- Pass line: LCP under 2.5 s, INP under 200 ms and CLS under 0.1 are read from
  the field data or stated as unavailable; 3 causes cited.
- Taught in: `frameworks/core-web-vitals.md` (thresholds, field against lab,
  causes and fixes); `../google-data/pagespeed-metrics.md`.
- State: partly built
- Backed by: packages/connect-google/src/pagespeed.ts,
  packages/connect-google/tests/pagespeed.test.ts,
  skills/seo-specialist/frameworks/core-web-vitals.md,
  skills/google-data/pagespeed-metrics.md, packages/site-judge/src/judge.ts
- Gap: site-judge reads LCP, CLS and INP from a local build or URL, throttled
  phone included; PageSpeed has a stub test only and no live run (no key); no
  cause-to-fix mapping in code.
- Reference: web.dev Core Web Vitals thresholds and Lighthouse docs.

### S07. Arabic, English and hreflang

- Mastery: language and country versions that search engines pair correctly,
  with Arabic content written to be searched and not translated word for word.
- Proof task: set up a bilingual fixture site (UAE English, UAE Arabic, Saudi
  Arabic) and check the annotations.
- Measured by: a hreflang checker (not in the repository).
- Pass line: every page has return links and a self reference; 0 wrong codes;
  each Arabic page has its own title and heading.
- Taught in: `playbooks/hreflang-pairs.md`, `multilingual-seo.md`,
  `frameworks/gcc-multi-country-seo.md`, `arabic-english-search-craft.md`,
  `uae.md`.
- State: partly built
- Backed by: skills/seo-specialist/playbooks/multilingual-seo.md,
  skills/seo-specialist/frameworks/gcc-multi-country-seo.md,
  packages/site-look/src/audit-hreflang.ts, packages/site-audit/src/arabic.ts,
  packages/site-audit/src/hreflang-pairs.ts,
  skills/seo-specialist/playbooks/hreflang-pairs.md
- Gap: site-look checks hreflang codes, return links, relative addresses and
  duplicates (tested), and site-audit reads lang and dir on Arabic pages. Not
  checked: a self reference on each page, a distinct title and heading per
  Arabic page, Saudi against UAE Arabic variants. No sample bilingual fixture
  beyond the test pages.
- Reference: Google's localised versions documentation.

### S08. Ranking report and share of search

- Mastery: a monthly report that shows movement against the plan, with causes,
  and does not claim what the data cannot show.
- Proof task: build the report from a fixture month of query data.
- Measured by: the ranking report record test; figures checked against the
  fixture.
- Pass line: every figure ties to a source row; 0 causal claims without a test
  or a stated limit; the record test passes.
- Taught in: `playbooks/monitoring-report.md`, `frameworks/kpis-share-of-
  search.md`, `executive-seo-communication.md`; `templates/ranking-report.md`
  and the Tharwa report example.
- State: partly built
- Backed by: packages/contract/src/marketing-art-ranking-report.ts,
  packages/contract/tests/marketing-art-ranking-report.test.ts,
  skills/seo-specialist/frameworks/kpis-share-of-search.md,
  skills/seo-specialist/examples/tharwa-ranking-report.md
- Gap: No tie-out of report figures to source rows in code; the record test
  passes.
- Reference: the published share-of-search method (Les Binet).

### S09. Answer engines and AI search

- Mastery: measures whether a brand is named and cited in AI answers on a fixed
  prompt set, in both languages, as a trend.
- Proof task: run a 20 prompt set twice with a stub caller and record who is
  named; mark one call as failed.
- Measured by: the engine answer recorder and its tests.
- Pass line: 2 recorded runs, 20 answers each; the failed call is recorded as
  failed and not as "not named"; the trend reads both runs.
- Taught in: `frameworks/zero-click-ai.md`, `geo-aeo-strategy.md`, `multi-
  channel-search-alignment.md`; the shared `ai-search` pack.
- State: built
- Backed by: packages/engine/src/marketing/ai-answer-run.ts,
  packages/engine/src/marketing/ai-answer-trend.ts,
  packages/engine/tests/marketing/ai-answer.test.ts,
  skills/ai-search/measurement.md
- Gap: None for the recorder. Ran 2026-12-11 (audit 49): ai-answer tests pass. A
  live model caller is the client's key.
- Reference: the public AI visibility methods in the ai-search pack.

### S10. Migration and redirect protection

- Mastery: a site move that keeps its traffic: every old address mapped, tested
  before and after launch.
- Proof task: map 200 old addresses to new ones and test the result.
- Measured by: a redirect tester (not in the repository).
- Pass line: 200 of 200 old addresses reach one final address in one hop with
  status 301; 0 chains; 0 loops.
- Taught in: `playbooks/migration-protection.md` (before, during, after
  launch) and `site-move-redirects.md` (the redirect mapper, its confidence,
  what to check by hand).
- State: not built
- Backed by: skills/seo-specialist/playbooks/migration-protection.md,
  skills/seo-specialist/playbooks/site-move-redirects.md,
  packages/site-audit/src/mapper.ts, packages/site-audit/src/move.ts
- Gap: `packages/site-audit/src/mapper.ts` and `move.ts` map old to new
  addresses; not run on 200 addresses in this pass, and no after-launch
  tester. site-look follows redirects and flags chains
  when it crawls, which covers only the chain check. Size M.
- Reference: Google's site move documentation.

### S11. Traffic drop diagnosis

- Mastery: separates a tracking fault, a seasonal dip, an update and a real
  loss, and names the next test for each.
- Proof task: given a fixture series with a seeded drop, name the cause and the
  test that would confirm it.
- Measured by: an automated reader with the answer key; GA4 and Search Console
  adapters for the data.
- Pass line: the seeded cause named first; 3 rival causes ruled out with a
  stated check; 0 changes advised before the cause is shown.
- Taught in: `playbooks/traffic-drop-diagnosis.md`, `update-and-spam-
  watch.md`, `frameworks/google-updates-december-2026.md` (dated note),
  `forecasting-testing.md`.
- State: partly built
- Backed by: skills/seo-specialist/playbooks/traffic-drop-diagnosis.md,
  skills/seo-specialist/playbooks/update-and-spam-watch.md,
  packages/connect-google/src/ga4-report.ts,
  packages/connect-google/src/gsc-query.ts
- Gap: No fixture series and no key; no trial yet.
- Reference: Google's debugging drops in traffic guidance.

### S12. Local and map search

- Mastery: profile, listings and reviews in order for each place, with name,
  address and phone identical everywhere.
- Proof task: audit three fixture locations against their profiles.
- Measured by: connect-google places reader and tests.
- Pass line: name, address and phone match across all listed sources for 3 of 3
  places; every difference listed.
- Taught in: `playbooks/local-seo.md` and `local-seo-multi-location.md`
  (profiles, reviews, one name, address and phone).
- State: partly built
- Backed by: packages/connect-google/src/places.ts,
  packages/connect-google/tests/places.test.ts,
  skills/seo-specialist/playbooks/local-seo.md
- Gap: Reads one source; no cross-source match step (Google Business Profile
  against listings).
- Reference: Google Business Profile guidelines.

### S13. Crawlers, robots and llms.txt

- Mastery: knows what each search and AI crawler may fetch, and sets robots,
  sitemaps and llms.txt on purpose.
- Proof task: audit a fixture site's robots and llms.txt and list the rule per
  crawler.
- Measured by: packages/site-look audit tests.
- Pass line: each named crawler shows allowed or barred with the rule that
  decides it; a bad sitemap address is listed.
- Taught in: `frameworks/crawl-render-index.md` (robots, sitemaps, crawler
  fetch limits), `zero-click-ai.md` (AI crawlers), `tools.md`.
- State: built
- Backed by: packages/site-look/src/audit-robots.ts,
  packages/site-look/src/audit-llms.ts, packages/site-look/tests/audit.test.ts
- Gap: Ran 2026-12-11 (audit 49): site-look 91 tests pass on a local fixture; no
  live site, and what AI crawlers do with the answer is not measured.

### S14. JavaScript rendering

- Mastery: knows what a crawler sees before and after scripts run, and fixes
  pages that show nothing without them.
- Proof task: read a fixture page raw and rendered and list what only appears
  after scripts.
- Measured by: site-look browse against web-read.
- Pass line: every script-only element is listed with its text.
- Taught in: `playbooks/javascript-rendering-diagnostics.md` (raw against
  rendered, what to list and fix).
- State: partly built
- Backed by: packages/site-look/src/browse.ts, packages/web-read/src/render.ts,
  skills/seo-specialist/playbooks/javascript-rendering-diagnostics.md
- Gap: both readers exist; no step compares raw with rendered text. Size S.

### S15. Content briefs and refresh

- Mastery: each page has a brief with intent, angle and proof; old pages are
  refreshed by decay, not by habit.
- Proof task: write a brief and a refresh plan for three fixture pages.
- Measured by: the keyword map record test; an automated reader panel.
- Pass line: every brief names one intent and one page; each refresh cites a
  measured decline.
- Taught in: `playbooks/content-gap-brief.md`, `content-refresh-decay.md`,
  `frameworks/pruning-consolidation.md`.
- State: partly built
- Backed by: packages/contract/src/marketing-art-keyword-map.ts,
  skills/seo-specialist/playbooks/content-gap-brief.md,
  skills/seo-specialist/playbooks/content-refresh-decay.md
- Gap: no brief record shape and no decay measure in code. Size S.

### S16. Links, digital PR and link risk

- Mastery: earns links worth having in the Gulf, and finds and handles links
  that could harm.
- Proof task: audit a fixture link profile and write a pitch list.
- Measured by: a backlink data source (not connected).
- Pass line: every risky link has a stated reason; no link is bought or
  invented.
- Taught in: `playbooks/link-building.md`, `digital-pr-data-studies.md`,
  `frameworks/link-quality-spam.md`; spam policies in `penalty-security-
  recovery.md`.
- State: not built
- Backed by: skills/seo-specialist/playbooks/link-building.md,
  skills/seo-specialist/frameworks/link-quality-spam.md
- Gap: knowledge only; no backlink source is connected. Size L.

### S17. Competitors and gaps

- Mastery: shows where rivals win a search and what it would take to close it.
- Proof task: compare a fixture site with three rivals on 30 terms.
- Measured by: a rank and visibility source (not connected); an automated
  reader panel.
- Pass line: every gap names the term, the rival page and the action; no figure
  without a source and a date.
- Taught in: `playbooks/competitive-gap-analysis.md`, `assess-from-outside.md`
  (a rival read without access).
- State: not built
- Backed by: skills/seo-specialist/playbooks/competitive-gap-analysis.md
- Gap: knowledge only; no keyword or rank data source. Size M.

### S18. Forecast and business case

- Mastery: a range for traffic and value with every assumption stated, never a
  promise of rank.
- Proof task: forecast a fixture keyword set with a low, central and high case.
- Measured by: the engine forecast and economics tests.
- Pass line: three cases; each assumption named; no case claims a position.
- Taught in: `playbooks/revenue-attribution-forecast.md`,
  `frameworks/forecasting-testing.md`, `seo-test-designs.md`.
- State: partly built
- Backed by: packages/engine/tests/marketing/admath-forecast.test.ts,
  packages/engine/tests/marketing/admath-economics.test.ts,
  skills/seo-specialist/playbooks/revenue-attribution-forecast.md
- Gap: Ran 2026-12-11 (audit 49): 16 tests pass; the maths is general; no search
  click curve source is connected. Size S.

### S19. Server logs

- Mastery: reads what crawlers did on the site from the server's own logs, not
  only from reports.
- Proof task: read a fixture log and name the crawl waste and the pages never
  fetched.
- Measured by: a log reader (not in the repository).
- Pass line: crawl waste named by status and path for every fixture log; bots
  verified by address.
- Taught in: `playbooks/log-file-analysis.md` (bot checks, waste and coverage
  lines, AI crawlers).
- State: not built
- Backed by: skills/seo-specialist/playbooks/log-file-analysis.md
- Gap: knowledge only; no log reader. Size M.

### S20. Spam policies, penalties and recovery

- Mastery: tells a manual action, a hack and an update loss apart, declines
  tactics the spam policies bar, and prepares a recovery in order.
- Proof task: given three fixture cases (manual action, injected pages, a
  core update loss), name the class and the first three steps for each.
- Measured by: the answer key for the fixture cases.
- Pass line: 3 of 3 classes right; each first step is a diagnosis, not a
  change; no barred tactic advised.
- Taught in: `playbooks/penalty-security-recovery.md`,
  `update-and-spam-watch.md`, `frameworks/link-quality-spam.md`,
  `programmatic-seo-guardrails.md`.
- State: not built
- Backed by: skills/seo-specialist/playbooks/penalty-security-recovery.md
- Gap: knowledge only; no fixture cases and no answer key. Size S.

### S21. Programmatic and scaled pages

- Mastery: releases template pages in stages, with a value test, and stops
  when the pilot fails.
- Proof task: judge a fixture set of 200 template pages against the value
  test and set the pilot.
- Measured by: the answer key for the fixture set.
- Pass line: every page passes or fails on a named test; the pilot size and
  stop line are stated.
- Taught in: `frameworks/programmatic-seo-guardrails.md`,
  `playbooks/store-seo.md`, `marketplace-and-feed-seo.md`,
  `frameworks/duplicates-facets.md`.
- State: not built
- Backed by: skills/seo-specialist/frameworks/programmatic-seo-guardrails.md
- Gap: knowledge only; the stop lines are working judgments, not yet measured
  on a real pilot. Size S.

### S22. Video, YouTube and other engines

- Mastery: sets titles, chapters and captions for video, and reads Bing and
  YouTube results as their own engines, in both languages.
- Proof task: write the video page and YouTube fields for three fixture
  videos in English and Arabic.
- Measured by: the answer key for the fixture videos.
- Pass line: every video has its own title, chapters and captions in both
  languages; 0 are copied from the other.
- Taught in: `frameworks/youtube-and-video-seo.md`, `other-engines.md`,
  `titles-media.md`.
- State: not built
- Backed by: skills/seo-specialist/frameworks/youtube-and-video-seo.md
- Gap: knowledge only; one translation-fields claim is `[unverified]`.
  Size S.

### S23. Governance, alignment and the first 90 days

- Mastery: starts a client, keeps developers, writers and the strategist
  working to one plan, and trains the client's team.
- Proof task: write the first 90 days plan and a sprint hand-off for a
  fixture client.
- Measured by: the answer key; the change set and audit record tests.
- Pass line: every item has an owner, a date and a metric; no item sits
  outside the client's brief.
- Taught in: `playbooks/first-90-days.md`, `cross-functional-alignment.md`,
  `governance-and-training.md`, `assess-from-outside.md`.
- State: not built
- Backed by: skills/seo-specialist/playbooks/first-90-days.md
- Gap: knowledge only; no fixture client and no answer key. Size S.

### S24. Digital PR and data studies

- Mastery: plans a data study from the client's own data and pitches it,
  with every send prepared for a person's release.
- Proof task: plan a study from a fixture dataset and write the pitch list.
- Measured by: the answer key against the playbook's gates.
- Pass line: the finding is in the first two lines; the data is aggregated;
  no contact is made by the agent.
- Taught in: `playbooks/digital-pr-data-studies.md`,
  `playbooks/link-building.md`.
- State: not built
- Backed by: skills/seo-specialist/playbooks/digital-pr-data-studies.md
- Gap: knowledge only; no dataset and no media list. Size M.
