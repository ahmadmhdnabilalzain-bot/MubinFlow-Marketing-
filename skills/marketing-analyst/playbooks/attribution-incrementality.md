# Playbook: attribution and incrementality

## Trigger
Channels claim the same sales, budget is being moved, a platform says
ROAS is high while the bank disagrees, or the client asks what each
channel is worth.

## Inputs
Clean table with platform and anchor outcomes, `paid-media-plan`,
`budget-allocation`, GA4 attribution settings, CRM or store source
fields, past tests.

## Steps
1. **State the question.** "Where should the next AED 5,000 go" differs
   from "what did channels do last month". Done when the decision is
   named.
2. **Lay out the competing numbers** side by side: platform-claimed,
   analytics (state model and lookback), CRM or store source, discount
   code, "how did you hear" answers. Done when the sum of claims is
   compared with true total.
3. **Compute overlap ratio:** sum of platform conversions divided by
   anchor outcomes. Over 1.3 means heavy overlap `[judgment]`.
4. **Check the model settings.** GA4 attribution model and lookback
   ([data model](../frameworks/analytics-data-model.md)); Google Ads
   data-driven default [S118]; Meta windows [S110]. Done when each is
   recorded.
5. **Use path and first-touch evidence** from CRM sources and survey
   questions, especially for WhatsApp and phone leads that analytics
   misses. Done when offline leads are placed into channels, even
   roughly.
6. **Pick an incrementality design** from the ladder in
   [media mix](../frameworks/media-mix-incrementality.md): lift test,
   geo or on-off holdout, or observational. Done when design, metric,
   duration, risk and stop rule are written and the Performance Lead
   agrees.
7. **Run, read, and convert** to an incremental CPA per channel with an
   interval. Done when the budget recommendation uses incremental, not
   attributed, CPA.
7a. **Write the Limits section.** Name every limit of the design once,
   and for each say which way it pushes the result: each limit names
   its direction ("this makes the result higher", "lower" or "of
   unknown direction", and why), with its size if it can be
   estimated. Typical limits: a campaign running wider than the
   tested geos; spill from the test geo into the control; a repeat
   rate or return assumed beyond the window; an event inside the
   window. An unknown direction is stated, not left out. Done when no
   limit lacks a direction. Worked:
   [Qasr Furniture](../examples/geo-limits-qasr.md).
8. **Document the stance** in the measurement plan.

## Decision points
- **No volume for a test.** Use the "pause and watch" method with a
  control and weak-evidence label, or defer; do not model.
- **Brand search.** Test with a holdout before cutting; brand terms may
  still defend against competitors on branded queries.
- **Cross-channel conflict.** Do not reallocate on attributed numbers
  alone when overlap is high.
- **Data-driven attribution** needs conversion volume; with low volume
  last click may be steadier `[judgment]`.

## Quality gate
Both attributed and incremental views shown; assumptions listed.

## Output
A section in `performance-report` or a standalone note, feeding the
Performance Lead's `optimisation-plan`.

## Failure modes
- Deciding from last-click ROAS.
- Averaging platform and analytics numbers.
- Reading a short holdout across a seasonal peak.
- A readout whose limits are listed with no direction: the reader
  cannot tell whether the true figure is above or below the one shown.

## Effort
One to two days including a test design.

## What the models do, read 2026-12-14 [S14108]
- **Data-driven (GA4).** Built per advertiser and per key event from
  converting and non-converting paths; it weighs time to the key
  event, device, number of ad interactions, order of exposure and
  creative type. Google says it uses a counterfactual approach: the
  probability of the key event with and without an exposure, trained
  on holdback groups from randomised trials. Credit is re-assigned for
  up to 7 days after a conversion [S14108]. So last week's channel
  split can change this week; record the read date.
- **Paid and organic last click.** Ignores direct traffic and gives
  100 per cent to the last channel clicked; Direct only gets credit
  when it is the whole path. Same model as "last non-direct click"
  [S14108].
- **Engaged view** counts when a user watches an ad for 30 seconds (or
  to the end if shorter), or clicks a teaser, companion banner or
  call-to-action phrase [S14108].
- First click, linear, time decay and position-based are no longer
  available in these reports (since November 2023) [S14108].

## Methods to choose a design
1. **Overlap ratio first.** Platform conversions divided by the anchor
   outcome; over 1.3 means heavy overlap `[judgment]`. Rule: the
   higher the ratio, the less any attributed number may move budget.
2. **Lift test** (platform conversion lift, geo split, on-off
   holdout): rule, randomise or match the units, fix the metric and
   duration before the start, stop only at the stop rule. Depart when
   volume is too small for the minimum detectable effect in
   [power by metric](../library/g7/power-by-metric.md).
3. **Observational read** (pre-post with a control, synthetic
   control): use when a test cannot run; label it weak evidence.
4. **Survey and CRM first-touch**: use for WhatsApp, phone and walk-in
   leads that analytics misses; a "how did you hear" field answers one
   question only, the first remembered touch.

## Traps
- Reading data-driven credit as a causal effect; it is a model of
  the account's own data, not a test, even if built from past trials.
- Comparing two reports with different attribution models for the same
  sale and calling one wrong; see [data model](
  ../frameworks/analytics-data-model.md).
- Running a geo holdout across Ramadan or a sale, where the control
  moves too ([baselines](../frameworks/baselines-seasonality.md)).
- A brand-search cut with no holdout: the loss shows later in organic
  and direct.
- Limits listed with no direction (step 7a).

## Choosing
- Data-driven model: fits an account with steady conversion volume;
  does not fit a small account, where last click is steadier
  `[judgment]`.
- Platform lift test: fits one platform with spend large enough to
  detect an effect; does not fit a multi-channel question.
- Geo or on-off test: fits a client with separable regions and a
  single dominant channel; does not fit a national, always-on mix.
- Mix model: fits a client with a year or more of weekly spend across
  several channels ([mix model spec](../frameworks/mix-model-spec.md));
  does not fit a young account with two months of data.
- CRM and survey read: fits a client with offline closing; does not
  settle channel value by itself.
Choose by the decision to be made, the volume available and how many
channels overlap, never by which tool is already open.

Sources: [S110], [S118], [S14108].
