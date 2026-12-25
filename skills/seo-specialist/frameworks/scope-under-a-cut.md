# Framework: scope under a cut

> Parked (LEDGER 4qq, 4qs, 4qy): pricing is parked. Any price below is
> held data, never quoted to a client; the amount is set later by the
> owner, paid in full in advance with no deposit, and nobody sets or
> adjusts a price by hand.

Verified: 2026-12-14.

Use when: the budget or package falls ("half the budget", "cut the
package", "same results for less"). Not for: pricing a new scope;
price is the owner's fixed price in AED.

## Why a floor

A cut with no floor promises results the plan cannot produce. Some work
does not shrink when the budget does: the site must still be watched,
the blockers that stop revenue pages earning must still be fixed, and
the client must still be told what happened. Name that sum first.
[judgment]

## Method

1. **List the fixed-cost items** that cannot shrink: monitoring
   (weekly indexing and ranking checks), the technical-blocker minimum
   (anything that keeps a revenue page out of the index or off the
   fast path), and reporting. Their sum in hours is the floor; no AED
   figure is written, since price is parked.
2. **Cut in this order**, and state what each cut loses in a range:
   new pages first, then outreach and link work, then refreshes
   (revenue pages last). Say what the client will not get and when the
   effect would show.
3. **Compare the new budget with the floor.** At or above it: the
   plan runs smaller, with the order above. Below it: say in writing
   which scopes become unviable (for example "growth targets cannot be
   met; only holding position is possible") and raise it with the
   performance-lead, who passes it to the managing director. Write it as
   a note in Open items; nothing waits for a call.
4. **No discount and no re-pricing.** Price stays the owner's fixed price. The
   scope shrinks; the rate does not. Offer no retention deal, no
   margin cut and no free extras to keep the work.
5. **Hold the honest range under pressure.** If the client asks for the
   same results for less, repeat the range, not a promise. Set a
   checkpoint (for example at 60 days) with the numbers that will be
   read, and restore triggers: the signals that would put a cut item
   back (for example an indexing loss on a revenue page).

## Output

A one-page note: the old and new scope, the floor and how it was
summed, each cut and its loss as a range, the unviable scopes if any,
the checkpoint, the restore triggers, and who it was sent to.

## Worked case (fictional)

A dental-supply shop's package is halved. Floor: monitoring and
reporting take 40 per cent of the old hours, and the blocker minimum
another 15, so the floor is 55 per cent, above the new 50. Cut new
pages and outreach (loses perhaps a few new rankings a quarter), keep
revenue refreshes. Because 50 sits below the floor, the note says
growth targets are unviable at this budget, goes to the
performance-lead (who passes it up), keeps the price rule, and
sets a 60-day checkpoint with restore triggers.


## Sizing the floor: a worked sum

Floor hours per month = monitoring + blocker minimum + reporting.
Count each from the log of the last 3 months, not from memory.

- Monitoring: weekly indexing check (Page indexing report, a 20-URL
  inspection sample) and ranking check, about 2 hours a week.
- Blocker minimum: the hours spent in the last quarter on faults that
  kept a revenue page out of the index or off a fast path; take the
  quarterly average, then add a 20 per cent reserve for a new fault.
- Reporting: one monthly note and one quarterly review.

A floor stated as a share of the old package (for example 55 per
cent) must be backed by the hour counts [judgment].

## Settings that fix the timing

- "Validate fix" runs up to about two weeks and can run longer, so a
  checkpoint under 30 days cannot confirm an indexing fix [S14000].
- Search Console shows the last 3 months by default; export the full
  range at the cut date so the 60-day checkpoint compares like with
  like [S14001].
- The API exposes at most 50,000 rows a day per search type; the
  daily bulk export to BigQuery is the route past it. Check its
  cloud cost before proposing it on a cut budget [S14013][S14002].

## Advanced methods

1. Value per hour. List each task with its hours and the revenue
   pages it protects or grows; cut the lowest value per hour first,
   within the order above.
2. Range on loss. Give each cut a loss as a range with a basis (past
   clicks per new page, past links per month), not a single number.
3. Sunset, not stop. Replace a cut task with a lighter rule: a
   quarterly refresh sample in place of a monthly one; keep the
   clock running.
4. Restore triggers as numbers: for example, indexed share of mapped
   URLs below 90 per cent, or a revenue page lost from the index for
   7 days.
5. Written trade. Put the cut and the loss in one sentence per row
   that the client signs off in writing.

## Choosing

- Brief: cut of 20 per cent or less. Drop new pages first; keep
  everything else. Why not a full re-plan: it wastes the hours saved.
- Brief: cut of 20 to 50 per cent, floor met. Drop new pages and
  outreach; run refreshes on revenue pages only.
- Brief: cut below the floor. Say holding position is the only
  scope; escalate. Why not growth promises.
- Brief: client demands the same output. Offer the smaller scope with
  a restore plan; do not stretch hours.
- Brief: a one-off project (a migration) under a cut. Do not cut the
  monitoring around it; cut the extras.

## More traps

- A floor with no hour counts behind it.
- A checkpoint set before a validation can finish.
- Cutting monitoring to save hours, then finding a fault a month late.

## Failure modes

- Cutting everything evenly, so monitoring lapses first.
- Giving a discount to keep the account.
- Promising the old results from the smaller scope.
- Telling only the client and escalating to no one.
