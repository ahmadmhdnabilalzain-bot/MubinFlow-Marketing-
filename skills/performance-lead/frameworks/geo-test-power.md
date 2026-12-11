# Power of a geo test when weeks are correlated

Verified: 2026-12-11

Use when you sign a test design that compares weekly sales in treated
and control markets (a synthetic control, matched markets, a
before-and-after on a fitted baseline). The
[lift test](when-to-call-a-lift-test.md) file says when to call one;
the [holdouts](incrementality-and-holdouts.md) file says every plan has
a design. This file says how to size the test honestly.

## The trap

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

## Worked example: Wadi Home Stores (fictional)

Weekly UAE sales AED 3.0 million, contribution 30 per cent, media AED
600,000 over 8 weeks, weekly error s = 3.2 per cent, r = 0.4.

- Break-even lift = 600,000 / 0.30 = AED 2.0 million over a base of
  3.0 x 8 = 24 million: 8.3 per cent.
- n_eff = 8 x 0.6 / 1.4 = 3.43; SE = 3.2 / 1.85 = 1.73 per cent;
  smallest lift seen 2.8 x 1.73 = 4.8 per cent.
- If r is wrongly set to zero: SE = 3.2 / 2.83 = 1.13, smallest lift 3.2
  per cent: too good by half.
- Reading: the test can see a payback lift (8.3 is above 4.8). It
  cannot see a 3 per cent effect. Say so before it starts.
- A 4-week tail for carry-over: n = 12 gives n_eff 5.14, SE 1.41, 4.0 per
  cent. Pre-register the tail as a separate read.

## Design rules the power check depends on

- **Control from far away.** A neighbouring emirate with a high
  correlation is the trap: commuters move across the line, so ads in
  one leak into the other. Use other GCC countries as the donor pool
  for a UAE test.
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
fitted baseline [S51].

## Failure modes

- Counting every week as independent.
- A control picked on correlation alone.
- A window that holds a market-specific festival or sale.
- Reading "no clear lift" as "no effect".
