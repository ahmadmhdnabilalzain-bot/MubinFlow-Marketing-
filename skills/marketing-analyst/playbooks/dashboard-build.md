# Playbook: design and build a dashboard

## Trigger
Onboarding, a new reporting need, or a dashboard no one opens.

## Inputs
`measurement-plan`, `lifecycle-report` (cost per lead by flow), the
clean table from
[collect and join data](data-collection.md), the audience and its
decisions, [dashboard tool](../frameworks/dashboard-tool.md),
[chart choice](../frameworks/chart-choice.md).

## Steps
1. **Name the audience and the question per page.** Owner: outcome and
   money. Specialist: levers and diagnostics. Done when each page
   answers one question in a sentence.
2. **Pick the numbers.** One headline number per page, at most six
   supporting tiles. Done when every tile maps to a plan KPI.
3. **Write the metric dictionary** (template section 3). Done when
   each calculated field has its formula text and a worked check.
4. **Choose the data model.** Prefer a single prepared table (sheet
   or warehouse view) over several live blends; blends are fragile.
   Done when joins and refresh are written down.
5. **Pick chart types** from the decision, not habit. Trend: line.
   Rank: sorted bars. Part-to-whole: only two to four parts, else
   bars. Done when each visual carries a reason.
6. **Add context to every number:** comparison, target or pace line, and
   a status colour with a rule. Done when a reader can say good or bad
   without a legend.
7. **Add the data-health page and its tile.** The tile carries four
   things. (a) A reconciliation line with bands for each pair of
   sources (analytics against the order or booking system; platform
   spend against the invoice): the gap, and green, amber and red
   limits quoted from the shared table, section "Tolerances" of the
   measurement pack's data-quality checklist, never retyped; where a
   row gives one limit only, the line has green and red, and the
   missing second limit is raised with the lead. (b) One revenue
   basis line, with or without VAT, stated. (c) A maturity share and
   range: a period younger than the source's lag is marked
   "maturing", greyed or hatched, with the share still open
   ([signal vs noise](../frameworks/signal-vs-noise.md)). (d) A
   freshness time in Gulf time. Add row counts and the unmapped spend
   share. Then write the tile's test list: one case per rule, each
   with trigger, expected result and the script that checks it
   (`scripts/pull-checks.mjs`: `compare`, `band`, `dup-ratio`). It
   covers at least the cancellation window, a restated history,
   analytics against orders, the VAT basis, new users against first
   bookings, the pull time against the Gulf day, duplicate bookings,
   and the maturity flag clearing on the first day the period is old
   enough. Done when every rule has a case and none needs a person to
   read it. Worked: [Rihla Car Rental](../examples/quality-tile-rihla.md).
8. **Handle language and layout.** Labels in the language or
   languages the client chose for the order, right-to-left text rendering
   checked, AED symbol, GST dates. See [UAE specifics](../uae.md). Done when
   each chosen language view renders without clipping.
9. **Run a scripted task test.** A script or a model reader answers
   three planned questions from the rendered dashboard; time and
   result are logged. Done when each is answered correctly in under
   two minutes.
10. **Hand over the spec** to the Account Manager for sign-off. Done on
    sign-off; then set the refresh and review cadence.

## Decision points
- **Dashboard or report.** If the audience needs a story, write a
  report; use a dashboard for self-serve monitoring and drill-down.
- **Live or extract.** Use live connections for small, fast sources;
  use an extract or prepared sheet when quotas, speed or join limits
  bite (see the tool framework).
- **More than two pages of channel tiles** per client means the design
  is a data dump; cut to decisions.
- **Sharing.** A client-facing link is a publication; the Account
  Manager prepares it for release. Check
  [personal data](../frameworks/personal-data-reports.md) first.

## Quality gate
[Pre-handoff](../checklists/pre-handoff.md) plus the three-question
scripted test. No tile shows a maturing period as final. Every tile
reconciles to its source on the health page, with its band.

## Output
`performance-dashboard`, [template](../templates/performance-dashboard.md).

## Failure modes
- Pretty and useless: no targets, no comparisons. Detect: the reader
  cannot say whether the week was good.
- Silent staleness: a broken connector shows old data. Detect: add a
  refresh-time tile and a stale flag.
- Metric sprawl: tile count above about 25 on one page `[judgment]`.

## Effort
One day for the spec and build of a first dashboard; half a day to
adapt a proven one.

## Settings read 2026-12-14 (Data Studio, formerly Looker Studio)
The help pages now say "Looker Studio is now called Data Studio" and
show that name [S14109]. The pack and the tool framework still use the
old name; use both in a client note until the client's own team uses
one.
- **Freshness.** Google marketing and measurement connectors (Google
  Ads, Analytics, Search Console, YouTube Analytics and others) refresh
  every 12 hours and that cannot be changed; database connectors such
  as BigQuery can refresh every 1 to 50 minutes or 1 to 12 hours; an
  extracted source has no freshness option [S14109]. So a tile fed by
  GA4 can be 12 hours old plus the processing delay of 24 to 48 hours
  ([weekly analysis](weekly-analysis.md)); the freshness tile must
  say both.
- **Blends.** Up to five sources and up to five tables per blend; a
  left outer join is the usual merge; five join operators and a union
  exist; date range and filters can limit each table [S14110]. Join
  on a clean key (date plus campaign id), not on a free-text name.

## Decision rules
1. **One blend per chart at most**, and only when the join key is a
   stable id. A second blend in the same page: move the join to a
   warehouse view instead.
2. **Freshness tile reads the slowest source.** The tile shows the
   oldest connector's refresh time, not the newest.
3. **Metric dictionary before charts.** A calculated field has a
   written formula and one worked check before it is placed.
4. **Tile cap.** Over about 25 tiles on one page, split by question
   `[judgment]`.
5. **Language views.** Build the Arabic page from the Arabic labels
   list; do not mirror charts by flipping the page.

## Traps
- Blending to avoid writing a view: the blend breaks silently when a
  campaign name changes.
- A rate computed per row and then averaged; compute it from summed
  numerators and denominators ([analysis traps](
  ../frameworks/analysis-traps.md)).
- Reading a 12-hour refresh as real time in a morning client note.
- A report shared with edit rights, so a client's colleague changes a
  metric definition.

## Choosing
- Direct connectors: fit a small account with a few charts and
  non-critical freshness; do not fit many clients or heavy history.
- Prepared sheet or warehouse view: fits any dashboard with joins;
  needs an owner for the refresh job ([pipelines](
  ../library/l7/pipelines-and-scheduling.md)).
- Extracted source: fits a slow or quota-limited source and a stable
  report; does not fit a monitoring page that must show today.
- Dashboard rather than report: fits self-serve monitoring; a client
  who needs a story and a recommendation gets the written report.
Choose by who reads it, how fresh it must be and who maintains the
joins.

Sources: [S14109], [S14110].
