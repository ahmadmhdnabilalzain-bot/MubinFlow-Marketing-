# Break-even return, incremental return and budget cuts

Verified: 2026-12-14 for the platform lift lines (Meta and Google
help pages read that day [S18304][S18305]); 2026-12-11 for the rest.
Methods: Google's geo-experiment paper and the
Meridian GeoX guides [S73] [S74] [S75] [S76] [S77]; the measurement
pack's incrementality file holds the platform minimums.

## When to use

A finance or owner request to cut media by a percentage; a platform
report that ranks lines by return; any argument about whether a line
"works". It gives the rule, the arithmetic, the order of cuts and the
staging. How to design the test that settles it is in
[geo test power](geo-test-power.md).

## The three returns

1. **Platform return** (reported revenue over spend, usually last
   click): a count of sales the platform touched. It includes sales
   that would have happened anyway.
2. **Incremental return** r: extra revenue caused by the spend, over
   the spend. Only a controlled comparison measures it
   ([measurement](../../measurement/incrementality.md)).
3. **Contribution return**: incremental revenue times the margin that
   survives variable costs, over the spend. The money question.

Lines with high platform return and low incremental return: brand-name
search, retargeting, email to existing buyers. Lines with low last-click
return and real effect: video, outdoor, radio, creators, and anything
that works through memory or store visits.

## The break-even rule

Break-even incremental return r* = 1 over the margin on revenue.

- Margin 41 per cent: r* = 1 / 0.41 = 2.44.
- Use contribution margin (after product cost, delivery, returns,
  payment fees) when the client has it. It is lower than gross margin,
  so r* is higher: at 30 per cent, r* = 3.33. State which margin.
- Above r* the next dirham of media earns more than it costs; below it,
  it does not. A line can be below r* and still be right to keep where
  it builds demand the other lines harvest; that is a claim to test,
  not to assume.

## What a cut does to margin

Cutting spend S from a line whose incremental return is r:

    change in margin = S x (1 - m x r)

(saved S, lost revenue S x r, lost margin m x r x S). It is positive
(the cut helps) when r is below r*, negative above.

Worked, an invented home retailer (not a client): margin m = 0.38, so
r* = 2.63. A cut of AED 1.0 million:

- at r = 1.5: 1.0 x (1 - 0.38 x 1.5) = +0.43 million (cut helps);
- at r = 2.63: 0;
- at r = 3.5: 1.0 x (1 - 0.38 x 3.5) = minus 0.33 million (cut costs).

The finance chief gets a range, not a point: "a 1.0 million cut moves
margin between plus 0.43 and minus 0.33 million depending on a return
we have not measured; the test below narrows it". The r values are
labelled assumptions until measured.

## Reading a platform table

Given a half-year table of spend and platform return for a retailer
(Zaytoun Living, invented): brand search 0.5m at 18; non-brand search
1.0m at 5; paid social 1.5m at 4; online video 1.0m at 1.6; outdoor
and radio 0.7m, no return available; programmatic display 0.3m at 0.9.
Total 5.0m. Margin 38 per cent, r* = 2.63.

1. **Never cut by platform return.** Ranking lines by it cuts video and
   outdoor (they look worst) and protects brand search (it looks best).
2. **Brand-name search at 18** is mostly demand that existed. Its
   incremental return is unknown and probably far lower. Test by area:
   switch the brand bidding off in matched areas and read total
   revenue, not search revenue (the ads shield the brand from rivals
   bidding on its name, which the test also reveals). Do not cut it
   nationally on the platform number, and do not defend it on it.
3. **Programmatic at 0.9** is below break-even even if every reported
   sale were caused: 0.3 x 0.9 = 0.27m of revenue, x 0.38 = 0.10m of
   margin for 0.3m of spend, a loss of 0.20m. Cut now, after a check of
   viewability and invalid-traffic reports, because even the best case
   loses.
4. **Online video at 1.6, outdoor and radio** carry effects last click
   cannot see. They are tested, not cut on the table: by geo, or by
   store-traffic counters where stores have them (a counter reads
   footfall that sales lag).
5. **Non-brand search at 5 and paid social at 4** read above r* on the
   platform; their incremental return is unknown. Protect them while
   the test runs; they are the first tests.

## Reading a past pause

A pause the client already ran is evidence only if you size it. Worked
(invented): paid social paused 6 weeks in two emirates holding 4 per
cent of revenue; revenue there fell 3 per cent against matched areas,
with a 95 per cent range of minus 8 to plus 2.

- Sales in those areas for the weeks: 120m x 4% x 6/52 = 0.55m.
- Revenue fall: 3% of 0.55m = 0.017m; range 0.044m fall to 0.011m rise.
- Spend avoided there, if spend ran in proportion to revenue
  (labelled assumption): paid social 3.0m a year x 4% x 6/52 =
  0.0138m.
- Return implied: 0.017 / 0.0138 = 1.2; range from 0 (a rise reads as
  no effect) to 0.044 / 0.0138 = 3.2.
- Break-even 2.63 sits inside 0 to 3.2: the pause neither clears nor
  condemns the line. Say so. Check its power with the noise: with
  weekly area noise of 5 per cent, 2 treated and 2 control areas, 6
  weeks, the standard error is 5 x 1.41 / sqrt(12) = 2.0 points and the
  smallest effect it could see at 80 per cent power is 2.8 x 2.0 = 5.7
  points. A 3-point fall was below what it could detect.

## What to cut, protect and test

- **Certain cuts now**: lines below r* even on their own report;
  duplicated reach; spend with no owner or no tracking.
- **Protect**: lines whose cut would starve a test, and lines in a peak
  window until the test reads.
- **Test**: every line above r* on the platform and every line the
  platform cannot see. Brand search by holdout; paid social, video and
  outdoor by matched-area test ([geo test power](geo-test-power.md)).
- **Stage**: cut the certain lines first; start the tests in the first
  month; read at the test's end; decide next year's mix then. A full
  immediate percentage cut is a bet that average r is below r*.

### Cut order, dependency, repeat value, revisit trigger

1. **Order.** Cut by incremental return, lowest first, adjusted for
   seasonality and lag (a line feeding a peak is cut after it). Set a
   floor per line below which it is not cut (a minimum that keeps the
   audience and the learning). Write the decision record: who decided,
   the date, the rule used. [judgment]
2. **Dependency chain.** Prospecting feeds retargeting and branded
   search. After a cut, expect those lines to fall after a lag, about
   2 to 6 weeks for a short purchase cycle, longer for a long one
   [judgment]. Read them only after it. Do not credit them with a
   saving that is really a delayed loss. When a feeder shrinks, the
   pool of the line it feeds shrinks after the lag. Write the rule
   that sets that line's budget and frequency cap from the pool, not
   from its platform return: budget = pool x frequency cap x cost
   per thousand over 1,000. Write the trigger: when the pool stays
   below a stated size for 7 days, the budget drops to the rule. The
   start date of the feeder's cut is chosen so the pool falls clear
   of a peak ([effective date](
   ../playbooks/budget-forecast.md), step 10).
3. **Optimal spend.** Count repeat purchases (lifetime contribution),
   not first-order return only: a line below r* on the first order may
   clear it over the customer's life. Show both returns side by side
   against r* (the method is "Ceiling from life value", step 6c of
   the [forecast](../playbooks/budget-forecast.md)). Beyond the range
   already tested the extrapolation is unsafe: say where the tested
   range ends.
4. **Revisit trigger.** If the client refuses the test, write the
   trigger that reopens it: a date or a signal and threshold (for
   example, new customers below the pre-cut band for three weeks).

Worked case (made-up, a language school, margin 55 per cent, r* 1.8): cut AED
90,000 over three lines: prospecting video (r 1.2, repeat adds 40 per cent of
first-order value, so r 1.7 with life value), retargeting (platform 9, fed by
video), brand search (platform 14). Order: cut brand search by a tested share
only after a holdout; retargeting follows video down after about 4 weeks, so its
cut waits; video has a floor of AED 30,000 to keep the audience. Cut AED 40,000
from video now, staying above its floor, and hold the rest; read retargeting at
week
6. Test refused: reopen on 1 June or if enrolments fall 10 per cent
below the band for three weeks. Record: owner, date, rule. [judgment]

## Mix models

A mix model on 31 months (about 134 weeks) is below the three years
that national models want, with openings and sale events overlapping.
Use it only to generate hypotheses to test. Say what it cannot tell:
the lagged effect of brand spend inside the window, and the effect of
lines that never varied.

## The calendar and the saving

Method: turn each stage into a date, then check each date against
Ramadan, Eid and the sale peaks before it is promised. Worked
(invented; the owner asks on 4 January 2027; Ramadan about 8
February to 9 March, Eid al-Fitr break about 9 to 12 March, Eid
al-Adha about 16 May; all estimates until announced):

| Stage | Date | Check |
|---|---|---|
| Certain cuts live | Mon 11 Jan | clear of Ramadan |
| Areas matched, rule fixed | Fri 29 Jan | desk work, fine |
| Six weeks from Mon 1 Feb | 1 Feb to 14 Mar | crosses Ramadan: no |
| Test starts after the Eid break | Mon 15 Mar | |
| Test ends (6 weeks) | Sun 25 Apr | clear of Eid al-Adha |
| Read, then decide | Fri 7 May | before 16 May |
Pre-period weeks come from before Ramadan, not from the fasting
month. If the moon sighting moves Eid by a day the start moves one
day; if the test would cross a date it is cut or moved, not read as
if the calendar were flat. The saving by the year end counts months
live: a cut live from 11 January saves 11.6 / 12 of its annual
figure; a line held to 7 May saves 7.8 / 12 of it, less the test.

Show the saving by the year end as a range under the requested cut, net
of the tests' own cost (test areas that go dark lose sales at r).
Brand effects lag: read them over about six months, not six weeks.
Geo tests are weak where shoppers cross emirate lines; where leakage
is likely use a time-based on/off or a customer-level holdout
([geo test power](geo-test-power.md)).

Tripwires that reverse a cut: store traffic in test areas down more
than a stated percentage for three weeks (set the percentage from the
noise, about twice the weekly standard error); brand-search share of
search falling; new-customer count below the pre-test band. [judgment]

Both chiefs get a line they can sign: "We cut what loses on any
reading now; we test the rest on a stated design; the full cut stays
off the table while the test reads, because above r* of [number] it
costs more than it saves."

## What the data cannot tell you

Name it: effects below the test's detectable size; effects beyond the
window; spill from an area to another; whether a cut line was
protecting another. An analyst re-computes every figure before it goes
out.

## Platform lift studies

Both platforms run a randomised test and report the gap between the
group eligible to see the ads and a control that is not.

1. Meta Conversion Lift: test and control are randomised, and the
   result is intent-to-treat, so the test group counts people who were
   eligible even if they never saw the ad; this is conservative on
   purpose [S18304]. Its guide wants a campaign that began in the
   past year with 5,000 USD or more of spend and at least 500
   conversions on a 1-day click, 7-day click or 1-day view setting;
   campaigns over 90 days are prorated. Self-serve also needs the
   Conversions API sending an event with Event Match Quality above 5,
   or a supported low-funnel or app-install source [S18304]. There is
   no fee, but the campaigns may have budget minimums [S18304].
   A small client may not reach the floor; check before promising one.
2. Google Conversion Lift: user-based (split by aggregated attributes,
   such as age and gender) or geography-based (supports offline data).
   It is not on every account; where absent, the client asks Google
   in writing to open it. Reports: incremental conversions, relative lift,
   incremental value, incremental cost per action and incremental
   return on ad spend (iROAS) for the user type; iROAS, incremental
   conversions, value and cost for geography [S18305].
3. Platform lift answers one platform's ads in its own audience; it
   cannot answer the cross-channel cut, so use it as an input to the
   geo test or the mix model, not as the verdict.

## Choosing

- Spend under the platform's lift floor, one market: fits a geo test
  or a time-based on/off ([geo test power](geo-test-power.md)); does
  not fit a platform lift study (it will refuse the campaign).
- One platform holds most spend, with signal quality in place: fits
  that platform's lift study; near alternative, a geo test, which also
  sees cross-channel spill.
- Offline sales matter: fits Google geography-based lift or a geo
  test; does not fit user-based lift.
- Two years of weekly data and several channels: fits a mix model,
  calibrated with a lift result ([MMM scoping](../library/g9/mmm-scoping.md)).
