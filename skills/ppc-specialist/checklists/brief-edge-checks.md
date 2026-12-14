# Checklist: the brief's facts at the edge

Verified: 2026-12-14 (Google budget rule read [S15900]; match-type page
read [S16913]; AI Max page read [S116]. The arithmetic and the order of
the checks are the agency's own method [judgment].)

Run when a plan or build is written from a brief, and again before
go-live ([pre-launch](pre-launch.md)). Each check ends with a line in
the `campaign-build`. Platform limits by placement and field are in
[platform specs, ads](../../platform-specs/SKILL.md); tracking and
metric definitions in the [measurement pack](../../measurement/SKILL.md).

## 1. Apply a documented platform limit to the brief's facts

1. Name the limit and its source (page and date).
2. Write the brief's figure beside it and do the sum.
3. If the figure breaks the limit, the limit wins: change the build,
   never the limit, and tell the plan owner in one line.
4. If no setting can meet the brief, say so and write the manual
   check that covers the gap, with its hours and owner.

Worked: the brief gives a monthly cap of AED 3,000 and asks for "AED
100 a day". A monthly limit is 30.4 times the average daily budget and
a day can reach twice it [S15900]. 100 x 30.4 = AED 3,040, above the
cap. 3,000 / 30.4 = 98.7, so the daily budget is AED 98 (98 x 30.4 =
2,979). One day can still reach AED 196. If the client's cap is a hard
AED 100 per day, no budget setting meets it: write the daily spend
read at the agreed hours and send the gap to the account manager.

## 2. Use the client's stated figure over a default

1. A figure the client states (allowable cost, margin, close rate,
   floor price) replaces any benchmark or pack default in the plan.
2. Test it once against break-even from the client's own costs
   ([break-even](../frameworks/break-even.md)). Write both figures.
3. If the stated figure is above break-even, say so with the sum and
   still record the client's figure as theirs; do not swap it
   silently for the default.
4. Bid target 10 to 20 per cent on the safe side of the figure used.

Worked: the pack default for the sector says AED 90 a lead; the client
says AED 120. Contribution is AED 900 an order at 20 per cent lead to
sale: break-even per lead is 900 x 0.20 = AED 180. 120 is inside it, so
120 is the allowable cost and the bid target is AED 100 (about 17 per
cent inside). The default 90 is not used and is not mentioned as the
target.

## 3. Marginal cost check before more spend

1. Take two reads a conversion cycle apart: spend and results.
2. Marginal cost = change in spend / change in results. Average cost
   is not the test.
3. Compare marginal cost with break-even. Above it, the step does not
   go ahead; try half the step, or hold.
4. Write the result in the plan next to the average, never alone.

Worked: spend AED 10,000 gives 100 leads (average AED 100). A step to
AED 14,000 gives 120 leads (average AED 117). Marginal cost = 4,000 /
20 = AED 200 against a break-even of AED 150. The step fails; hold at
AED 10,000, or test AED 12,000 and read again
([scaling rules](../frameworks/google-scaling-rules.md)).

## 4. A contract's match-type ban

1. Copy the clause into the `campaign-build` word for word, with who
   signed it. The contract wins over a platform recommendation:
   Google advises Smart Bidding with broad match [S16913]; a ban
   overrides that advice.
2. List every route that widens matching: broad keywords, the
   campaign-level broad match setting, AI Max search term matching
   [S116], Dynamic Search Ads and Performance Max search themes.
   Each campaign gets a line: off, absent or not allowed.
3. Read what the ban covers. Phrase and exact keywords still match
   close variants and, for phrase, searches that contain the meaning
   [S16913]. A clause banning "broad" does not ban them; a clause
   banning variants cannot be met on Google: say so to the account
   manager before launch, never work round it.
4. Replace the lost reach with exact and phrase keywords plus negatives
   ([match types](../frameworks/match-negatives.md)); do not enable
   a banned route "for a test".

Worked: the contract bans broad match. The plan has a Search campaign
on AI Max. Search term matching is a broad route [S116], so the build
turns it off or leaves AI Max off; the line reads "broad keywords:
none; campaign broad match: off; AI Max search term matching: off;
DSA: none; PMax search themes: not used". The performance lead checks
these lines at sign-off.
