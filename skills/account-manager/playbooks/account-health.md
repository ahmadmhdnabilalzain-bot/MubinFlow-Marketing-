# Playbook: manage account health, retention and growth

## Trigger

Monthly (health score), quarterly (business review and `account-plan` refresh),
120 days before a renewal, and whenever a churn signal or an upsell trigger
fires. Metrics and definitions are in
[Account health metrics](../frameworks/account-health-metrics.md).

## Inputs

Artifact ids consumed: `account-plan` (prior), `client-report`,
`engagement-log`, `agency-scorecard`, `status-report`.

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
5. **Run the quarterly business review** (QBR): 60 minutes with the economic
   buyer; results against goals; what we learned; what we recommend next
   quarter; investment needed; renewal outlook. Done when the buyer has approved
   the next quarter's focus in writing.
6. **Spot upsell triggers** and test the fit: a goal met early, a new product or
   branch, a budget increase, a channel gap that blocks the goal. Offer growth
   only when the current work is on track [judgment]. Done when each proposal
   states the business case in the client's goal metric.
7. **Prepare renewal 120 days ahead.** Book the review, collect the proof of
   results, agree the next-year scope, check payment history. Done when the
   renewal conversation has happened and an outcome is logged at least 60 days
   before the end date.
8. **Close the loop.** Share what changed since the last review and thank the
   client. Done when the next review date is booked.

## Decision points

- Red account with a rising payment delay: protect the relationship and the
  cash: agree a payment plan and slow discretionary work; do not stop the work
  that drives the client's results [judgment].
- Unprofitable account (margin below target for three months): propose a scope
  or fee change at the review, with the data, before the renewal.
- Single-threaded relationship (only one contact): add a second relationship in
  30 days by inviting the next level to the review.
- Champion leaves: meet the successor within 10 working days, re-pitch the value
  with the results record.
- Client asks for a discount to renew: trade for term and prepayment, never for
  nothing (see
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

## Effort

Monthly scoring 30 minutes per account; quarterly plan and QBR 4 hours.
