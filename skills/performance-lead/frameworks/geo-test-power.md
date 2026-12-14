# Power of a geo test when weeks are correlated

Verified: 2026-12-14 (pages read 2026-12-14: [S18205], [S18206],
[S18207], [S18204]; Meta GeoLift's own pages need a login and were not
read [unverified]).

Use when you sign a test design that compares weekly sales in treated
and control markets (a synthetic control, matched markets, a
before-and-after on a fitted baseline). The
[lift test](when-to-call-a-lift-test.md) file says when to call one;
the [holdouts](incrementality-and-holdouts.md) file says every plan has
a design. This file says how to size the test honestly.

## The trap

A series with autocorrelations that are not near zero is not random, and
a test that assumes independence assumes what the data deny [S18206].

The usual sum treats each week as an independent look. Weekly errors
are not independent: a week that runs high is followed by another that
runs high. Count them as independent and the test seems stronger than
it is; the smallest lift it can see is understated, and a lift that
could not have been seen is reported as a finding.

## Method

1. **Get the weekly error.** Fit the control on history, hold four to
   eight weeks out, and take the root mean square of the weekly
   percentage error. Call it s.
2. **Get the week-to-week correlation, r**, of those held-out errors.
   With four points r is a guess: also take it from placebo windows,
   running the same design on 8-week stretches of history where
   nothing ran, and use the spread of those placebo lifts directly as
   the standard error when you have at least 8 placebos [judgment].
3. **Effective weeks.** n_eff = n x (1 - r) / (1 + r), for n weeks in
   the window.
4. **Standard error of the lift.** SE = s / square root of n_eff.
5. **Smallest lift seen.** About 2.8 x SE (a 5 per cent two-sided test,
   80 per cent power). This is the minimum detectable lift.
6. **The lift needed to pay.** Break-even lift = media cost /
   contribution rate / base sales in the window.
7. **Compare.** If the smallest lift seen is under the lift needed to
   pay, the test can see a payback lift. If not, it cannot, and the
   plan changes (longer window, more markets, bigger spend, or no
   test). If the smallest lift seen is above the effect a rival or
   the platform claims, say plainly that the test cannot see it.

The formula in step 3 is the usual first-order rule for an AR(1)
series; the exact variance of an 8-week mean at r = 0.4 gives about
4.5 per cent where the rule gives 4.8. Quote the rule's number and call
it cautious [judgment].

## Worked example: Dune Electronics (fictional)

Weekly UAE sales AED 2.0 million, contribution 40 per cent, media AED
250,000 over 6 weeks, weekly error s = 4.0 per cent, r = 0.5. Board
decides on 21 October 2027.

- Break-even lift = 250,000 / 0.40 = AED 625,000 over a base of 2.0 x 6
  = 12 million: 5.2 per cent.
- n_eff = 6 x 0.5 / 1.5 = 2.0; SE = 4.0 / 1.41 = 2.83 per cent;
  smallest lift seen 2.8 x 2.83 = 7.9 per cent.
- If r is wrongly set to zero: SE = 4.0 / 2.45 = 1.63, smallest lift 4.6
  per cent, under 5.2: the test would look able to see a payback lift.
  It cannot. That is the trap.
- Reading: the smallest lift seen (7.9) is above the lift needed to
  pay (5.2). The plan changes before spend: media of AED 400,000 gives
  break-even 8.3 per cent against 7.9, a bare pass; or more markets in
  the donor pool to lower s; or no test, and "not read" written on the
  line.
- Calendar: last data day 21 Oct - 10 = 11 Oct. A 4-week tail ends 26
  Sep (Sunday), so the 6-week window ends 29 Aug and starts Monday 19
  Jul. Method: count back from the decision date, one step at a time.
- A 4-week tail for carry-over: n = 10 gives n_eff 3.33, SE 2.19, 6.1
  per cent. Pre-register the tail as a separate read.

## Design rules the power check depends on

- **Control from far away.** A neighbouring emirate with a high
  correlation is the trap: commuters move across the line, so ads in
  one leak into the other. Choose emirates that do not share
  commuters, or switch to an audience holdout when none qualifies.
- **Fit before spend, judge on held-out weeks**, never on the fit
  period.
- **Name the shocks.** Exclude promotional festival weeks from the fit
  (they run in the UAE only); keep Ramadan in the fit if every country
  shares it, with the country alignment checked; treat a holiday that
  differs by country (Eid al-Adha) as a named week with a dummy or an
  exclusion, with the date marked as an estimate until announced.
- **Move any promotion in the treated market**: a same-week UAE-only
  sale breaks the test. Cancel it or move it outside the window.
- **Outcome from the client's ledger**: delivered store sales, VAT
  excluded, not platform conversions.

## Decision rule, written before launch

- At or above the lift needed to pay: keep, scale in steps.
- Between the smallest lift seen and the lift needed to pay: visible
  but not paying in the window; judge on the post-period, then cut or
  hold by a third.
- Below the smallest lift seen: "no effect seen at this size"; cut by
  a third and not to zero.

## What the test cannot say

Other countries, long-run brand effect, or any one channel inside the
mix. "Incremental" is used only where this design read it; otherwise
write "platform-reported". Tools: the CausalImpact method for the
fitted baseline [S51]. Its page states the limit: the controls must not
have been affected by the ads, and the control-to-treated relation seen
before the test is assumed to hold after it [S18205].

## Failure modes

- Counting every week as independent.
- A control picked on correlation alone.
- A window that holds a market-specific festival or sale.
- Reading "no clear lift" as "no effect".

## Choosing

Pick the design from the brief, not from the tool at hand.

- **Ads on one platform, user-level lift available**: Meta's
  Conversion Lift splits people at random into a test group and a
  control group and needs, as a guide, a campaign in the past year with
  USD 5,000 of spend and 500 conversions, and a signal quality
  condition [S18204]. Most UAE accounts cannot meet it; if the account
  cannot, a geo design is the next step.
- **Several channels, one outcome in the client's ledger**: a geo
  design, sized by this file. Google's GeoX tool designs and reads geo
  experiments and returns the budget and smallest detectable effect a
  design needs [S18207]. Set that effect against the lift needed to pay.
- **Markets that share commuters, or fewer than a handful of units**:
  no geo test; an audience holdout, or "not read".
- **The test cannot see a payback lift**: change the plan before
  spend; never run it to learn what it cannot show.

Method sources read 2026-12-14: the CausalImpact page [S18205], the NIST
note on autocorrelation [S18206], the GeoX introduction [S18207]. The
n_eff rule and the 2.8 multiplier remain textbook values [judgment].
