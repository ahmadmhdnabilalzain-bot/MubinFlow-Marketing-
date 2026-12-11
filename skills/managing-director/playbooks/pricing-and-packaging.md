# Playbook: price and package services

Trigger: a new catalogue item, a proposal that needs a price, an annual
price review, or a client asking for a discount.

Inputs: the Costing Analyst's cost sheet for the exact package,
client brief and baseline, `proposal` draft; `change-order` when the
Account Manager asks you to sign off a change to scope, price or dates.

The price rule (owner): the Costing Analyst's total API cost for the
exact package, times five, in AED, rounded up to the nearest AED 10.
You quote it and set no margin of your own. Models and failure modes:
[pricing models](../frameworks/pricing-models.md); agent packages:
[AI agency pricing](../frameworks/ai-agency-pricing.md).

## Steps

1. **Fix the package.** Pieces by kind and count (posts, films with
   a length, reports), languages, platforms, months. Done when the
   Costing Analyst can cost it without asking.
2. **Get the cost sheet.** Done when a dated sheet returns with its
   total in AED.
3. **Take the price**: total x 5, rounded up to AED 10. Done when the
   figure is written beside the draft with the sheet date.
4. **List apart** ad spend, permits, third-party licences and
   printing, at cost, not multiplied. Done when each is a line or
   "none".
5. **Estimate client value.** What a booked job, patient or qualified
   lead is worth (from the brief) times the expected volume. Done when
   the fee is shown as a share of expected value; above 25% of
   incremental contribution, expect resistance and offer fewer pieces
   (a new sheet), not a lower multiplier. [judgment]
6. **Choose the model.** Use the table in [pricing models](
   ../frameworks/pricing-models.md); default to a retainer with a
   three-month minimum.
7. **Offer the three packages** (twice a week, four times a week,
   daily), each from its own sheet. Done when the client sees pieces
   and counts only, never a model, provider or tool.
8. **Set payment terms.** Monthly in advance for retainers; 50% at start
   for projects under AED 60,000; milestones above. [judgment]
9. **Add the review clause.** A new sheet when a rate or the package
   changes, with 60 days' notice. [judgment]
10. **Sign off.** You sign non-standard terms; all else the Account
    Manager issues from the catalogue. The owner decides the price move.

## Decision points

- A discount request: first remove scope (a new sheet), then lengthen
  the term, then accept an upfront payment. Never lower the multiplier;
  give a discount only against something named: term, payment speed,
  referral, case study. [judgment]
- A client wants to pay by results only: see the performance rules in
  the pricing file; require a base fee from the sheet.
- Competitor undercut: do not match; restate scope difference. Walk away
  if the client will not discuss scope.
- Work that is mainly a person's time (strategy, advice): ask the
  Costing Analyst for the sheet and take its total x 5; where the
  sheet cannot cost it, say so to the owner. [judgment]

## Internal sheet

Keep the working in a separate note, never in the proposal: the cost
sheet and its date, the total x 5, concentration after the win,
capacity check, gate scores, pitch hours. Fictional example: a sheet
total of AED 3,700 gives a fee of AED 18,500; concentration 6%.

## Sign off a change-order

Run the gate in [quality governance](../frameworks/quality-governance.md):
the new sheet at the revised scope times five, no matching of a
competitor, extra work
counted and priced at the rate card, media kept off the fee and with the
client, dates and capacity confirmed, liability and terms unchanged. Your
Sign-off line goes on the `change-order`; each defect is an Open items
row. The Account Manager then prepares it for release to the client; a
price or contract term is never automatic.

## Quality gate

Sheet attached and dated, price = total x 5; media shown
separately; every deliverable counted; VAT
on its own line; term and notice stated; AED currency; arithmetic re-run
by the cost-sheet check, not the author.

## Output

Priced `proposal` (fee section), updated rate card; Sign-off on any
`change-order`.

## Failure modes

- Pricing from the client's budget, not from the work: you will
  under-deliver or lose money. Fix: price the scope, then tell the
  client what the budget buys.
- A stale sheet: a rate moved and the price did not. Fix: re-estimate
  when a rate or the package changes.
- Setting your own margin on top of the sheet: the rule is times five.

## Effort

One hour per proposal; half a day for the annual review.
