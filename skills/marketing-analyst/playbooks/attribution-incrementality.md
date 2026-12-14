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
