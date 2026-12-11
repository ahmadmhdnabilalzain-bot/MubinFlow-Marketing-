# Audit 49, group growth

Round 49, branch `claude/r49-growth`, 2026-12-11. Seven agents:
marketing strategist, marketing analyst, performance lead, PPC
specialist, CRM and email specialist, trend analyst, quality reviewer.

Method. For each agent the pack, the matrix, the evals and the code the
rows name were read. The engine suite was run (129 files, 2,568 tests,
all passing), then the tests of every package the rows name (listening,
the Google, Meta, CRM, email, WhatsApp, TikTok, LinkedIn and Snapchat
connectors, contract, viewers, brand-kit, site-judge, eval-run,
delivery-profiles, watch, public-provider, reader-panel, arabic-check,
site-audit, stranger-test). Each pass line was then read against the
test names. A clause no test or run shows keeps a row at partly built.
Three clauses were run by hand: a changed close rate (only the
per-result figures moved), the loudness meter on three generated tones
(within 0.1 LU of the computed level) and the forecast output (it
carries the note that it is not a chance). Nothing here used a model
call, a key or a live account. No row claims that a person checked
anything, and none claims compliance.

Rule used for counts. `built` needs the proof to run today with the
named tool and every clause of its pass line to be shown by a test or
a run. A fixture count in a pass line (30 links, 40 trends, 30 ads)
counts: a smaller fixture is partly built. A step that waits on a
second reader or a person has no machine replacement yet (LEDGER 4er),
so the row is at most partly built and the gap says so.

## Counts before and after

| Agent | Before (built / partly / not) | After (built / partly / not) |
| --- | --- | --- |
| Marketing strategist | 2 / 8 / 1 (11) | 4 / 10 / 1 (15) |
| Marketing analyst | 5 / 5 / 2 (12) | 7 / 7 / 2 (16) |
| Performance lead | 5 / 5 / 1 (11) | 4 / 9 / 1 (14) |
| PPC specialist | 4 / 8 / 1 (13) | 3 / 13 / 1 (17) |
| CRM and email specialist | 2 / 7 / 2 (11) | 5 / 8 / 2 (15) |
| Trend analyst | 5 / 4 / 1 (10) | 4 / 8 / 1 (13) |
| Quality reviewer | 0 / 11 / 2 (13) | 0 / 15 / 2 (17) |
| Group | 23 / 48 / 10 (81) | 27 / 70 / 10 (107) |

Of the 81 old rows, 17 stay built. Moves on old rows: down, M02, PL02,
PL05, PP08, PP09, TA02, TA03 (built to partly built); up, E06 (not
built to partly built) and E08 (partly built to built). The 26 new
rows: 10 built, 15 partly built, 1 not built. The built total rose by 4
only because 10 new rows are built and 6 old ones fell.

## The ten gaps that most stop a real client

1. **No client figures through live access.** Every connector is tested
   on fakes; no ad, analytics, CRM or page account has been read. The
   owner's measure (4bd, profile visits for the spend, watched daily)
   cannot be shown on real data. `packages/connect-*`, `road`, `pilot`.
   Size L (accounts and keys; the arithmetic is built).
2. **No live readers.** The reader panel, the stranger test, the Arabic
   read-back by OCR and every model-judged row run on recorded answers or
   skip without the tool. All 17 quality-reviewer rows are at most
   partly built. `packages/reader-panel`, `stranger-test`,
   `arabic-check`. Size L (key under 4eg), then M to run the trials.
3. **No client dashboard screen.** The record is checked; the screen
   the client watches daily is not built in this repository (M11).
   `packages/contract/src/marketing-art-performance-dashboard.ts`,
   `apps/`. Size L.
4. **Google Ads is read-only; no ad build on TikTok, LinkedIn or
   Snapchat.** Only Meta builds, on fakes. PP01, PP14, PP15.
   `packages/connect-google/src/gads-*.ts`. Size L per platform.
5. **No CRM revenue join.** Closed deals cannot be tied to the ad that
   brought the lead, so cost per sale is never read from revenue (E15,
   PL08). `packages/connect-crm`, `connect-tiktok/src/spend-join.ts`.
   Size M.
6. **No attribution or incrementality code.** No holdout design, no
   lift with an interval, no mix model (M09, PL07, PL06). Knowledge
   packs only. Size L (a holdout planner and reader is M).
7. **No tracking audit and no data cleaning checker.** A tag container
   is read but no rule finds a double or a consent-blind tag; no check
   finds a duplicate row or a currency mix (M01, M04, PP07).
   `packages/connect-google/src/gtm-read.ts`. Size M each.
8. **Email deliverability is rules, not operation.** No warm-up plan,
   no complaint-rate rule, no stop-all control, no mail-client render,
   no path tracer for flows (E03, E05, E06, E11).
   `packages/connect-email/src/`. Size M each.
9. **No waste and fraud detection in paid search.** Search terms are
   read but not reviewed for waste; no invalid-traffic or fake-lead
   detector; the spend watch does not alarm a stopped campaign (PP02,
   PP08, PP10). `packages/engine/src/marketing/spend-watch-checks.ts`.
   Size S for the stopped campaign, M for the other two.
10. **Judgement rows have no machine measure.** Labels for the listening
    tests, the Gulf audience reader, planner agreement and blind
    ranking all named a person, which 4er rules out (TA03, TA04, TA06,
    TA10, MS11, PL10). Each needs a recorded-answer machine reader built
    on `packages/reader-panel`. Size M, then L to run live.

Also noted, smaller: no tax or media-fee rule on paid spend (PL13, S);
no sizing code for the market (MS02, M).

## Marketing strategist

Can do today. Turns a budget into a low, middle and high result range
and refuses a bad one; checks a KPI tree and names the figure that does
not follow; sizes a month and a week of plan from a budget; dates a
Ramadan and Eid calendar and posting hours; runs a taste lint in English
and Arabic; grades five rivals of one kind and builds a field study from
recorded maps; projects a target from the client's own figures with
every input sourced; reads the client's daily figures against a path;
runs a set of AI-answer prompts through a recorded caller. These are
built or partly built with tests passing.

Missing, by how far it stops a client.

1. Live study of the client and rivals (MS12, MS13): no read through
   access, and rival strength is a review score, not reach or spend.
   `packages/field-library`, `targets-project.ts`. L.
2. No reader to test positioning, a campaign idea or a strategy
   (MS03, MS07, MS09, MS10): no recall or quality test can run.
   `packages/reader-panel`. M.
3. No Gulf audience reader (MS11, not built): the test named a native
   strategist, which 4er rules out. M.
4. No sizing code for the market (MS02). `packages/engine/src/marketing`.
   M.
5. No two-visit rival diff (MS08): the watch record is checked but no
   code lists what changed between visits. S to M.
6. Saudi licence, creator-licence and language rules are text with no
   checker (MS15). `skills/gcc-markets`. M.
7. Split logic of the media plan has no scored run (MS06). S.

## Marketing analyst

Can do today. Builds and checks tagged links (16 tests) for each paid
and sent channel; reads a flight against its plan by day; forecasts a
range; works break-even and ROAS; checks targets add up; reads an A/B
test for clear, flat and too small; judges a post against the client's
last five of its kind; draws the target path daily; reads GA4 reports on
standard names within quota, including AI referrals. All on fixtures.

Missing.

1. No live property or live platform read (M03, M13, M14). L.
2. The client dashboard is not built (M11). `apps/`, contract
   `performance-dashboard.ts`. L.
3. No tracking audit rule (M01) and no data cleaning checker (M04).
   `connect-google/src/gtm-read.ts`. M each.
4. No attribution or incrementality analysis (M09). M to L.
5. Report tie-out of figures to rows has no code (M10). The engine does
   it for community and trend notes only. `community-metrics.ts`. M.
6. M02 fixture of 30 links and 10 faults is not on file. S.
7. Arabic and Gulf report rendering has no template run through the
   checker (M16). `packages/arabic-check`. M.
8. Two-group tests only: no revenue tests, no more than two arms (M08).
   `admath-test.ts`. M.

## Performance lead

Can do today. Computes break-even and target cost per result and per
sale; forecasts a range; paces a flight day by day and flags
over and underspend; sizes and reads a two-group test with its
interval; raises daily spend alarms once with the figure; checks a plan
adds up; joins TikTok, LinkedIn and Snapchat spend to a plan. Fixtures
only.

Missing.

1. No live ad account read, and no spend shape common across platforms
   (PL14). Connectors on fakes. L.
2. No holdout or mix model, no response curves (PL07 not built, PL06).
   `packages/engine/src/marketing/admath-plan.ts`. L.
3. No join of CRM revenue to spend (PL08); none for Google Ads or Meta.
   `connect-*/src/spend-join.ts`. M.
4. No held-out weeks check on the forecast (PL02) and no guardrail or
   broken-leaf effect in the KPI tree (PL05). `admath-forecast.ts`,
   `kpi-tree.ts`. S each.
5. No tax or media-fee rule on paid spend and no platform invoice
   reconciliation (PL13). `agency-margin.ts`, `billing-rules.ts`. S to M.
6. No launch gate fixture with planted flaws (PL09). S.
7. Peak-season budget shape and auction cost are not modelled (PL11).
   `gulf-calendar-check.ts`. M.
8. No alarm for a campaign that stopped spending (PL12). S.

## PPC specialist

Can do today. Builds a Meta campaign on fakes; reads a Google Ads
account (terms, negatives, limits) read-only; checks a Google and Meta
product feed (AED and SAR, titles, images); works break-even and sizes
tests; builds tagged links; screens ads for claims, offers, endorsements,
consent and policy words with a source on each; raises spend alarms;
checks Arabic copy as text; measures files against delivery profiles.

Missing.

1. Google Ads cannot be written: no build, budget change or negative
   (PP01, PP14). `connect-google/src/gads-*.ts`. L.
2. No ad build on TikTok, LinkedIn or Snapchat (PP15). `connect-*`.
   L per platform.
3. No live account in any proof (PP01, PP04, PP12). L.
4. No search-term waste review (PP02). Terms are read, not reviewed.
   `gads-map.ts`. M.
5. No invalid-traffic or fake-lead detector (PP10). M.
6. No zero-spend alarm in the spend watch (PP08). S.
7. 30-ad fixture for the claims screen is not on file (PP09). S.
8. No delivery-against-order tool (PP11) and no blind comparison with a
   leading agency (PP13, not built; a human panel is dropped by 4er). L.
9. Asset quality, exclusions and brand safety for Performance Max have
   no tool (PP03). M.

## CRM and email specialist

Can do today. Refuses a bought or unsourced list whole and leaves out
withdrawn addresses; refuses a body with no visible unsubscribe, a send
outside hours and a weekly cap breach; sends once per key; judges a
sending domain (sandbox, missing DMARC); reads Klaviyo, HubSpot and Zoho
and writes a lead only with a basis; sends WhatsApp only to opted-in
people, in hours, with an approved template, and estimates cost from a
dated table; holds an SMS outside 07:00 to 21:00 Gulf time. Stubs only.

Missing.

1. No CRM revenue join (E15, not built). M.
2. No lead scoring, back-test or fixture leads (E07, not built). M.
3. No warm-up plan, complaint-rate rule or complaint-list read (E03).
   `connect-email/src/domain.ts`, `suppress.ts`. M.
4. No stop-all control, no timed drill (E11).
   `connect-email/src/once.ts`. M.
5. No mail-client render (E06); Arabic is checked as text and as a
   page, not as a mail (E12). `delivery-profiles`, `arabic-check`. M.
6. No path tracer for dead ends and loops in flows (E05).
   `contract/src/marketing-art-lifecycle-map.ts`. M.
7. No duplicate finder by domain and no stage rule (E04).
   `connect-crm/src/lead.ts`. S.
8. No tie-out of report figures to rows and no check that opens are not
   used as a result (E09). M.
9. No SMS connector (E14 covers the rule only), no Pipedrive,
   Salesforce, Bitrix or Odoo reads (E13). L.

## Trend analyst

Can do today. Reads a rate of rise from posts and refuses a thin one;
screens trends for death, war, faith, politics, royals and brand crisis
in English and Arabic, and stops on a language it cannot read; tests a
listening query's precision with its interval; compares share of voice
with a base on every figure; lists the dated moments of the next 30 days
with moving dates marked; checks sound permits and renewal dates;
detects a comment spike and routes it by level. Fixtures only.

Missing.

1. No live read of public posts (TA01, TA05, TA12). Key under 4eg. L.
2. No labelled Gulf set and no machine labeller: the listening tests
   need 100 labels and two labellers, which no longer can be people
   (TA03, TA04). `packages/listening`, `reader-panel`. M.
3. No panel for the call or the weekly watch (TA06, TA10 not built). M.
4. Sound licences are not checked, only permits (TA07). L.
5. No 40-case labelled set for the screen (TA02); labels are the
   pack's own, with no outside review. S.
6. No search-interest read (TA09; Google Trends is not wired). M.
7. Ad-library insight is not scored (TA08). `connect-meta/src/ad-library.ts`.
   M.

## Quality reviewer

Can do today. Runs the rubrics and scenarios through eval-run on stubs;
asks fixed questions of frames and of a film with sound (stubs); holds a
file against a delivery profile and measures its loudness (three tones
read within 0.1 LU); checks brand colour contrast and safe zones on code;
scores a site with the judge on a fixture; audits a site by crawl; runs
the stranger test and the reader panel on recorded answers. No row is
built: every row is a trial with known answers and none has run.

Missing, all ranked by how far each lets a bad piece reach a client.

1. No seeded trials at all (Q01 to Q13): no catch rate for pictures, films,
   text, brands, sets, plans or sites. `evals/quality-reviewer`,
   `packages/eval-run`. L (needs the key to run live, M to build sets).
2. No two-reviewer agreement and no swap trial (Q01, Q07, Q10), no
   blind-maker trial (Q13). M each, run live.
3. No clipped or too-quiet track tried against a delivery sheet (Q04).
   `delivery-profiles`. S.
4. No sampler and no stated detection chance for bulk review (Q11).
   `engine/src/marketing/reviewers-when.ts`. M.
5. No consistency measure for a set (Q08). `vector-kit`, `brand-kit`. M.
6. Words on screen are checked on code, not on frames (Q05). M.
7. No review text scan for compliance wording (Q12). S.
8. Brand-kit checks its own output only; no outside pieces (Q06). M.
9. The rendered Arabic proof is skipped here for want of the browser
   and OCR path (Q14). S to run where it exists.
