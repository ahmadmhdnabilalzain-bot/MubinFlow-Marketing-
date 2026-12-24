# Example: sums before the test, Safar Luggage

Invented client for step 4b of the
[effectiveness case](../playbooks/effectiveness-case.md). A UAE online
luggage retailer proposes two things: pause paid social in two
emirates to see if it works, and a claim, "70 per cent of travellers
want hard-shell", from an Instagram poll. All figures invented.

## The geo test, first draft

Proposal: pause paid social in Sharjah and Ajman (treated), keep
Dubai and Abu Dhabi (control), 6 weeks. Weekly noise in the client's
own area sales: 4 points. The effect hoped for: 3 points.

Apply by reading `scripts/test-math.mjs geo 4 2 6 3`:

- Standard error = 4 x 1.41 / square root of (2 x 6) = 1.63 points.
- Smallest effect seen at 80 per cent power = 2.8 x 1.63 = 4.6
  points. A 3-point effect would not be seen.
- Area-weeks needed for 3 points: 28 per arm. The draft has 12.

## Leakage line

Sharjah and Ajman residents shop and commute in Dubai; ads and
deliveries cross the lines. A split by emirate leaks and would read
smaller than the truth. Design changed to a time-based on-and-off in
all four areas: alternate weeks for 14 weeks, 7 on and 7 off in each
area, 28 area-weeks per arm, with the on weeks compared against the
neighbouring off weeks. Said so in the proposal.

## Stop rule

Ends after 14 weeks, or earlier only if sales in off weeks fall below
the lower band (twice the weekly standard error) for 2 weeks running.
Written before the start. The run avoids Ramadan and the Eid breaks;
read date: the Monday after week 14.

## The survey claim

Who was asked: followers who answered a story poll. How many: 180.
How chosen: self-selected followers of the brand.

- Margin for n = 180: 7.3 points (`test-math.mjs margin 180`).
- n for a 4-point margin: 601 (`test-math.mjs n 0.04`).
- Selection bias: followers already like the brand and those who
  answer a poll are keener still. Survivorship: buyers who returned a
  hard-shell and left are not followers any more.
- Verdict: "about 70 per cent of followers who answered, give or
  take 7", not "travellers want". Grade: observed on followers.

Cheapest test that can fail: two ad images, hard-shell against
soft-sided, equal budget, run at least 14 days and until each cell
has 30 purchases. If hard-shell does not win by a margin larger than the noise,
the claim is dropped.
