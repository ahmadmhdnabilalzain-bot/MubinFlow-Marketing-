# When to call a lift test, and how to read it

Verified: 2026-12-14 (platform minimums read that day [S18204], [S15708];
the design steps are the agency's own method [judgment])

Use when a number looks too good, a large move of money rests on a
platform's own claim, or someone says the ads "caused" a result. Do
not use it to settle a small spend, to rescue a broken tracker, or
when nothing you learn would change what you do.

## The idea

A lift test withholds the ads from some markets or people and
compares. It is slow and it costs the sales you hold back, so it is
for decisions that are big and unclear, not for curiosity. The
`lift` package designs the test, says what it can see before you
spend, and reads the result with a range. The incrementality
[holdouts](incrementality-and-holdouts.md) file says every plan needs
a design; this file says when the design is a real test.

## Call one when

- **A line is big and its proof is thin.** A line holds about a fifth
  of the budget, or you are about to raise it by more than a third,
  and its return rests on the platform's count [judgment].
- **Platforms and the till disagree.** The over-claim ratio from the
  [weekly review](../playbooks/weekly-review.md) stays above about
  1.4 for a month, and the channel is retargeting, brand search or an
  automated format that finds people who would have bought anyway.
- **A claim of cause is wanted.** A board, a client's finance lead or a
  rep's pitch asks for "what did the ads add". Say what the test can
  and cannot answer before it starts.
- **Cutting is on the table.** A test that shows no clear lift on a
  large line is the strongest reason to cut it.

## Do not call one when

- The smallest lift it can see is bigger than any lift the channel has
  plausibly earned. The power check says this before spend: if it needs
  a 40 per cent lift to show, the answer will be "no clear lift"
  whatever the truth.
- There are fewer than about eight clean weeks of history before the
  start; the tool answers "too noisy" and you have lost a month.
- The test would run across Ramadan, Eid, the Dubai Shopping Festival
  or White Friday and the held-out markets do not share the shock.
  Move the window or use the audience design.
- The decision is already made, or reversible in a week for free.

## Choose the design

1. **Audience holdout** when the client has a consented list and the
   platform can withhold a random slice (often 10 per cent). Cleanest
   cause; ask the PPC specialist for the sample sums.
2. **Geographic test** when it cannot. Matched markets are chosen on
   how well they tracked each other before the test, scored on days
   held out of the fit.
   - The default list is the seven emirates. Emirates share
     commuters: a Dubai test with Sharjah or Ajman as control leaks,
     and the tool warns. When it warns, use an audience design or
     a holdout inside the audience instead.
   - Never match on size alone.
3. **Platform lift study** for brand reach on one platform when the rep
   states the minimum spend and you accept their method. Meta's guide for
   Conversion Lift is USD 5,000 and 500 conversions in a campaign from
   the past year [S18204]; Google's Conversion Lift is not open to
   every account [S15708]. Most small UAE accounts fall under both
   [judgment]: use the geo design.

## Run it

1. State the decision and the number that would change it.
2. Run the power check: smallest detectable lift for this budget and
   length, the extra sales that means, and the return the spend must
   produce to show. Done when that bar is believable.
3. Lock markets, dates and the outcome, taken from the client's own
   record, not platform conversions. Change nothing else in those
   markets for the duration.
4. Run at least one full buying cycle plus a quiet tail.
5. Read the result.

## Reading the result

- **Lift.** Report lift, extra sales and return on spend, each with its
  interval. The interval is the finding; the middle is a guess.
- **No clear lift** means the range includes zero. It does not mean the
  ads did nothing; it means this test cannot tell. Say so to the
  client, then decide on cost.
- **Decline** is a real answer: sales fell where ads ran, so check the
  design before you believe it.
- **Too noisy** means the history was too short or too jumpy. Do not
  act; gather weeks or shorten the question.
- The answer holds for the markets and weeks tested. Do not carry it
  to another season or country without saying so.
- Attribution models share out credit; they do not prove cause. Only a
  test like this one does.

## Worked mini-example: Rimal Roastery

Retargeting reports a platform return of 6 against a break-even of
2.58, and holds 18 per cent of Meta spend. The over-claim ratio has
sat at 1.5 for six weeks. Audience holdout of 10 per cent is possible,
so call it. The power check says a 12 per cent lift is the smallest
visible at four weeks; if the true lift is smaller, the test will say
"no clear lift" and the money has still bought the answer that
retargeting is not worth scaling. Decision before the start: if the
range is wholly under the break-even return, cut it to a defensive
floor.

## Choosing

- Large retargeting or brand search line: an audience or geo holdout
  before any raise. Does not fit: a line under a tenth of spend.
- Platform lift study offered by a rep: take it as supporting evidence
  and ask what it cannot read; do not let it replace a holdout you
  control ([incrementality](incrementality-and-holdouts.md)).
- Prospecting on a new brand: no lift test in the first eight weeks; read
  new-customer share and blended revenue instead.
- Peak-season line: a test that runs across Ramadan or White Friday needs
  controls that share the shock, or wait for the quiet weeks.
- Client wants a test for "proof": say what a null result will mean
  before the money is committed.

## More traps

- Stopping a test early because the first week looks good.
- Choosing control areas by size only.
- Reading a null result as "the channel does nothing" when the test could
  not see a lift of the likely size.

## Failure modes

- Reading "no clear lift" as "no effect", then cutting a good line.
- Reading a small positive middle as proof when the range crosses zero.
- Changing the offer or budget in test markets mid-test.
- Running a test the budget cannot power so a decision can wear its
  name.
