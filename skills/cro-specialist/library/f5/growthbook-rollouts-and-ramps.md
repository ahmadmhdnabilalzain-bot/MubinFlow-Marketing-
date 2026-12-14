# GrowthBook safe rollouts and ramp schedules

Verified: 2026-12-14 against GrowthBook's Safe Rollouts [S33000] and
Ramp Schedules [S33001] pages and its SRM guidance [S33007][S33008].
Not run: no GrowthBook workspace or warehouse was available; every
figure below is the vendor's documented default.

Use it to release a change you will not measure for learning (a fix, a
checkout tweak, a new price display) without exposing every visitor at
once. To learn the size of an effect, run a normal experiment
([GrowthBook set-up](growthbook-setup.md)).

Decision rule: a safe rollout is a ramp with guardrail monitoring. It
asks "is this harmful?", never "how much better is it?". Inconclusive
at the end of the duration: ship [S33000].

## What it is

- A Safe Rollout is a Ramp Schedule with guardrail monitoring turned
  on, set up as a targeting rule with a "Monitored Ramp-up" release
  plan. It runs as a short A/B test: control keeps the existing value,
  rollout gets the new value [S33000].
- Default monitored steps: 1%, 5%, 10%, 25%, 50%. Each monitored step
  splits traffic 50/50 between rollout and control, so a monitored
  step tops out at 50% (a 25% step is 25% rollout, 25% control).
  After the 50% hold the schedule releases to 100% [S33000][S33001].
- "Sample by" is the attribute hashed into control or rollout; the
  same value stays in the same bucket as the ramp grows [S33001].
- Sticky bucketing is switched off on monitored steps, because the
  hash ranges move as the rollout grows [S33001].

## Guardrails and signals

| Kind | When it regresses | Cost of too many |
|---|---|---|
| Guardrail metric | Rule rolls back and is disabled | False alarms |
| Signal metric | Ramp pauses at the step; resumes on recovery | Stalls |

- Guardrails are read with frequentist sequential testing, so the
  rollout may roll back the moment significance is reached without
  inflating false positives. The threshold is always zero: any
  statistically certain harm, however small, fails the guardrail
  [S33000].
- Keep a short list of guardrails: more of them, more false alarms
  [S33000]. For a UAE shop: payment success, checkout completion,
  page errors, page speed.
- Results refresh every 6 hours by default [S33001].
- Checks and their default response (hold, roll back or warn only):
  sample ratio mismatch hold; no traffic hold, with a 24-hour grace
  period; multiple exposures hold [S33001]. "Hold" pauses for review;
  "roll back" rewinds the rule to its pre-ramp state and ends the
  schedule [S33001].
- Statuses: X days left, Unhealthy, Guardrails Failing, Ready to ship,
  No Data, Reverted, Released [S33000].

## Step actions

A ramp step advances by "Hold for" a time, "Hold for approval" by a
teammate (always the last gate, after any time or sample conditions),
or "Hold for min. sample" (monitored steps only) [S33001]. Use approval
on the step that exposes the payment or price change; the client's
authorised user is the approver (CLAUDE.md release rules).

## Ramp retry and catch-up

- A step that fails for a reason that can clear (a database timeout, a
  concurrent edit to the flag) holds and retries at 5 s, 10 s, 30 s,
  1 min, then doubling up to every 30 min. After 10 failed attempts,
  about an hour, the schedule pauses; fix the cause, then resume
  [S33001].
- Retry time counts like a pause: later steps keep their full hold
  times. A retry never waits past the end date [S33001].
- A step the engine refuses outright (invalid targeting, a deleted
  rule) pauses the ramp at once [S33001].
- "Retry now" makes the next attempt immediately. A schedule that fell
  behind catches overdue steps up in one advance, but never skips an
  approval or a monitored step [S33001].
- While a ramp runs the rule is locked: pause the ramp to edit it.
  "Lock feature while running" also blocks other draft publishes
  [S33001].

## Worked case: new checkout button, one UAE shop

Guardrails: payment success and page errors. Steps 1% to 50% over
five days; approval needed before 100%.

1. Day 2, 5% step: exposure table shows 5,320 rollout and 5,010
   control. Chi-square against 50/50 gives p about 0.0023
   ([sample ratio diagnosis](../j8/sample-ratio-diagnosis.md)).
   GrowthBook shows its warning only below p 0.001 (organisation
   setting) [S33008], so no banner appears; this pack's rule (0.001
   to 0.01: provisional, name a cause) still holds. Pause the ramp
   by hand, find the cause, do not read guardrails.
2. Cause found: the rollout button fires its exposure event after a
   script that fails for 6% of visitors. Fix, new ramp.
3. Re-run clean. Day 5: no failing guardrail, status Ready to ship.
   Approver releases to 100%. Log it as a safe release: no lift is
   claimed and none is reported to the client.
