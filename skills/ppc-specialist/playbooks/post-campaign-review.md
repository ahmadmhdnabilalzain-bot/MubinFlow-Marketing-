# Playbook: post-campaign review pack

Verified: 2026-12-10

## Trigger

A direct, programmatic or display flight has ended, or a quarterly
close is due.

## Inputs

Signed IO, final delivery reports (publisher and ad server),
verification reports, optimisation log, invoices, tracking data.

## Steps

1. Pull final reports once the agreed settling time has passed; the
   platform screen can move for 48 to 72 hours [S301].
2. Reconcile ([make-goods](../frameworks/make-goods.md)): delivery
   against IO, rates, discrepancy report, invoice against IO.
3. Build the goal-aligned summary: the KPI in the plan, the result,
   the cost, the break-even comparison
   ([break-even](../frameworks/break-even.md)).
   Brand buys: reach, frequency, viewable share, brand-lift if run.
   Response buys: cost per qualified lead or booked consultation.
4. Add the third-party vendor reports: viewability, invalid traffic,
   brand-safety. State each vendor's definition. A viewable impression
   needs at least half of the pixels in view for one second for
   display, two seconds for video [S309]; large units use 30% of pixels
   [S309].
5. Write the optimisation log: each change, date, reason, result
   from the report pulled after.
6. State broken-tag or creative effects: days affected, units lost,
   claim made.
7. Attach screenshots of each live unit and the final creative.
8. Write recommendations: keep, cut, change, test next, with the
   evidence for each; one page.
9. Offer a presentation only when the client asked; otherwise send the
   pack with a 10-line summary.
10. Done when a person who was not on the campaign can follow what ran,
    what it cost, what it gave and what to do next.

## Decision points

- Result below plan by 30% or more: the pack explains the cause before
  the recommendation; escalate to the performance lead.
- Platform claims and client records differ: report both, give the
  ratio ([attribution](../frameworks/attribution.md)).
- Brand lift missing: do not assert lift; report reach and
  frequency and say lift was not measured.

## Worked case: a renewal due after a quiet quarter

A client with a quiet quarter says they leave unless the fee drops.
1. No counter, no review of the fee; say the price is fixed.
2. Send a read of the quarter: spend, results, causes, with windows.
3. List the next three actions with dates; add the tracking fixes.
4. Pass the fee request unchanged to the account manager.

## Quality gate

Each number has a source, a window and a count basis. No claim of
sales caused by a view without a test
([incrementality](../frameworks/incrementality.md)).

## Output

Post-campaign pack in the [paid report](../templates/paid-report.md)
layout, with the added sections above.

## Failure modes

- Praising delivery with no outcome.
- Leaving out the broken tag week.
- Reporting vendor viewability with no definition.

## Effort

Two to three hours per publisher flight.
