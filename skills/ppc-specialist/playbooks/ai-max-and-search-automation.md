# Playbook: AI Max and Search automation

Verified: 2026-12-10

## Trigger

A Search campaign is about to adopt, or has been auto-upgraded to, AI Max;
an inherited account uses Dynamic Search Ads, automatically created assets
or the campaign-level broad match setting; or a budget-limited campaign
with a target changed after 17 August 2026.

## Inputs

`paid-media-plan`, `keyword-map`, `copy-deliverable`, `campaign-build`
(current), the account's search terms report (28 days), conversion
status, break-even cost ([break-even](../frameworks/break-even.md)), the
client's approved claims and mandatory lines.

## Steps

1. List what the account uses today: DSA ad groups, automatically created
   assets, campaign-level broad match. Done when each campaign has a line
   saying which legacy feature it holds and when Google will upgrade it
   (September 2026 for assets and broad match; February 2027 for DSA)
   [S115].
2. Fix the budget first. If the campaign is limited by budget, raise the
   budget or leave AI Max off: Google says it will not work well there
   [S116]. Done when the campaign is not budget-limited for 7 days, or
   the decision to wait is logged.
3. Fix language structure. Arabic and English ads sit in separate ad
   groups with matching page language, because matching now follows ad
   language [S120]. Done when no ad group mixes the two.
4. Test the tracking template with one expanded URL: a static URL or an
   odd `{lpurl}` pattern breaks dynamic pages [S116]. Done when the
   expanded URL loads and the UTM survives.
5. Set the controls from
   [automation controls](../frameworks/automation-controls.md) and write
   the four default lines into `campaign-build`. Done when each of search
   term matching, text customisation, final URL expansion and guidelines
   has a stated state and an approver.
6. Run it as an experiment, not a switch: Google offers one-click
   experiments for the upgrade [S115]. Split 50/50 for at least two
   conversion cycles or 4 weeks, whichever is longer, and no change in
   the middle ([bidding](../frameworks/bidding.md)) [judgment]. Done when
   the experiment has a start date, end date and the pass line in step 8.
7. Review weekly for four weeks. Read the search terms report with its
   AI Max match type and source column, the landing pages report and the
   asset report [S116]. Add negatives for irrelevant queries; remove
   generated assets that breach a client line. Done when every flagged
   term and asset has an action in the change log.
8. Pass line [judgment]: AI Max is kept when, after the window, (a) the
   incremental search terms are at least 80% relevant on a 7-day
   sample, (b) cost per outcome that counts (booked job, qualified lead)
   is at or under break-even, and (c) the test arm's outcomes are not
   lower than the control's by more than the expected noise at the sample
   size. Google's own figures (14% more conversions at a similar cost for
   AI Max; 7% more with all three features than with term matching alone)
   are Google's data and prove nothing for this account [S117][S115].
9. Record the outcome as one line in the change log: arm, dates,
   spend, outcomes, decision. Done when the performance lead has it.

## Decision points

- Fewer than about 30 conversions a month in the campaign: do not run
  the experiment; AI Max has little to learn from. This is our rule of
  thumb, not a platform start condition [judgment].
- Regulated claim or mandatory text: keep text customisation and final
  URL expansion off, or use text disclaimers once confirmed in the account
  [S121].
- Search term matching leaks brand-like or rival queries: add brand
  exclusions and negatives before judging the arm.
- Keyword prioritisation: broad keywords are not treated as exact when
  moving to AI Max; to keep exact-first behaviour, add exact copies of
  the keywords [S116].
- Auto-upgrade arrives before you are ready: the upgrade mirrors the
  legacy settings, so DSA users get all three features on and ACA users
  get term matching and text customisation [S115]. Check each campaign
  the day after and write down what is on.

## Budget-limited targets (from 17 August 2026)

Google now makes Target CPA and Target ROAS campaigns that are limited by
budget bid toward the stated target; rollout finished 27 August 2026
[S118][S119]. A campaign with target AED 45 that was delivering AED 30
now drifts to AED 45 [S118]. Google does not change targets or budgets
for you and says spend does not rise beyond your budget [S119].

1. List every budget-limited campaign with a target. Done when each has
   its 28-day actual cost per outcome beside its target.
2. Set the target from break-even, not from history
   ([break-even](../frameworks/break-even.md)). If actual is far better
   than break-even, either keep the target and raise the budget, or lower
   the target to the recent actual; log which and why [S118] [judgment].
3. Re-read the plan's forecast: it assumed the old delivery. Done when
   the forecast cost per outcome is restated, and the performance lead
   knows.

## 2026 controls

- AI Max experiments are live in accounts, and text guidelines were due
  for all advertisers in Q1 2026; text customisation covers all languages
  and verticals [S809]. Use guidelines to write the client's banned
  claims and brand terms once, then re-read the asset report.
- Brand exclusions moved into the AI Max panel for Search from May 2025;
  a new Search brand list needs AI Max on for that campaign [S803].
  Brand exclusions in Performance Max are unchanged [S803].
- Smart Bidding Exploration is a separate option; run one change at a
  time so the experiment stays clean [judgment].

## Quality gate

Four default lines written; experiment dates fixed; negatives and brand
exclusions in place; tracking template tested; pass line stated before the
test starts.

## Output

A `campaign-build` section ([template](../templates/campaign-build.md))
and a change-log line; for an inherited account, the scorecard in
[account health](../frameworks/account-health-scorecard.md).

## Failure modes

- AI Max switched on by a banner or an auto-upgrade, with no baseline: the
  gain cannot be proven. Detect: no experiment arm; fix: restore the
  baseline as the control.
- A claim appears in generated copy. Detect: weekly asset report; fix:
  remove the asset, add a messaging restriction, tell the performance
  lead. Never leave it live.
- Spend flows to English queries from Arabic campaigns. Detect: search
  terms by language; fix: split ads by language and add negatives.
- Targets left at old values after the bidding change; volume shrinks or
  cost drifts. Detect: target against actual in the weekly check.

## Spend guardrail

Run the experiment inside the existing daily cap; do not raise the budget
to "feed" AI Max inside the test; see
[guardrails](../frameworks/guardrails.md).

## Effort

Half a day per campaign to set up, then 30 minutes a week for four weeks.
