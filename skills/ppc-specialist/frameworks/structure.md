# Account structure: consolidate or split

Verified: 2026-12-06

Use when building a plan or fixing an inherited account. Default to few
campaigns; split only for a reason from the list below.

## Principle

Automated bidding learns from conversions. Each campaign or ad set needs
the volume stated in [bidding](bidding.md). Spreading AED 18,000 over
twelve campaigns starves all of them.

## Split only for

1. A different goal or conversion action (leads against calls).
2. A different margin or target CPA (laser against injectables).
3. A different language or location with its own budget.
4. Brand against non-brand against competitor terms
   ([brand bidding](brand-bidding.md)).
5. A budget you must control separately (emergency service hours).
6. A different policy risk: keep restricted offers in their own
   campaign so a disapproval cannot stop the rest.

## Do not split for

- Match types alone, devices alone, or every keyword theme when the
  volume per theme is under 100 clicks a month [judgment].
- Audiences inside Meta when each would fall short of the learning
  volume in [bidding](bidding.md):
  merge them and let the platform broaden.

## Meta: budget type and the prospecting split

- Prospecting and retargeting live in separate campaigns. Retargeting
  converts at a lower cost and, left in one campaign, takes the budget
  that new reach needs; it also counts people already on their way
  twice [judgment]. Creative per step:
  [retargeting ladder](meta-retargeting-ladder.md).
- Choose campaign budget when ad sets are alike in value and audiences
  are distinct; choose ad set budgets when you must control each ad set
  or sizes differ greatly ([Meta bids and budgets](meta-bid-and-budget.md))
  [S151].
- Merge thin ad sets into fewer, funded ones before adding ads: a
  starved ad set cannot leave learning [S3].
- Choose Advantage+ or manual set-up on purpose and record why
  ([Meta controls](meta-automation-controls.md)).

## Volume test

1. List each campaign's conversions in the last 30 days.
2. Any campaign under its minimum for its strategy: merge it or change
   its conversion event to a more frequent one.
3. Done when every live campaign meets the minimum or has a written
   reason.

## Recommended shapes by budget (monthly, AED) [judgment]

- Under 15,000: one Search campaign per language, one brand campaign,
  one Meta campaign with two ad sets.
- 15,000 to 40,000: add Performance Max or Demand Gen, one retargeting
  campaign, one test budget.
- Over 40,000: split by product line and funnel stage; add programmatic
  or YouTube reach only with a measurement plan.

## Worked mini-example: Daleel Home Care

Inherited: one campaign, broad keywords. Rebuild as four: Abu Dhabi
non-brand Search, Al Ain non-brand Search (its own budget; weaker
reviews), brand Search, and an annual-contract Meta campaign.
Reason: two cities with different capacity and review strength, and a
contract offer with a different value.

## Pitfalls

- Single-keyword ad groups left over from old advice add upkeep with no
  gain under broad match and Smart Bidding.
- Shared budgets across campaigns of different strategies show as
  misconfigured on Google [S20].
