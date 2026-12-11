# Framework: lightweight media-mix reasoning and incrementality

Verified: 2026-12-06.

The agency has tools for this: `packages/mix-model`, `packages/lift`.
Choose and read them with the
[measurement](../../measurement/SKILL.md) pack (choosing-a-method.md,
reading-method-results.md); the playbook is
[measurement method](../playbooks/measurement-method.md).

## When to use
Budget moves between channels, a channel claims credit that looks too
high, or the client asks "what would happen if we stopped". Not for
routine weekly reads.

## Incremental, not attributed
Attribution assigns credit to touches; incrementality asks what would
have happened without the spend. Brand search, retargeting and
discount-code affiliates attribute well and are often least
incremental. Treat any channel whose share of credit exceeds its
share of new customers with suspicion `[judgment]`.

## Evidence ladder (strongest first)
1. **Randomised lift test.** Google Ads Conversion Lift compares people
   who saw ads with a control that did not, by user or by geography;
   it is not open to every account and may need a Google
   representative [S61]. Meta offers a similar lift study; check the
   current terms in Ads Manager before promising one
   [unverified].
2. **Geo experiment.** Switch spend off or on in matched regions. Google
   Meridian's GeoX needs daily regional data, and advises at least 10
   regions, with random assignment under 20 regions and 50 to 100 plus
   for robust matching [S64]. The UAE has seven emirates, so a pure
   regional design is thin; a matched-pair design on cities or
   postcode groups, or an on-off time test, is the fallback; label it
   weak evidence.
3. **Open-source mix models.** Meridian (Google) and Robyn (Meta) fit
   a model on spend and outcomes over time, can take lift results as
   priors, and need no personal data [S66][S67]. Their pages state no
   minimum history; as a rule of thumb ask for 2 or more years of
   weekly data and meaningful spend variation `[judgment]`. Most
   fixture clients are too small and too stable for this.
4. **Paired geo with trimmed match** estimates incremental return per
   spend with an interval from paired regions [S68].
5. **Observational tricks:** pause and watch (on-off), staggered launch,
   before and after with a control series. Always pair with a control.

## Lightweight mix reasoning (what small accounts can do)
1. Plot weekly spend by channel against weekly outcome from the anchor
   source (orders or CRM).
2. Look for response: when search spend fell, did orders fall by a
   similar share? When social spend rose, did new customers rise?
3. Fit a simple regression of outcomes on lagged spend only if you have
   52 or more weeks and spend varies; report the coefficient with its
   interval, not a point.
4. Apply diminishing returns: marginal cost per outcome is higher than
   average. Estimate marginal cost from the last 20% budget step.
5. Recommend a test, not a reallocation, when the evidence is thin.

## Designing a simple holdout `[judgment]`
- Choose the channel and a quiet period; avoid Ramadan and sale weeks.
- Run at least 3 weeks off, with 3 matched weeks before; pre-register the
  metric and the stop rule.
- For Daleel, test branded search off in Al Ain for three weeks while
  Abu Dhabi stays on; measure calls and bookings in both.

## Worked mini-example
Formulas. Expected purchases without ads = exposed people x holdout
rate. Incremental purchases = observed exposed purchases minus that.
Incremental revenue = incremental purchases x average order.
Incremental ROAS = incremental revenue / spend.

Rimal retargeting pool of 10,000 people; 30% (3,000) held out for 3
weeks; 7,000 exposed; spend AED 4,200; average order AED 138.
- Exposed purchase rate 4.5%: 315 purchases (revenue AED 43,470,
  platform-style ROAS 43,470 / 4,200 = 10.4).
- Holdout purchase rate 3.6%. Without ads the 7,000 would have bought
  7,000 x 0.036 = 252.
- Incremental purchases 315 - 252 = 63 (20% of the 315).
- Incremental revenue 63 x 138 = AED 8,694; incremental ROAS 8,694 /
  4,200 = 2.1, not 10.4.
Action: cut retargeting budget by half, redeploy to a prospecting
test, re-check at week 4. With 63 purchases the interval is wide;
treat the result as directional.

For brand tracking, share of search and when not to build a model, read
[brand measurement](brand-measurement.md).

## Failure modes
- Reading the on-off test across a calendar event.
- Treating platform-run "lift" as independent; the platform grades its
  own work. Insist on the design document.
- Over-fitting a mix model on a stable budget; every channel then looks
  insignificant.
