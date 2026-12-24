# Playbook: manage account health, retention and growth

We hold no meetings, calls or visits with clients: read every call, meeting or
visit with a client below as a written message in the client's app or email.

## Trigger

Monthly (health score), quarterly (business review and `account-plan` refresh),
120 days before a renewal, and whenever a churn signal or an upsell trigger
fires. Metrics and definitions are in
[Account health metrics](../frameworks/account-health-metrics.md).

## Inputs

Artifact ids consumed: `account-plan` (prior), `client-report`,
`engagement-log`, `agency-scorecard`, `status-report`, `client-brief` (Goal,
target, ceiling, lead definition; Baseline).

Contract and renewal date, invoices and payment history, the last three
`client-report` and `client-update` documents, response-time and approval-time
logs, satisfaction pulse results, stakeholder map, margin on the account.

## Steps

1. **Score the account** on the monthly health model (results against target,
   relationship and responsiveness, payment behaviour, satisfaction, margin).
   Done when each dimension has a score and evidence, and the total is placed in
   green, amber or red.
2. **Check churn signals** from the framework list. Done when each is marked
   present or absent with a date.
3. **Decide the play.** Green: grow. Amber: fix the weakest dimension within 30
   days. Red: save plan, Managing Director informed within one working day. Done
   when the play and an owner are in the plan.
4. **Write or refresh the `account-plan`**
   ([template](../templates/account-plan.md)): goals, health, risks, stakeholder
   changes, growth options, next actions. Done when the Managing Director has
   signed it off (they own its sign-off).
   Fill its **Quarterly review** section from the last signed `roadmap-90d`:
   one row for every objective (objective, measure, target, result, source,
   what changes next quarter), none left out. The shape refuses a plan whose
   rows are fewer than the roadmap's objectives. Done when the rows match the
   roadmap's objective count and each result names its source.
5. **Run the quarterly business review** (QBR): 60 minutes. Attendees: the
   economic buyer, the day-to-day contact, the Account Manager and the Managing
   Director; the Performance Lead joins for results. Three slides: (1) results
   against each goal, with status and cause; (2) what we learned and the plan
   for next quarter, with cost and expected range; (3) the decisions needed and
   the renewal outlook. Pre-read one page, sent three days before. Done when the
   buyer has approved the next quarter's focus in writing.
6. **Spot upsell triggers** and test the fit: a goal met early, a new product or
   branch, a budget increase, a channel gap that blocks the goal. Numeric
   triggers [judgment]: the primary goal at 100 percent or more of target for
   two months running, or media budget raised by 20 percent or more, or a gap
   that caps results. Stop rule: no upsell while the primary goal is below 90
   percent of target or the health score is below 60; offer a diagnostic only.
   Done when each proposal states the business case in the client's goal metric.
7. **Prepare renewal 120 days ahead.** Book the review, collect the proof of
   results, agree the next-year scope, check payment history. Done when the
   renewal conversation has happened and an outcome is logged at least 60 days
   before the end date.
8. **Close the loop.** Share what changed since the last review and thank the
   client. Done when the next review date is booked.

## Decision points

- Red account with a rising payment delay: protect the relationship and the
  cash: payment is in advance, so hold new work until paid; keep the work
  that drives the client's results running to the paid end [judgment].
- Over-serviced account (hours above the sheet for three months): move the
  extras to new order, with the data, before the
  renewal.
- Single-threaded relationship (only one contact): add a second relationship in
  30 days by inviting the next level to the review.
- Champion leaves: meet the successor within 10 working days, re-pitch the value
  with the results record; see [roster review](roster-review.md).
- Client asks for a discount to renew: none is given; renew at the owner's fixed
  price or a smaller package (see
  [Negotiation and scope economics](../frameworks/negotiation-scope.md)).
- Upsell while results are behind: fix first; offer only a diagnostic.

## Quality gate

Health scores are repeatable (a second person would score within one band),
every red account has a named save owner, every renewal inside 120 days has a
dated plan.

## Output

`account-plan` (signed off by the Managing Director), QBR deck and notes,
renewal outcome in the CRM.

## Failure modes

- Scoring on feeling. Detect: no evidence column. Fix: step 1.
- Hiding red accounts. Detect: the first the Managing Director hears is the
  termination email. Fix: the one-working-day rule.
- Upselling to an unhappy client. Detect: a proposal in the same month as a
  missed target.
- Treating renewal as a date, not a project.
- Discounting without a trade. Detect: a lower fee with the same scope.

For the client's open work and what is blocked, read `artifact_read`,
part `hot-list`: a blocked task with a client-side reason is an input
to chase, not a score.

## Effort

Monthly scoring 30 minutes per account; quarterly plan and QBR 4 hours.

## Choosing

- Green and growing: quarterly review and an upsell step.
- Amber: a call with the day-to-day contact this week and a plan at the
  next report; no upsell.
- Red: executive reset and a save play (scope, timing or format; never
  rate); prepare the close pack in parallel.
- Contract ending inside 120 days: use [renewal](../library/g8/renewal.md).
