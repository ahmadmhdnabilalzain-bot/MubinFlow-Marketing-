# Framework: designing SEO split tests by element

Verified: 2026-12-14.

Use when: deciding whether a title, description, internal-link module,
schema variation or template change works, before rolling it out across
a site. Builds on [forecasting and testing](forecasting-testing.md),
which gives the method choice (before and after, split, causal model);
this file gives the design for each element, the sample rules and the
register. Not for: sites with fewer than about 50 comparable pages; use
a rollout with monitoring and say it is not proof.

## What a senior does

Test pages, not visitors. SEO tests split similar pages into groups
(control and variant), change only the variant, and compare each
group's search clicks against what it would have done without the
change. A visitor-level A/B test on one URL is a conversion test, not an
SEO test. Run it only on a template large enough to read, and decide
the rule before launch.

## Rules that keep the site safe

- Never show Googlebot a different page from users; that is cloaking,
  even in a test. Cookies control tests badly because Googlebot keeps
  none. [S142]
- Tests with alternate URLs: `rel="canonical"` to the original, 302
  redirects not 301, and remove the test as soon as it ends. [S142]
- Run only as long as needed; a test left on for months can look like
  deception. [S142]
- Do not test during a core update rollout; wait until it ends plus a
  week. [S32]

## Sample and power rules [judgment]

- Pages: at least 20 per arm, 40 or more better; matched by traffic and
  template. Fewer pages: before and after.
- Traffic: the variant group should have at least 1,000 organic clicks
  a week combined; below that, noise hides effects under about 10 per
  cent.
- Split by stratified bucket: sort pages by clicks, alternate them
  into arms so both groups have the same traffic spread. Never split by
  URL alphabet or category.
- Pre-period: at least 8 weeks of history that the model fits within
  error before launch (check the fit on a pre-period holdout).
- Duration: 4 weeks minimum, often 6 to 8 for templates that Google
  reprocesses slowly; stop on the agreed end date, not when the line
  looks good.
- Minimum effect to care about: write it down (for example, 5 per cent
  on clicks); a result below it is "no decision".

## Design by element

### Title tags
- Change: pattern (add the brand last, add a benefit, add the price,
  change word order, Arabic or English wording).
- Metric: clicks and CTR at the same impressions; also impressions, since
  titles change which queries match.
- Watch: Google rewrites titles it finds poor, so check the live title
  in a sample before reading results. [S34]
- Time: days to weeks to reprocess. [S34]

### Meta descriptions
- Change: wording, length, call to action.
- Metric: CTR. A description does not rank a page; Google often builds
  the snippet from the page instead. [S35]
- Expect small effects; test only where CTR is clearly below peers at
  the same position.

### Internal-link modules
- Change: a "related guides", "popular in category" or "also bought"
  block added to variant pages, linking to target pages.
- Metric: clicks, impressions and position of the target pages;
  indexing of the target; crawl frequency in logs.
- Time: needs recrawl; 4 to 8 weeks. Links must be crawlable HTML in the
  rendered page. [S6]

### Schema variations
- Change: add or alter a structured-data type or property.
- Metric: rich result impressions (search appearance filter), CTR, and
  eligibility errors in the enhancement report. [S59]
- Remember rich results need eligibility and display is not
  guaranteed; many features have been withdrawn. [S36]

### Template content (headings, intro, FAQ, price table)
- Change: structure of a template section.
- Metric: clicks, conversions per landing page group; user metrics
  need a conversion A/B test as well; that belongs to the cro-specialist,
  so hand the test over.
- Pair with a reader panel: do automated readers find the change helps?

## Analysis

The agent runs no code: it writes the plan and reads the result, and the
web-developer or marketing-analyst runs the model on the exported data.

1. Build the counterfactual: forecast the variant group from the
   control group and pre-period (a time-series causal model such as
   CausalImpact [S106], or the vendor-style forecast method [S107]).
2. Read the interval, not the point estimate. If it includes zero, the
   result is inconclusive; continue to the agreed end or stop.
3. Check for traps: seasonality (the control moved too), a site change
   that hit one arm, an update during the window, a tracking change.
4. Decision rule: ship if the lower bound of the interval is above zero
   and the effect is above the minimum; hold if the interval straddles
   zero; revert if the upper bound is below zero.
5. Log it either way, including "no effect".

## The test register (one row per test)

Hypothesis, element, pages (variant and control, counts), metric, start
date, end date, minimum effect, decision rule, change implemented,
result with interval, decision, date rolled out, owner.

## Judging a test case on one screen

Check each line against the case before any verdict; name the ones the
case fails. [judgment]

1. One change only? A second edit (a body rewrite beside a title)
   hides which one worked.
2. At least 20 pages an arm, and at least 1,000 organic clicks a week
   in the variant arm? Thirty pages in total is below the line.
3. Arms split by stratified traffic bucket, not by category.
4. At least 8 weeks of pre-period that the model fits within error.
5. At least 4 weeks of test; titles are reprocessed over days to
   weeks, and no test across a core update rollout (end plus a week).
6. Causal-model interval, not a raw before and after; seasonality
   checked against the control arm.
7. Minimum effect and decision rule written before launch.
8. No different page shown to Googlebot (no cloaking).
A case that fails lines 2 and 3 is "roll out with monitoring", not a
test; say so and give the monitoring plan.

## Who implements

The agent writes the spec; the web-developer applies the change in the template
or CMS (a theme setting, a plugin rule, or an edge worker that rewrites HTML for
the variant group), in a branch with the change log entry; the change is
prepared for the client's release (release level, LEDGER 4a). Testing platforms
exist (SearchPilot is one); their claims are the vendor's own; this agent does
not run one. [S107]


## Settings read 2026-12-14

- For tests that use variant URLs or redirects, Google's rules are:
  never show Googlebot different URLs from users (cloaking), use
  `rel="canonical"` on variants, use 302 redirects, and end the test
  once the data suffice [S14031].
- For time-series analysis of a single change, CausalImpact needs
  control series that were not affected and a stable pre-period
  relationship [S14032].

## Advanced methods

1. Power by simulation. Take 8 weeks of page-level clicks, add a
   synthetic lift to a random half, rerun the analysis 500 times and
   count how often the interval excludes zero; that is the power for
   that lift.
2. Minimum detectable effect. Report the smallest lift the test could
   have detected before launch; a test that cannot see 5 per cent is
   not run.
3. Stratified split. Stratify by traffic tertile and language so the
   two groups match.
4. Interference check. Pages that link to each other across groups
   contaminate the test; split by cluster, not by page.
5. Variance trim. Cap page-level clicks at the 95th percentile so one
   spike does not decide the result.
6. Analysis freeze. Fix the analysis code and dates before the data
   arrive and record any change.

## Choosing

- Brief: title pattern for 300 pages. Page-level split with a bootstrap.
- Brief: new template on 40 pages. Staged rollout, not a test.
- Brief: internal-link module. Split by cluster, not page, to avoid
  contamination.
- Brief: schema change. Test on rich-result impressions and CTR, not
  rank [S14025].

## Failure modes

- Declaring victory from seasonality. Detect: control also rose.
- Splitting by category so arms differ. Detect: pre-period fit poor.
- Changing two things at once. Detect: change log shows another edit.
- Testing 20 pages in total. Detect: the interval spans zero by a wide
  margin; call it a rollout.
- Letting the test run into a core update. Detect: the dashboard.

## Worked mini-example: Rimal Roastery

140 product pages; hypothesis: a "brewing guides" link module raises
clicks to the guide cluster without lowering product clicks. Stratify
by clicks into 70 and 70; add the module to 70 only; 8 weeks of
pre-period; primary metric: guide-cluster clicks; guardrail: product
clicks; minimum effect 10 per cent; end date set at 6 weeks; no other
template change. At week 6 the interval for guide clicks excludes zero
and the guardrail interval includes zero: ship to the rest in two
waves and keep monitoring.
