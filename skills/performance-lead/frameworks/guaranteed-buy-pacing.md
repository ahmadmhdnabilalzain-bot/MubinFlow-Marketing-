# Delivery pacing for guaranteed and direct buys

Verified: 2026-12-14 (MRC guideline and Ad Manager SupplyChain page read
that day [S49][S50]). Use when a flight is sold by impressions, plays
or days (a publisher takeover, a sponsorship, a fixed-rate banner,
an app placement) and delivery is behind or ahead. Budget pacing for
auction channels is in
[allocation and pacing](allocation-and-pacing.md); this file is about
delivery against a contract.

## Read two ratios, not one

- **Spend ratio:** actual spend to date over planned spend to date.
- **Delivery ratio:** actual impressions (or plays) to date over
  planned to date, counted by the agreed counter. Name the counter
  in the plan: the buyer's ad server or the publisher's. Two
  counters never match exactly; settle the tolerance in the order,
  before the flight, not after a dispute [judgment].

Act at a delivery ratio below 0.85 or above 1.10 [judgment]. Under-
delivery is a make-good question; over-delivery is a cost question if
the rate is per day and a waste question if the cap is hit early.

## Check order when delivery is behind

1. **Plan arithmetic.** Does the budget at the agreed rate buy the
   goal? Goal impressions = cost / CPM x 1,000. A goal that the money
   cannot buy is a plan fault, not a delivery fault.
2. **Dates.** Start, end and daily caps as booked; creative approved
   on the start date; the tag live (a late tag is the commonest cause).
3. **Targeting pool.** Multiply the filters (location, language,
   age, interest, device, daypart), estimate the pool, and compare it
   with the goal. A pool smaller than the goal needs frequency far
   above the cap to deliver; widen a filter, or cut the goal.
4. **Frequency and pacing caps.** A tight cap on a small pool stalls.
5. **Counting.** A tag or pixel that fires late or twice moves the
   counter; compare against the publisher's report for the same
   hours in the UAE time zone.
6. **Demand curve.** A sale, Ramadan evenings, a news peak or a
   school holiday moves supply; read last year's curve
   ([seasonality](seasonality-auction.md)).

Change one thing, log it, and read the next day's delivery.

## Rules

- Ask for a delivery report every week of a flight, and the final one
  within the days the order states; chase before the invoice is
  paid, not after.
- Where delivery ends short, the remedy is the order's: more days at
  no charge, a credit, or a rate cut. If the order is silent on it,
  that is a gap for the next order
  ([contract checklist](../checklists/agency-vendor-contract.md)).
- Viewable impressions follow the counter's own rule; the industry
  standard counts a display impression viewable when half the pixels
  are in view for one continuous second, and a video impression when
  half the pixels are in view for two continuous seconds [S49] (read
  from the MRC guideline on 2026-12-14). Write
  which rule the order uses.
- Where an ad travels through resellers, ask the publisher for the
  seller lines that authorise them; a node not listed in the
  publisher's file can be treated as unauthorised: the SupplyChain object
  lists the sellers and resellers a
  buyer can check against ads.txt and sellers.json [S50].
- The person places and signs every order; you check the numbers.

## Advanced reads [judgment]

- **Required run-rate.** Remaining goal divided by remaining days, against
  the planned daily rate; if it is more than 1.25 times the plan, no
  setting change will recover it and the make-good conversation starts
  now, not at the end.
- **Back-loaded flights.** Some inventory (a takeover, a sponsorship)
  delivers by date, not by count; judge those on days live and share of
  voice, not on the delivery ratio.
- **Counter gap.** Compare the buyer's and publisher's counts for the same
  three days; a gap over the tolerance in the order is raised before
  more delivery, with both logs attached.
- **Make-good value.** Value extra days or a credit at the contracted
  rate, not at a rate card, and check the make-good lands in a period
  with comparable demand (not after Eid week).

## Reporting over-delivery

Numbered check, run before the figure goes in any report:
1. Write planned and delivered side by side, by the named counter, for
   the same dates in the UAE time zone, and the ratio (delivered over
   planned).
2. Say who pays. Fixed price or per-day rate: the client pays the same,
   the extra is free, and the report says so. Per-impression or
   auction spend: the extra is a cost; show spend against the
   envelope. Google allows a day up to twice the daily budget but caps
   the month at 30.4 times it [S1]; Meta may run a day up to 75 per
   cent over [S2]. A month inside the cap is not a fault.
3. Test the extra for value: frequency against the cap, the share
   outside the target audience, and cost per qualified result on the
   extra days against the plan's days [judgment]. Extra reach with the
   same or worse cost per qualified result is not a gain.
4. Name the cause (pool larger than planned, cap missing, a late
   count, demand peak) and one action with an owner and a date.
5. Never write "ahead of plan" as the headline; write the ratio and the
   value test.
Worked: 200,000 impressions sold on a per-day rate; 248,000 delivered,
ratio 1.24. Cost to the client: unchanged. Frequency 6.1 against a cap of
4; qualified lead cost on the extra days AED 140 against AED 95 in plan.
Report: "delivered 124 per cent; the extra 48,000 impressions are free
but cost more per qualified lead; ask the publisher to apply the cap of
4 from tomorrow". Platform limits: [platform specs, ads](
../../platform-specs/SKILL.md).

## Choosing

- Under-delivering with a pool smaller than the goal: widen one filter or
  cut the goal; do not raise the cap. Near alternative: add a second
  placement.
- Under-delivering with a tag fault: fix the tag, then ask for the make-
  good days from the first live date.
- Over-delivering on a per-day rate: ask whether the cap can be set;
  over-delivery rarely earns a refund.
- A sponsorship with no count: agree a proof (screenshots by date, share
  of voice report) in the order before it starts.
- Small budget: avoid guaranteed buys; use an auction channel where the
  system paces itself.

## More traps

- Accepting a report with no date stamp or time zone.
- Judging a three-day flight on daily pace.
- Paying the invoice before the final delivery report.
