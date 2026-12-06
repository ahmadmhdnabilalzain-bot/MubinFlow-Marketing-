# Playbook: price and package services

Trigger: a new catalogue item, a proposal that needs a price, an annual
price review, or a client asking for a discount.

Inputs: rate card, hours plan from the Operations Manager, client brief
and baseline, margin floor, `proposal` draft.

Models and failure modes: [pricing models](
../frameworks/pricing-models.md). Floors: [agency economics](
../frameworks/agency-economics.md).

## Steps

1. **Cost the work.** Hours by role times loaded hourly cost (salary,
   benefits, tools, overhead share) plus direct costs. Done when the
   cost is in AED and hours are by role. AI agent capacity is costed at
   its tool and review cost, not at zero.
2. **Set the floor.** Floor = cost divided by (1 minus the delivery
   margin target). Done when the floor is written beside the draft.
3. **Estimate client value.** What a booked job, patient or qualified
   lead is worth (from the brief) times the expected volume. Done when
   the fee is shown as a share of expected value; above 25% of
   incremental gross profit, expect resistance. [judgment]
4. **Choose the model.** Use the table in [pricing models](
   ../frameworks/pricing-models.md); default to a retainer with a
   three-month minimum.
5. **Package.** Good, better, best: three options that differ by scope
   and service level, not by hours. The middle one is the one you want.
   Done when each option has a floor-clearing margin.
6. **Set payment terms.** Monthly in advance for retainers; 50% at start
   for projects under AED 60,000; milestones above. [judgment]
7. **Add the review clause.** Annual increase at the greater of an
   agreed index or 5%, with 60 days' notice. [judgment]
8. **Approve.** You sign below-floor or non-standard terms; all else the
   Account Manager issues from the catalogue.

## Decision points

- A discount request: first remove scope, then lengthen the term, then
  accept an upfront payment. Give a discount only in exchange for
  something named: term, payment speed, referral, case study. Cap at
  10% and never below the floor. [judgment]
- A client wants to pay by results only: see the performance rules in
  the pricing file; require a base fee covering cost.
- Competitor undercut: do not match; restate scope difference. Walk away
  if the client will not discuss scope.

## Quality gate

Floor cleared; media shown separately; every deliverable counted; VAT
on its own line; term and notice stated; AED currency; reviewer other
than the author checked arithmetic.

## Output

Priced `proposal` (fee section), updated rate card.

## Failure modes

- Pricing from the client's budget, not from the work: you will
  under-deliver or lose money. Fix: price the scope, then tell the
  client what the budget buys.
- Hours underestimated: check against actual hours of the last three
  similar accounts.
- Silent annual freeze: no increase in two years means a real cut.

## Effort

One hour per proposal; half a day for the annual review.
