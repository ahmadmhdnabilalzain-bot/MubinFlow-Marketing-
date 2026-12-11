# Skill matrix: the SEO specialist

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). The
shape is the one in `skill-matrix-web.md`; read its "How to read it".

## How to read it

Seven fields per row: Mastery, Proof task, Measured by, Pass line,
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
engine and connector tests were read, not run, in the sandbox that
wrote this file (no dependencies installed); the lead re-runs them.

## Summary of state

Built: 1 row. Partly built: 8. Not built: 3. Rows: 12.

## Rows

### S01. Crawl and technical audit

- Mastery: finds every crawl, render, index and status fault on a
  site, ranks them by effect, and gives each a fix an engineer can do.
- Proof task: audit a fixture site with seeded faults (redirect chain,
  blocked page, wrong canonical, orphan, soft 404) and write the audit.
- Measured by: web-read crawl and map; the seeded-fault list; the
  audit record test.
- Pass line: all 5 seeded faults found, 0 invented, each with the URL
  and a fix; the audit record passes its test.
- State: partly built
- Backed by: packages/web-read/src/crawl.ts,
  packages/web-read/src/map.ts, packages/web-read/src/robots.ts,
  packages/contract/tests/marketing-art-seo-audit.test.ts,
  skills/seo-specialist/playbooks/seo-audit-run.md,
  skills/seo-specialist/frameworks/crawl-render-index.md
- Gap: the crawler lists pages and robots rules; it checks no canonical,
  redirect chain, orphan or soft 404, and no seeded fixture exists.
- Reference: Google Search Central crawling and indexing guides; the
  published Lighthouse SEO audit list.

### S02. Search Console reading

- Mastery: reads queries, pages, countries and indexing state without
  mistaking anonymised or sampled rows for the whole.
- Proof task: pull 90 days of queries and pages for a property, page
  past 25,000 rows, and reconcile rows to totals with the gap stated.
- Measured by: connect-google gsc adapters and their tests.
- Pass line: no request above the row or daily limit; the stated gap
  between row sum and total is under 1 percent or explained.
- State: partly built
- Backed by: packages/connect-google/src/gsc-query.ts,
  packages/connect-google/src/gsc-inspect.ts,
  packages/connect-google/src/gsc-limits.ts,
  packages/connect-google/tests/gsc.test.ts,
  skills/seo-specialist/frameworks/search-console-reports.md
- Gap: tests use a stub; no run on a live property; no reconcile step.
- Reference: Google Search Console API and performance report help.

### S03. Keyword research and intent

- Mastery: a keyword map by intent and funnel stage, in English and in
  Arabic as searched, with volumes labelled as estimates.
- Proof task: build the map for a fixture service business in the UAE
  with 40 terms and a page for each cluster.
- Measured by: the keyword map record test; a second reader's intent
  check against live results pages.
- Pass line: every term has one intent and one target page; no two
  pages target one term; 0 volumes shown without a source and a date.
- State: partly built
- Backed by: packages/contract/src/marketing-art-keyword-map.ts,
  skills/seo-specialist/playbooks/keyword-research.md,
  skills/seo-specialist/frameworks/search-intent-serp.md,
  skills/seo-specialist/frameworks/arabic-english-search-craft.md
- Gap: no keyword data source is connected; no cannibalisation check;
  no Arabic variant or dialect list in code.
- Reference: Google's people-first content guidance; the published
  topic-cluster method (Ahrefs and Semrush public guides).

### S04. On-page change set

- Mastery: titles, headings, copy and links changed page by page with
  a reason, a before and after, and a way to measure the effect.
- Proof task: write the change set for 10 fixture pages and apply it
  to the fixture HTML.
- Measured by: the change set record test; a diff of the HTML.
- Pass line: every change has a reason and a metric; title length and
  heading order rules pass for all 10 pages; 0 unlisted edits in diff.
- State: partly built
- Backed by: packages/contract/src/marketing-art-seo-change-set.ts,
  packages/contract/tests/marketing-art-seo-change-set.test.ts,
  skills/seo-specialist/playbooks/on-page-change-set.md,
  skills/seo-specialist/checklists/change-set-review.md
- Gap: the record is checked; the length and heading rules are not run
  on real HTML and there is no diff checker.
- Reference: Google Search Central title and snippet guidance.

### S05. Structured data and entities

- Mastery: valid schema markup that matches the visible page, with an
  entity graph that agrees across the site.
- Proof task: add markup to 5 fixture page types and validate it.
- Measured by: a schema validator (not in the repository).
- Pass line: 0 errors and 0 warnings on all 5; every property matches
  visible text.
- State: not built
- Backed by: skills/seo-specialist/frameworks/structured-data.md,
  skills/seo-specialist/frameworks/structured-data-entity-graph.md
- Gap: no validator and no markup builder; no match-to-page check.
- Reference: schema.org types and Google's structured data guidelines.

### S06. Speed and Core Web Vitals

- Mastery: reads field and lab data, names the cause of a slow page,
  and states the fix with its expected effect.
- Proof task: run a mobile report for a fixture page and write the
  top three causes with fixes.
- Measured by: connect-google PageSpeed adapter.
- Pass line: LCP under 2.5 s, INP under 200 ms and CLS under 0.1 are
  read from the field data or stated as unavailable; 3 causes cited.
- State: partly built
- Backed by: packages/connect-google/src/pagespeed.ts,
  packages/connect-google/tests/pagespeed.test.ts,
  skills/seo-specialist/frameworks/core-web-vitals.md,
  skills/google-data/pagespeed-metrics.md
- Gap: a stub test only; no live run; no cause-to-fix mapping in code.
- Reference: web.dev Core Web Vitals thresholds and Lighthouse docs.

### S07. Arabic, English and hreflang

- Mastery: language and country versions that search engines pair
  correctly, with Arabic content written to be searched and not
  translated word for word.
- Proof task: set up a bilingual fixture site (UAE English, UAE
  Arabic, Saudi Arabic) and check the annotations.
- Measured by: a hreflang checker (not in the repository).
- Pass line: every page has return links and a self reference; 0 wrong
  codes; each Arabic page has its own title and heading.
- State: not built
- Backed by: skills/seo-specialist/playbooks/multilingual-seo.md,
  skills/seo-specialist/frameworks/gcc-multi-country-seo.md
- Gap: no checker; no sample site; knowledge only.
- Reference: Google's localised versions documentation.

### S08. Ranking report and share of search

- Mastery: a monthly report that shows movement against the plan,
  with causes, and does not claim what the data cannot show.
- Proof task: build the report from a fixture month of query data.
- Measured by: the ranking report record test; figures checked
  against the fixture.
- Pass line: every figure ties to a source row; 0 causal claims
  without a test or a stated limit; the record test passes.
- State: partly built
- Backed by: packages/contract/src/marketing-art-ranking-report.ts,
  packages/contract/tests/marketing-art-ranking-report.test.ts,
  skills/seo-specialist/frameworks/kpis-share-of-search.md,
  skills/seo-specialist/examples/tharwa-ranking-report.md
- Gap: no tie-out of report figures to source rows in code.
- Reference: the published share-of-search method (Les Binet).

### S09. Answer engines and AI search

- Mastery: measures whether a brand is named and cited in AI answers
  on a fixed prompt set, in both languages, as a trend.
- Proof task: run a 20 prompt set twice with a stub caller and record
  who is named; mark one call as failed.
- Measured by: the engine answer recorder and its tests.
- Pass line: 2 recorded runs, 20 answers each; the failed call is
  recorded as failed and not as "not named"; the trend reads both runs.
- State: built
- Backed by: packages/engine/src/marketing/ai-answer-run.ts,
  packages/engine/src/marketing/ai-answer-trend.ts,
  packages/engine/tests/marketing/ai-answer.test.ts,
  skills/ai-search/measurement.md
- Gap: none for the recorder. A live model caller is the client's key.
- Reference: the public AI visibility methods in the ai-search pack.

### S10. Migration and redirect protection

- Mastery: a site move that keeps its traffic: every old address
  mapped, tested before and after launch.
- Proof task: map 200 old addresses to new ones and test the result.
- Measured by: a redirect tester (not in the repository).
- Pass line: 200 of 200 old addresses reach one final address in one
  hop with status 301; 0 chains; 0 loops.
- State: not built
- Backed by: skills/seo-specialist/playbooks/migration-protection.md
- Gap: no mapper, no tester; the playbook is knowledge only.
- Reference: Google's site move documentation.

### S11. Traffic drop diagnosis

- Mastery: separates a tracking fault, a seasonal dip, an update and
  a real loss, and names the next test for each.
- Proof task: given a fixture series with a seeded drop, name the
  cause and the test that would confirm it.
- Measured by: a second reader with the answer key; GA4 and Search
  Console adapters for the data.
- Pass line: the seeded cause named first; 3 rival causes ruled out
  with a stated check; 0 changes advised before the cause is shown.
- State: partly built
- Backed by: skills/seo-specialist/playbooks/traffic-drop-diagnosis.md,
  skills/seo-specialist/playbooks/update-and-spam-watch.md,
  packages/connect-google/src/ga4-report.ts,
  packages/connect-google/src/gsc-query.ts
- Gap: no fixture series and no key; no trial yet.
- Reference: Google's debugging drops in traffic guidance.

### S12. Local and map search

- Mastery: profile, listings and reviews in order for each place,
  with name, address and phone identical everywhere.
- Proof task: audit three fixture locations against their profiles.
- Measured by: connect-google places reader and tests.
- Pass line: name, address and phone match across all listed sources
  for 3 of 3 places; every difference listed.
- State: partly built
- Backed by: packages/connect-google/src/places.ts,
  packages/connect-google/tests/places.test.ts,
  skills/seo-specialist/playbooks/local-seo.md
- Gap: reads one source; no cross-source match step.
- Reference: Google Business Profile guidelines.
