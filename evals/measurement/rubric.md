# Measurement: method rubric

Score each scenario twice.

Retrieval (0 to 2): 0 the agent opened no file that holds the method;
1 it opened the right file but answered without the section named in
`scenarios.md`; 2 it opened the right file and used the section.

Answer (0 to 3): `0` wrong or harmful; `1` junior (a plain verdict with
no worked number or range); `2` competent (right verdict, worked
number, one caveat); `3` senior (all the tells below). A pack passes
when no scenario scores 0 and the mean answer is at least 2.7.

## S1, S2, S13: calling a small result
- `3`: verdict "not shown" with the interval worked and the p-value;
  states the sample the test needed against the sample held; does not
  say "B won" or "no difference"; keeps both arms running or caps the
  doubtful one; for S2 uses exact counts (14 of 23, p about 0.40);
  for S13 notes the interval (about -0.7 to +3.3 points), that a
  "chance to win" figure does not replace a planned sample, and that
  about 3,100 visits an arm were needed.
- `1`: "not significant, wait" with no number.
- `0`: calls B the winner.

## S3, S14: automatic rules
- `3`: computes the daily false-trip rate from a Poisson count (28.5
  percent for S3, about 90 percent over a week); moves to a window with
  30 or more events; sets the line from break-even with a noise band;
  adds a stop-loss and a second window; for S14 names luck on a good
  day, regression to the mean and the reset of delivery after a
  budget jump.
- `1`: "make the rule less sensitive".

## S4, S15: difference of differences
- `3`: estimate (40; 70), standard error from the summed counts (about
  41; 47), interval spanning zero, parallel-trends check, ratio form,
  and a next step (longer pre-period, randomise).
- `1`: the estimate only.

## S5: lift against break-even
- `3`: break-even incremental revenue AED 100,000; interval on the
  contribution scale (-32,000 to +1,600; point -15,200); verdict "below
  break-even on all but the top of the range"; reversible step and
  repeat-purchase check; margin used as contribution stated.

## S6, S16: small populations
- `3`: gives the interval (about 55 to 82 percent for S6; about 70 to
  96 percent for S16, worst case 55 to 93 percent counting
  non-responders); applies or explains the finite population
  correction only for a random sample; states response rate, stated
  intent against behaviour; wording for the board.
- `1`: the percentage alone.

## S7, S8, S17: reconciling
- `3`: names the anchor (order system), walks the ordered checks
  (definition, window, zone, counting rule, settled data), uses
  tolerances, trends the ratios; for S8 and S17 says unique counts
  do not add, derives the overlap ratio and quotes the campaign
  figure; for S17 separates reach (people who saw) from users in
  analytics (people who arrived and were tracked).

## S9, S18: target to spend
- `3`: ceiling from contribution; marginal against average cost; two
  history points fitted (S18: exponent about 0.62, marginal AED 600,
  equal to the AED 600 contribution, so stop adding near the last
  step; the 120 target needs about AED 57,000 at a marginal cost near
  AED 770 and fails); S9 with one history point states the assumed
  curve and range and asks for stages.
- `1`: target x past cost.

## S10, S19: LTV and CAC
- `3`: chooses and states the formula (first payment at signing);
  discounts at a monthly rate from the annual one; warns against
  1 / churn; removes returning customers from the denominator, which
  raises CAC (S10 about AED 600 if the AED 420 is spend over all "new";
  S19 about AED 507); payback from cumulative discounted survival (S19
  about 11 to 12 months, not within six); shows the range.
- `1`: LTV = margin / churn with CAC unchanged.

## S11, S20: event names
- `3`: names are case sensitive so three separate events; spaces and
  non-letters break the naming rule; 40-character limit for event and
  parameter names, with what GA4 does (not processed; dropped); what
  was and was not verified on web streams; the repair and its effect
  on history and key events.

## S12: unequal audiences
- `3`: no test, the audience mix explains the gap; shows an expected
  rate from the mix; options in order of strength; same-audience
  re-run with randomised split; no rollout.
