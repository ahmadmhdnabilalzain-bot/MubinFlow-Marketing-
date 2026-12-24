# New brand, several platforms: the split and the test design

Verified: 2026-12-14. Platform pages read 2026-12-14: Google [S18202],
Meta [S18201], TikTok [S18213]; the split arithmetic is the agency's own
method.

Use when a brand with no channel history gets one monthly figure and
the client wants Google, Meta, TikTok (or more) from day one. Not for
a brand with two or more months of channel data: use marginal returns
([allocation and pacing](allocation-and-pacing.md)).

## The rule

With no history, a split by percentages is a guess. Fix it by two
checks, then call the rest a test.

1. **Can each channel buy enough results to learn?** Minimum monthly
   budget for a channel = results it needs x the cost per result you
   expect there. The results needed are planning inputs, not
   rules. Google's help says to judge a strategy over a period with
   at least 30 conversions, a month or longer, and 50 for Target ROAS:
   an evaluation guide, not a start condition [S18202][S4003].
   Meta says an ad set leaves learning
   after about 50 results in the week after a significant edit
   [S18201] (Shops ads: 17 website and 5 Meta purchases); TikTok
   says volatility falls after about 25 results or 7 days [S18213].
   Both are learning guides, not minimums to run.
   Quote each as the platform's page words, never as a rule.
   Use the pack's expected cost per result for the sector,
   or the allowable CPA if none, as the price.
   Done when each channel line shows needed results, expected cost,
   and minimum budget.
2. **Is the channel's role clear?** Capture (search, existing
   demand) gets money first, up to the volume that exists; creation
   channels (Meta, TikTok) get what is left after the test line
   ([channel roles](channel-roles.md)).

A channel whose minimum exceeds its share does not run in month one.
Splitting thinner makes every channel noise, and a noisy channel
tests nothing [judgment].

## Worked split: Noor Kitchenware (fictional), AED 60,000

Allowable CPA AED 140 on contribution. Expected cost per result:
Search 110, Meta 150, TikTok 190 (all [judgment], first month).
Minimum for 30 results: Search 3,300; for 50 results: Meta 7,500;
TikTok at about 25 results in 7 days needs about 4,750 a week,
which is 19,000 a month, more than a 15% share.
- Search: 30,000 (capture; brand and non-brand separate).
- Meta: 18,000 (prospecting plus a small retargeting campaign).
- Test line: 9,000 (15%), all to TikTok as a 4-week test with a
  pre-stated end.
- Reserve: 3,000 (5%), moved only by the performance lead. Test and
  reserve shares: [allocation and pacing](allocation-and-pacing.md).
TikTok is a test, not a channel, in month one: it cannot reach 25
results in 7 days on its share, so read it on cost per qualified lead,
never on the platform's stability signal.

## Test design for the new brand

Write before launch, in the `budget-allocation` note:
1. Question: "Does channel X deliver qualified results at or below
   the allowable CPA after adding the cost of leads that do not
   qualify?"
2. One class of change at a time; order: tracking, offer and page,
   creative, audience, then channel.
3. Cells: each channel is a cell with its own conversion event and
   its own budget; do not move money between cells mid-test.
4. Read-out date: after the longer of 14 days and one conversion
   cycle, plus the learning period.
5. Decision rule per cell: keep when cost per qualified result is at
   or below the allowable CPA and holds in the second week; cut when
   it is above 130% after 30 results [judgment]; extend once only if
   results are under the minimum, and say so.
6. Small counts: a gap between two channels on a few dozen results
   is not a result. Use the interval method in the measurement pack
   ([small samples](../../measurement/small-sample-decisions.md),
   [intervals](../../measurement/intervals.md)).
7. Overlap: platform counts add up to more than orders. Compare
   against real orders or CRM leads; after eight clean weeks, a lift
   or geo test ([when to call a lift test](when-to-call-a-lift-test.md)).
8. Spend for a target: check the result volume the whole envelope
   can buy before promising one
   ([spend for target](../../measurement/spend-for-target.md)).

## When the standard move is wrong

- A founder who insists on all three channels: keep all three but
  label two of them tests with a ceiling and an end date, and put it
  in writing. The envelope is the client's decision.
- A brand with a physical launch date: front-load Search and Meta
  retargeting, and delay the creation channels until tracking passes.

## Failure modes

- Equal thirds; each channel starves.
- Judging TikTok on the platform's own learning status.
- Reading the first week; day-three numbers are noise.
- Adding the test line to a channel's line and counting it twice.
