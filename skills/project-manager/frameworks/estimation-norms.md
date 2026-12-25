# Estimation and turnaround norms

Every number in the norms table is agency judgement, not a published
standard. Treat each as a starting range, replace it with the agency's
own cycle times once ten or more items of that type are logged
([delivery metrics](delivery-metrics.md)).

## Three-point estimate

Use when there is no history for the task type.

1. Ask the owning agent for three numbers in working days: optimistic
   (O), most likely (M), pessimistic (P). P is "one thing goes wrong",
   not disaster. Done when all three are written.
2. Compute the expected value as (O + 4M + P) / 6 and the spread as
   (P - O) / 6 [judgment, the standard PERT weighting].
3. Plan at expected value for the task; hold the spread in the buffer
   ([critical path and buffers](critical-path-and-buffers.md)).
4. If P is more than three times O, the task is not understood. Split
   or investigate before scheduling.

## Reference-class estimate

Use when similar tasks exist in the log. Take the 50th and 85th
percentile cycle time of the last 10 or more similar items. Plan the
task at the 50th; quote the client date at the 85th. This follows the
service level expectation idea: a time and a probability, such as 85%
finished in eight days or less [S4].

Do not mix classes. A first landing page for a new client is not in
the same class as the fifth variant of an existing template.

## Turnaround norms (working days, judgement)

Working days are Monday to Friday minus holidays. Ranges assume one
round of review inside the range; add rounds on top.

- Research dossier, one market: 5 to 8.
- Roadmap or strategy deck: 4 to 7.
- Content batch of 12 captions (copy only): 2 to 4.
- Static design, one asset with 3 sizes: 1 to 3.
- Carousel or multi-frame design (5 to 8 frames): 2 to 4.
- Reel film, script to final (30 to 45 seconds, up to 60): 5 to 10.
- Landing page, spec to staging, template based: 5 to 10.
- Landing page, bespoke: 10 to 20.
- Paid search account build, from approved plan: 2 to 4.
- Tracking set-up and test (tags, events, call tracking): 2 to 5.
- SEO technical fix set, up to 10 changes, with developer: 3 to 8.
- Monthly report, data to client-ready: 2 to 3.

## Approval service levels and revision rounds

- Internal sign-off (Creative Director, Performance Lead): agree 1
  working day per item; escalate at 2.
- Account Manager review: 1 working day.
- Client approval: a social preview is approved by silence after 48
  hours (reminder at 24); a website, logo, brief, payment or regulated
  piece waits for the client's own yes, so plan 3 working days for it
  [judgment]. The clock stops while the item waits for the client.
- Each revision round costs about 30 to 50 per cent of the original
  production time plus one approval cycle [judgment]. Plan two rounds on
  a website or logo, one on a social piece, none further ([change
  control](../playbooks/change-control.md)).
- Regulator and platform reviews are fixed external durations: use
  the published figure and add the buffer, never the optimistic case
  ([UAE](../uae.md)).

## Known estimation errors

- Planning fallacy: owners estimate the work, not the waiting. Add the
  approval and hand-off tasks as separate lines.
- Anchoring on the client's wish date. Estimate first, compare after.
- Parkinson effect: work fills the time given. Give the estimate, not
  a padded date, to owners; keep padding in the buffer.
- Optimism after a good week. Re-estimate from the log, not feeling.

## Worked mini-example

Landing-page build, no history. Web Developer says O 3, M 5, P 12.
Expected value = (3 + 20 + 12) / 6 = 5.8, spread = 1.5. Plan 6 days and
hold 2 days in the buffer. P at four times O is above the three-times
rule: ask what could cost 12 days. Answer: third-party booking widget
with unknown API. Run a one-day spike first, then re-estimate.

## Choosing

Use the norms as a floor check, not as the estimate [judgment].

- A turnaround norm fits a quick answer to "how long for a standard
  asset". It does not fit a brief with new channels, a regulator
  review or a client approval step: estimate those by the method in
  estimate and schedule.
- Three-point fits when you can name an optimistic, likely and
  pessimistic case. Reference class fits when you have five or more
  finished items of the same type; fewer gives a range, not a norm.
- Near alternative: adopting a rival agency's published turnaround.
  Why not: their approvals, platforms and team differ; your own log
  is the only fair base.
- Trap: quoting the norm and forgetting approval time. Add the
  approvers' service levels as separate lines.
