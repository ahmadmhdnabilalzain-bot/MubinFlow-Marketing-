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
objective measure and earns by the calendar [S33]; its share limit is in
[estimate at completion](estimate-at-completion.md). So:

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
- Schedule variance (SV) = EV minus PV; cost variance (CV) = EV minus
  AC [S33]. A negative value is behind plan or over cost.
- The two indices are the same comparison as a ratio; the formulas
  below are in the DOE guide [S34800] (the PMI Practice Standard was
  not read). Below 1 is behind or over cost; above 1 is ahead or
  under cost:
  - Schedule performance index SPI = EV / PV.
  - Cost performance index CPI = EV / AC.
- Budget at completion (BAC) is the total planned budget. Forecast with
  one estimate at completion (EAC) and say which form and why:
  - EAC = BAC / CPI: the cost trend so far continues (use when the
    cause is permanent, such as a rate or scope that was misjudged).
  - EAC = AC + (BAC - EV): the variance was a one-off and the rest runs
    at the original rate (use when the cause is cleared and shown).
  - EAC = AC + bottom-up estimate of the rest (ETC): use when the
    remaining work has changed or the first two disagree widely; the
    default for conditional acceptance.
- Give the forecast as a range and test it with TCPI(EAC); stage
  limits and the test are in [estimate at completion](
  estimate-at-completion.md). A package with no milestone data earns
  a provisional value there.
- Estimate to complete ETC = EAC - AC. Variance at completion
  VAC = BAC - EAC: negative means a forecast overspend.
- To-complete performance index TCPI = (BAC - EV) / (BAC - AC): the
  cost performance the rest of the work must reach to finish on
  budget. Above 1 is harder than so far; well above 1 the budget is
  not believable, so re-forecast.
- A status report shows EV, PV, AC, SV, CV, SPI, CPI and one EAC with
  its basis (also VAC, ETC and TCPI when the budget is in doubt).
- Spend is not progress: never put "43% spent" beside "85% done" as a
  pair. Show EV, AC and PV.
- A forecast to finish is spend to date plus a bottom-up estimate of the
  remaining work, not budget minus spend.
- The tracker's "done" count and EV differ by design: report both and
  the gap. The gap is the work waiting on someone, and each part has an
  owner and a date.

## Choose and agree the rule

Credible sets of credits differ (the table above, 0/100, milestones).
Fix the rule before the work starts, so progress is not argued at the
end [judgment]:

1. Pick by the contract's acceptance clause. If it is silent, choose
   the rule that cannot overstate progress and mark the number
   "provisional".
2. Put the rule in the acceptance schedule at kick-off; the Account
   Manager takes it to the client ([scope and acceptance](
   ../playbooks/scope-and-acceptance.md); agenda line in [kickoff](
   ../playbooks/meeting-kickoff.md)).
3. While it is not agreed, report both numbers and say which is the
   board figure (the lower one, provisional).

The agreed rule is the board figure. Once the acceptance schedule
names a rule, the board sees that figure and no other; the other sets
are shown only as context.

1. Use the rule written into the acceptance schedule. If none was
   agreed, say so as a finding, show every credible set, name the
   lower as provisional, and put "agree the rule" as the first next
   action through the Account Manager.
2. A preview the client has not answered within 48 hours counts as
   approved from hour 48, the final preview too (ledger 4ry).
   Credit it in earned value and say the hour it was sent and the hour
   it counted. A regulated review by a named reviewer is not a
   preview: no silence rule applies
   ([client input chasing](../playbooks/client-input-chasing.md)).
3. Every status carries planned value, earned value, actual cost,
   schedule and cost variance, both indices, forecast at completion,
   estimate to complete and variance at completion. Colours follow
   the forecast.
4. Apply by reading `scripts/earned-value.mjs items.json`: items with weight,
   acceptance state and hours since the preview; it prints the full
   set.

Worked case: [Sharjah furniture](
../library/worked-examples/sharjah-furniture-earned-value.md).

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
- SPI = 36,300 / 39,000 = 0.93 (a little behind). CPI = 36,300 /
  31,000 = 1.17 (under cost).
- BAC = 60,000. EAC by cost trend = 60,000 / 1.17 = about 51,300; by
  one-off variance = 31,000 + 23,700 = 54,700. Bottom-up for the rest
  (photo swaps, lawyer changes, 3 pages): AED 26,000, so EAC = 57,000,
  the figure used, because the lawyer pages may change [judgment].
- ETC = 57,000 - 31,000 = 26,000. VAC = 60,000 - 57,000 = +3,000.
  TCPI = 23,700 / 29,000 = 0.82: the rest may run slightly less
  efficiently than so far and still meet the budget.

Board line: "61% earned (AED 36,300 of 60,000), 85% built. SPI 0.93,
CPI 1.17; forecast AED 57,000 at completion (bottom-up), AED 3,000
under budget. Slightly behind plan, within budget. The gap is 9 photo
swaps (client supplies photos,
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
