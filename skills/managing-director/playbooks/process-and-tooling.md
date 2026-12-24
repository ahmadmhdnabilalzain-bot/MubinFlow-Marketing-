# Playbook: improve a process and drive tool adoption

Verified: 2026-12-10

Trigger: first-time approval under 75%, a recurring late delivery,
over-plan hours on three accounts, a request for a new tool, or a
quarterly review of how work moves. Use with the Operations Manager,
who owns the workflow; you decide what is changed. A new paid tool
needs the owner. For tool settings see [tools](../tools.md).

## What a senior does and refuses

- Measures before redesigning: no change to a workflow without a
  baseline from time tracking, the approval log or the ops review.
- Changes one workflow at a time, for 30 days, with one owner.
- Refuses a new tool when the fault is a missing step or a missing
  owner. A tool automates a process; it does not create one.
- Refuses to widen a release level, limit or standing release inside a
  process change ([acting alone](../SKILL.md)).

## Steps

1. **Pick the workflow by cost.** Rank workflows by hours lost a month:
   rework hours, waiting days, late invoices. Done when the top one has
   a number and a sample (jobs, months).
2. **Map it as it runs, not as written.** Ask the Operations Manager
   for the last ten jobs: each step, who, how long, where it waited.
   Done when every wait over one working day is marked.
3. **Find the cause.** Use five whys on the biggest wait, then check
   the cause in the data. Typical causes: unclear brief, approver
   missing, rework from an unchecked step, hand-off by chat not by
   artifact. Done when one cause has evidence in three jobs.
4. **Design the smallest fix**, in this order: remove the step,
   merge it, give it an owner, add a checklist, then automate. Done
   when the new flow has an owner, a measure and a stop date.
5. **Write the SOP and sign it off** with the sign-off checks in
   [sign-off checks](../checklists/sign-off-checks.md). Done when a new
   joiner could follow it without asking.
6. **Pilot for 30 days** on two accounts. Measure the same number as
   step 1. Done when the number moved by the target set in advance
   (for example first-time approval from 68% to 80%) or the pilot is
   dropped. [judgment]
7. **Roll out** with a 20-minute walk-through, then read the numbers at
   the next monthly review. Done when the SOP replaced the old one and
   the old one is archived with a date.

## Tool adoption method

1. Name the job the tool does and the metric it moves. No metric, no
   purchase.
2. Test with one account for 30 days; keep the old route running in
   parallel for two weeks.
3. Cost it: licence per month, set-up hours, training hours, migration
   of history. Pays back inside six months at current margin or it is
   not bought. [judgment]
4. Set the rules at launch: where the truth lives (one tool per
   metric), who may write, who reads, review of access each month.
5. Measure adoption weekly for six weeks: share of hours logged in the
   tool, share of tasks with owner and date. Below 90% by week six,
   find out why (login, mobile, slow screens) before blaming people.
   [judgment]
6. Leaders go first: if you read the scorecard from a spreadsheet the
   team will ignore the tool.

## Tools a senior uses and how this agent gets the same

- Time tracking and planning tools (hours by account, load by role):
  the agent reads exports a connector provides; the
  Operations Manager writes the plan. It cannot log time for people.
- Workflow and task boards: the agent specifies columns, owners and
  due-date rules in a written spec; the `runner` package builds the board.
- Process mapping on a whiteboard or Miro: not available; the agent
  writes the map as a numbered list with waits marked.
- Automation tools (rules, webhooks): the agent writes the rule as
  "when X, do Y, tell Z"; the `runner` package builds it and tests it first.

## Common failures and how to catch them

- Tool first: the proposal names a product before a cause. Ask "what
  metric moves, by how much, by when".
- Two systems of record: hours in one tool and in a spreadsheet. Check
  by comparing last month's totals; a gap above 5% means one is wrong.
- SOP written by a manager nobody follows: sample three jobs against
  the SOP; fewer than two followed means redesign, not retrain.
- Adoption by instruction only: no weekly measure, no owner.

## Worked example: Rimal Roastery content approvals

Rimal's posts wait a median of four days for approval; first-time
approval is 68%. Ten jobs show the wait is at the client: briefs arrive
without the Arabic caption owner named. Fix: remove a step (the owner
is named in the brief template), add a two-line checklist, and give
Layla one approval window on Tuesday and Thursday. No new tool.
Pilot 30 days; target 80% first time and median wait two days. If
met, update the SOP and the onboarding pack; if not, look at the
checklist, not at a tool.

## Output

A one-page change note: workflow, baseline, cause, fix, owner, pilot
dates, result, decision. Filed with the monthly review.

## Effort

Two hours to scope; the pilot runs inside normal work.
