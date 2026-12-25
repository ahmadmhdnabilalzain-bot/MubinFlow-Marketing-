# SEO split tests: titles, descriptions, links, schema

Verified: 2026-12-10.

Use when a client wants to know whether a change to titles, meta
descriptions, internal-link modules or structured data raises organic
clicks or leads before it goes to every page. The search specialist
owns SEO strategy and the forecasting-and-testing method (the
seo-specialist pack's forecasting-testing file, named here in plain
text); this agent adds the experiment discipline: hypothesis, metric
fixed first, guardrails, end rule, readout and the conversion check
after the click. A page-level A/B test of users (what
[test statistics](test-statistics.md) covers) is a different test:
search engines are not randomised by visitor.

## Why a visitor split does not work for search

A crawler sees one version; it cannot be split by cookie. Search
engines read each URL once, and the same page showing two titles to
different people is cloaking if it shows the bot something else [S104].
So an SEO test splits pages (or time), never visitors.

## Pick the method by how many comparable pages exist

- 100 or more similar pages with steady traffic (products, locations,
  articles): a page-group split. Randomise matched pages into control
  and variant, change only the variant, compare variant clicks with
  the forecast built from control [judgment]; the open CausalImpact
  method does the counterfactual [S105].
- 30 to 100 pages: a smaller group split; widen the interval and
  treat the result as a lead, not proof [judgment].
- Under about 30 similar pages (the usual UAE small site): no valid
  split. Use a dated before-and-after with a change log, a control
  group of untouched pages as a seasonality check, and say it is not
  proof ([low-traffic](../playbooks/low-traffic-pages.md)).
- One page or a whole-site change: time-series causal model with
  control series, e.g. non-test pages or a market without the change
  [S105].

## Method

1. Write the hypothesis: "Adding the price range and 'Dubai' to the
   title raises clicks from the results page for these pages by at
   least 8 per cent without lowering booked jobs per click."
2. Fix before launch: the page group, the control group, the primary
   metric (non-brand clicks and click-through rate for the group,
   from Search Console), the guardrail (booked or qualified leads per
   100 organic sessions), the start date, the minimum run of 4 weeks,
   and the end rule [judgment]. Write them in the plan
   ([experiment plan](../playbooks/experiment-plan.md)).
3. Match control to variant by traffic band, device share and type;
   check the groups tracked within 5 per cent of each other for four
   weeks before the change [judgment].
4. Change only one element type. A new title and a new link block at
   once cannot be separated.
5. Ship the variant as a normal indexed change: same URLs, no
   cloaking, and for a URL test use `rel="canonical"` to the original
   and 302 redirects, not 301 [S104]. Remove test scaffolding when it
   ends.
6. Wait. A changed title may be re-read by the search engine after
   days to weeks, and Google may show its own title anyway, so check
   the displayed titles in a sample of results [S111]. Do not read
   the first week.
7. Read: clicks, impressions, average position and click-through
   rate by group. Position moving shows ranking changed; click-through
   rate moving with position flat shows the snippet worked.
8. Read the guardrail: leads per 100 organic sessions and their
   quality ([benchmarks](benchmarks-and-lead-quality.md)). A title
   that lifts clicks and lowers bookings is a loss.
9. Decide: roll out, extend, or stop; write the learning
   ([roll-out](../playbooks/rollout-and-learning.md)).

## Per element

- Titles: brand, price, city, promise, question forms. Keep each
  honest to the page. Moves clicks, may move rank, so watch both.
- Meta descriptions: Google builds snippets mainly from the page and
  may use the description when it fits the query better [S113], so
  expect an effect on the snippet and click-through rate, and treat
  rank as unaffected only as a [judgment]. Cheapest to test and to
  reverse.
- Internal-link modules (related products, "popular services"): move
  crawl paths and rank of the linked pages; measure the linked
  group, not the page carrying the module.
- Schema: tests the appearance of a result (stars, price, FAQ) where
  the engine still shows it; check the current eligibility of each
  type first, as displays change.
- Never test: a change that adds claims the client cannot prove; a
  hidden text or link; different content for the crawler and for
  people [S104].

## Timing rules

- Not during a confirmed core-update roll-out plus a week; the
  seo-specialist pack's updates note says what is live today.
- Not across Ramadan, Eid, summer lull or a sale: movement from
  season looks like a win. Use the control to remove it, and note the
  calendar ([UAE specifics](../uae.md)).
- Stop early only for a harm guardrail: a drop in leads beyond the
  stated limit; log the stop.

## Arabic and English

Run the test within one language set; mixing groups mixes search behaviour. An
Arabic title test needs the arabic-editor's review and the attested-usage check
([Arabic review](../playbooks/arabic-reader-review.md)).

## Google's own testing rules, re-read 2026-12-14 [S15714]

- Never cloak a test: showing Googlebot different URLs from people is
  against the spam policies, by server logic, robots.txt or any other
  method; Googlebot generally does not support cookies, so a cookie-based
  split shows it only the no-cookie version [S15714].
- Use rel="canonical" on every alternate URL pointing to the original,
  not noindex, which can have bad effects here [S15714].
- Use 302 redirects, not 301; JavaScript redirects are also fine [S15714].
- Run only as long as needed, then remove variants, scripts and markup;
  an overlong test, mainly with a large share served one variant, can be
  read as an attempt to deceive [S15714].
- Small changes to a button's colour, size, place or label rarely change
  the snippet or ranking [S15714]; a title or heading test is different:
  it needs the page-group method above.

## Choosing

- Button, form or layout test: a normal visitor split with the rules
  above; ranking is not at stake.
- Titles, descriptions, headings, schema: page-group test over comparable
  pages (the method above); never a visitor split on one URL.
- Site with under about 30 comparable pages [judgment]: before and after,
  with the seasonality and algorithm updates named; call it a read, not a
  test.
- Client site on a testing tool that injects by JavaScript: check the
  rendered page in Search Console before the test starts.

## More traps

- Using noindex on variants and losing the original's signals.
- A 301 left in place after the test.
- Reading a ranking change inside the window as the test result when a
  core update ran the same weeks.

## Failure modes

- Declaring a win from a rise the control also had. Catch: compare
  against control, not the previous month.
- Twenty pages, one title test, a "result". Catch: apply the page
  count rule above.
- Reading clicks only. Catch: always read the lead guardrail.
- Changing the page group's other content mid-test. Catch: change log
  with owner sign-off.

## Worked example (fictional)

Rimal Roastery has 140 product pages. Plan: 70 titles gain "from AED
42" and "same-day Dubai delivery"; 70 stay. Matched by traffic band;
four weeks of pre-checks show groups within 4 per cent. Guardrail:
orders per 100 organic sessions. After 6 weeks the variant is 7 per
cent above forecast with an interval including zero, and orders per
100 sessions are flat: extend 4 weeks, do not roll out. A single
hero-page title is not tested; it is changed and logged.
