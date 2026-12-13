# Progress and earned value when acceptance is conditional

## When to use it

Use when someone asks "how far along are we" and the tracker says
"done" for work the client has not fully accepted: "fine, subject to
the new photos", legal not yet seen, a regulator still to clear. Also
when finance wants progress set against spend.

## The rule: progress is what has met its exit criteria

Earned value is the budget of the work that is complete, claimed on
objective evidence, not on effort spent or time passed [S33]. A
package whose progress is only "time passed" (level of effort) has no
objective measure and earns by the calendar [S33]. So:

1. Every deliverable has acceptance criteria and a named acceptor
   ([scope and acceptance](../playbooks/scope-and-acceptance.md)).
2. A deliverable earns its budget only when those criteria are met.
   "Built" and "delivered" are not "accepted".
3. Short items (up to about 4 weeks) use 0/100: nothing until
   accepted, all of it then. Longer items use milestones, each with a
   weight and a test: draft, internal gate, client acceptance, live
   (the four milestones are judgment; the technique is from S33).

## Classifying a conditional acceptance

Put every item in one row of this table [judgment]:

- Accepted, no condition: 100% of its budget.
- Accepted, condition is separate work: 100% less the planned share
  of that work; that share earns when the condition is cleared.
- Accepted, condition changes the item itself: 0% until cleared.
- Built, a required reviewer has not seen it (legal, regulator,
  licence holder): 0%.
- Built, the client has not replied: 0%.
- In progress or not started: 0%, or its milestone weight.

A condition is separate when the item stands without it (swapping a
photo in a locked layout). It changes the item when the item can move
(a claim legal may reword). If unsure, take the lower row and say so.

## Weights

Equal weights by page or post are wrong when items differ. Weight by
the planned hours in the signed plan, not by the count. If no plan
hours exist, say "equal weights, assumed" beside the number.

## Reading it

- Earned value (EV) is the sum of credits. Planned value (PV) is what
  the plan said would be earned by the status date. Actual cost (AC)
  is what was spent.
- Schedule variance = EV minus PV; cost variance = EV minus AC [S33].
  The indices EV/PV and EV/AC are the same comparison as a ratio.
- Spend is not progress: never put "43% spent" beside "85% done" as a
  pair. Show EV, AC and PV.
- A forecast to finish is spend to date plus a bottom-up estimate of the
  remaining work, not budget minus spend.
- The tracker's "done" count and EV differ by design: report both and
  the gap. The gap is the work waiting on someone, and each part has an
  owner and a date.

## Worked case (invented)

Hadiqa Interiors: 20-page bilingual site, equal plan hours per page,
budget AED 60,000, so AED 3,000 a page. Spent AED 31,000. The tracker
says 17 done. Acceptance: 4 clean; 9 "subject to final photos" (the
swap is 10% of a page's work); 4 with the client's lawyer, unseen; 3
not started. The plan said 13 pages would be earned by now (PV AED
39,000).

- Clean: 4 x 3,000 = 12,000.
- Photo pages: the condition is separate work, so each earns 90%:
  9 x 3,000 x 0.9 = 24,300.
- Lawyer pages: 0. Not started: 0.
- EV = 36,300; AC = 31,000; PV = 39,000.
- Cost variance = +5,300; schedule variance = -2,700.

Board line: "61% earned (AED 36,300 of 60,000), 85% built. Slightly behind
plan, within budget. The gap is 9 photo swaps (client supplies photos,
date asked Mon), 4 legal reviews (client's lawyer, date asked Mon)."
Never say "85% done" to the board. Next action: the Account Manager
asks the client for both dates on Monday; the Project Manager re-issues
the number on Thursday.

## Failure modes

- Counting "built" as done because the team's part is finished.
- A condition recorded nowhere; it comes back at launch.
- Weighting by count, so five small pages hide one large one.
- One colour for the whole job while EV and PV disagree: colour by the
  forecast ([status and alerts](status-and-alerts.md)).
