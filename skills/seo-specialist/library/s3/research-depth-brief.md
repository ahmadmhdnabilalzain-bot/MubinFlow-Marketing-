# Playbook: demand, questions and scaled-content brief

Use when a client asks for a content plan sized to real demand: what
people search, when, which questions, and how many pages are safe to
make. It runs from the first request to the hand-off note.

Verified: 2026-12-14.

Decision rule: size the plan by measured demand and by what the client
can say that is true and new, not by how many pages a tool can make.

## Trigger

- A new content plan, a season ahead, a launch, or "make us 200 pages".
- A budget or timing question that depends on when demand peaks.
- A team proposes AI drafting or templates at volume.

Not for: a single page brief
([content brief](../../playbooks/content-gap-brief.md)) or a site
already under a manual action
([penalty recovery](../../playbooks/penalty-security-recovery.md)).

## Inputs

- `client-brief`, `keyword-map` if one exists, access to Search Console
  and to the client's enquiry sources.
- The calendar from `uae-market` for the months in question.
- The list of facts the client can prove (prices, process, photos,
  licences held) with who confirmed each.

## Steps

1. Frame: write the question in one line and the decision it feeds
   (what to publish, when, how many). Done when the decision is named.
2. Demand: build the seasonal index
   ([demand forecasting](demand-forecasting.md)) for each cluster with
   data; use [Trends](google-trends-craft.md) for the others, labelled.
   Done when each cluster has a month pattern and a data note.
3. Questions: pull from three sources
   ([question mining](question-mining.md)); group by need; mark which
   the client can answer with a fact. Done when each group has a
   source count and a placement.
4. Scale: for any batch of 10 or more pages, run the batch test
   ([scaled content](scaled-content-policy.md)). Done when each batch
   has a pass or a fix list.
5. Tooling: choose Python, a sheet or BigQuery by the volume
   ([Python](python-for-seo.md), [BigQuery](bigquery-for-seo.md)).
   Done when the choice and its cost are in the note, with "needs the
   owner" beside any paid step.
6. Calendar: place each page by its cluster's lead time, about 4 to
   6 weeks before the peak for a new page [judgment]; add a refresh slot
   after the peak.
7. Hand off: write the note; the copywriter gets the briefs, the
   web-developer the templates and `noindex` rules, the analyst the
   measures. Done when each hand-off has an owner and a date.

## Quality gate

- Every number is a range with its data source and window.
- The backtest line is in the note, or the note says "no forecast:
  under 24 months".
- No page is planned without a fact only the client can give.
- Batches of 10 or more carry a batch-test result.
- Ramadan and Eid shifts are handled, not left in a month index.
- Paid tools and storage are marked "needs the owner".

## Failure modes

- Quoting Trends numbers as volumes.
- Planning to the peak with no lead time: the page is indexed after it.
- One page per question from a long list.
- A forecast with no range, or no backtest.
- Using a foreign market's seasonality; take the UAE series or say
  none exists.

## Output

A 2-page note: question; demand table by cluster; question groups and
placements; batch decisions; tool choices; calendar; hand-offs; the
leading indicators that would show the plan is wrong.

## Effort

Two to three days for a client with data; a day more when the sources
must be pulled.


## Settings read 2026-12-14

- Sources and their limits for the brief: Search Console (16 months,
  50,000 rows a day by API, anonymised queries hidden) [S14001][S14002];
  Keyword Planner (12-month averages, no data for tiny or sensitive
  terms) [S14008][S14007]; Trends (sample, 0 to 100, noise at low
  volume) [S14003]; Crawl Stats (large sites) [S14017].
- Google's AI features have a separate Search Console report; use it,
  not classic Performance, to state AI exposure [S14061].

## Advanced methods

1. Question tree: write the decision the research serves, then the
   three facts that would change it, then the source for each.
2. Source ladder: client data, Google first-party data, vendor data,
   estimates; each claim states its rung.
3. Disconfirmation step: for each finding write what would show it
   wrong and check once.
4. Range and sample size on every figure; no figure without both.
5. Reproducibility: store queries, filters, dates and file names in a
   run log.
6. Decision note: the brief ends with the recommendation, what was not
   measured and the next check date.

## Choosing

- A client with 24 months of data and a season to hit: run the whole
  playbook.
- A site with no history: steps 3 and 4 only; demand from Trends,
  labelled; no forecast.
- A single high-value page: not this playbook; use the content brief.
- A large, templated catalogue: run step 4 and the
  [programmatic guardrails](../../frameworks/programmatic-seo-guardrails.md)
  first; the rest follows.
