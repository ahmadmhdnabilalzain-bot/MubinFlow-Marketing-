# Seasonality adjustments and auction dynamics

Verified: 2026-12-06 for dates. Use this when setting targets, budgets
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
2. Set the peak target CPA from the allowable CPA
   ([unit economics](unit-economics.md)) times the index, but never
   above allowable. If the index pushes above allowable, the extra
   demand is not worth buying at that price.
3. Pre-agree budget changes with the client before the window
   ([peak-season plan](../playbooks/peak-season-plan.md)).
4. Use evening ad scheduling and bid adjustments in Ramadan, based on
   your own hour-of-day data.
5. After the window, return targets to normal in steps; a sudden drop
   starves the algorithm.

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
lift budget by 25 per cent for the ten days before Eid, then step back
down over a week.

## Failure modes

- Using one flat target across the calendar.
- Discovering the cost surge from the invoice.
- Blaming creative for a seasonal rise in CPC.
