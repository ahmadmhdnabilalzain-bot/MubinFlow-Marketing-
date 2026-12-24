# Seasonality adjustments and auction dynamics

Verified: 2026-12-06 for dates; Google Ads mechanics
2026-12-14. Use this when setting targets, budgets
and pacing across the UAE calendar, and when costs move without a
change on your side.

## The UAE calendar that moves cost and demand

- **Ramadan 2027** is forecast to begin about Mon 8 Feb 2027 and
  **Eid al-Fitr** to fall on Tue 9 or Wed 10 Mar 2027, by month length
  [S18]; the UAE sets both by moon sighting, so each is an estimate
  until announced. The dates and wording are those of the UAE market
  pack (the moving calendar file) [S18]. Buying shifts to the evening
  and late night; restaurant, gifting, grocery and charity advertisers
  compete harder; many service searches fall in daytime hours
  [judgment]. Gifting, travel and fashion peak just before Eid.
- **Dubai Shopping Festival** (32nd edition) runs 4 Dec 2026 to 17 Jan
  2027 [S17]: retail and tourism competition lifts auction cost in
  Dubai [judgment].
- **White Friday and year-end sales** compress demand into days;
  every retail advertiser raises bids at once.
- **Summer (June to September):** residents travel and
  air-conditioning demand peaks; spend by travel and cooling
  advertisers swings the other way [judgment].

Re-check dates each year; they move.

## How auction dynamics show up

- **Cost per click rises** when more advertisers enter the same
  queries; your quality does not change, your cost does.
- **Conversion rate rises** in peak weeks because intent is high, so
  CPA may stay flat while CPC rises. Judge on CPA and marginal return,
  never on CPC.
- **Competitors' offers raise the bar:** a flat price loses to a
  sale; the landing page needs the festival message.
- **Platform learning drifts** when volume spikes; automated bidding
  reacts with a lag, so pre-load targets and budgets.

## Adjustment procedure

1. Build a seasonal index per channel from last year: weekly spend,
   conversions, CPA indexed to a normal week at 1.00. Done when each
   week of the peak has an index.
2. Set the peak target CPA at the normal week's CPA times the index,
   never above the allowable CPA ([unit economics](unit-economics.md)).
   If the index pushes above allowable, the extra
   demand is not worth buying at that price.
3. Pre-agree budget changes with the client before the window
   ([peak-season plan](../playbooks/peak-season-plan.md)).
4. Use evening ad scheduling and bid adjustments in Ramadan, based on
   your own hour-of-day data.
5. After the window, return targets to normal in steps; a sudden drop
   starves the algorithm.

## Choose the lever by the length and kind of event

Google's own help pages, read 2026-12-14, give the rule set. Smart
Bidding already learns seasonal swings, so a manual adjustment is for the
exception, not the habit [S13525].

- **A sale of 1 to 7 days with a known jump in conversion rate** (White
  Friday, a 48-hour flash sale): schedule a seasonality adjustment. It
  tells Smart Bidding to expect a higher or lower conversion rate for
  those days and returns to normal after, with no reverse step. Not
  supported in Travel campaigns. It is for Target CPA and Target ROAS
  on Search, Shopping, Demand Gen and Display, and all strategies on
  Performance Max [S13525]. Size it from last year's conversion-rate
  index for the same window and enter the expected change itself: for
  an expected +50% conversion rate, Google says the adjustment
  increases it "by up to 50%" [S40502]. Do not enter less than the
  index.
- **A window over 14 days** (Ramadan, Dubai Shopping Festival): do not
  use the adjustment; Google says it works less well [S13525]. Raise
  budget first, then move the target in steps of 10 to 15 per cent, one
  step per conversion cycle [judgment], and let the system adapt.
- **Many client accounts hit by the same event:** build one adjustment in
  the manager account, scoped to a campaign type or named campaigns. A
  client account added to the manager afterwards does not inherit it
  [S13525]. Check each client account the day before.
- **A tracking break during the window:** use a data exclusion, not a
  target change (below).

## Checks for any adjustment, exclusion or target change

Open this file for every such job. Run in order:

1. **Lever.** Event of 1 to 7 days with a known conversion-rate jump:
   adjustment. Over 14 days: budget first, then stepped targets.
   Tracking fault: data exclusion [S13525][S39028].
2. **Exclusion start (conversion lag).** Conversions are credited to
   the click, so the range starts before the fault, not on it: first
   fault day minus the conversion delay, to the day the fix was
   confirmed. Times follow the account's time zone [S39029].
   Case: tag lost on 15 October, delay 5 days: start 10 October.
3. **Convergence.** A target change or new strategy takes 1 to 2
   conversion cycles to converge; the "Learning" flag (up to 7 days)
   is not the end of it [S39028].
4. **Evaluation window.** After convergence, judge over two
   conversion cycles or two weeks, whichever is longer, allowing for
   conversion delay [S39028]. Case: cycle 9 days, target changed on
   1 March: converged by 19 March at the latest; judge on 19 March to
   6 April (two cycles, 18 days), not on 8 March.
5. **One move.** No second target change inside that window; log the
   date and the reversal condition ([risk controls](risk-controls.md)).

## Learning status is smaller than people fear

The "Learning" flag appears for up to 7 days after a structural change:
a new or reactivated strategy, campaigns or keywords added to or
removed from the strategy, or a changed conversion goal. Changes to
budgets, targets, creatives and targeting never trigger it, and ads keep
serving; performance settles within 1 to 2 conversion cycles, longer
when conversion volume is low, the cycle is long or settings are tight
[S13526]. Consequences for a peak:

- Freeze structure (adding campaigns to a portfolio, merging ad groups,
  switching goals) at least 14 days before the window [judgment], so the
  flag and the 1 to 2 cycle settle before demand arrives.
- A target change two days before a sale is not in "Learning" but also
  has not converged: if the conversion cycle is 7 days, the new target
  settles after the sale. Move targets one full cycle early [S13526].
- Budget changes act at once and scale without the flag: raise budgets
  freely, move targets slowly [S13526].
- Keep one consistent primary conversion goal through the peak
  [S13526].

## When tracking breaks inside the window

A missing tag, an outage or a failed offline upload sends wrong
conversion data to Smart Bidding. Use a data exclusion [S13527]:

1. Apply it as soon as the fault is found; for planned maintenance set
   it ahead (it takes effect within about a day).
2. Exclusions work on clicks: cover the fault days plus the conversion
   delay. Fault 15 to 18 October with a 5-day delay: exclude 10 to 18
   October. Aim to cover at least 90 per cent of affected clicks.
3. Scope by campaign and by device if only mobile broke. Times follow the
   account's time zone.
4. Do not remove the exclusion after fixing the tag, and do not use
   exclusions often or for long: both harm bidding [S13527].
5. Do not backfill into bidding. Backfill for reporting only, at least
   5 days after the exclusion [S13527].
6. Expect wobble: a week or more of affected clicks can take 1 to 2
   conversion cycles to settle; hold budget near past spend and adjust
   the target meanwhile [S13527].
Data exclusions are not offered for Hotel and Travel campaigns [S13527].

## When the standard move is wrong

- When capacity is capped (Daleel in summer), do not chase the index:
  cut targets looser and let the diary decide.
- Do not scale on a peak week's ROAS. It is inflated by demand you
  did not create; use last year's peak as the comparison.
- Do not read the week after Eid as failure: demand is low everywhere.

## Worked example: Rimal Roastery

Last year's pre-Eid week indexed CPC at 1.35 and conversion rate at
1.22, so CPA was 1.35 / 1.22 = 1.11 times normal. Allowable
new-customer CPA is AED 59.84
([unit economics](unit-economics.md)); the current CPA is AED 52, so
the peak CPA of 52 x 1.11 = AED 57.54 still fits under it. Decision:
lift budget by 20 per cent for the ten days before Eid, then step back
down over a week.

## Failure modes

- Using one flat target across the calendar.
- Discovering the cost surge from the invoice.
- Blaming creative for a seasonal rise in CPC.
- Using a seasonality adjustment for a month-long season, or stacking it
  on a target already raised for the same event (double count).
- Restructuring campaigns in the fortnight before a peak.
- Fixing a broken tag and then deleting the data exclusion.
- Entering the whole of last year's conversion-rate jump when the offer
  this year is weaker.

## Choosing

- Single-day flash sale, Target ROAS Search and Shopping, history of the
  same sale. Fits: a seasonality adjustment sized below last year's
  index. Does not fit: raising the target by hand (it lags). Near
  alternative: a budget lift only: safe, but bids may lag the jump.
- Ramadan month for a restaurant group. Fits: evening scheduling from
  hour data, budget lift, stepped targets, no adjustment. Does not fit:
  a seasonality adjustment (over 14 days). Near alternative: a separate
  Ramadan campaign: adds a learning flag at the start, so only with
  enough volume.
- Agency with 12 client accounts in one manager and a shared mega-sale.
  Fits: one manager-level adjustment for a campaign type plus a
  per-account check. Does not fit: twelve edits by hand. Near
  alternative: client-by-client when only three are affected.
- Tag broke on day 3 of a 10-day peak. Fits: data exclusion plus a
  tracking fix plus a watch on spend. Does not fit: cutting the target to
  "compensate". Near alternative: pausing: loses the demand.
- Small account under about 30 conversions a month. Fits: manual bids or
  Maximise Conversions with a budget cap; no adjustment (little data to
  scale) [judgment]. Near alternative: the small-account playbook.
