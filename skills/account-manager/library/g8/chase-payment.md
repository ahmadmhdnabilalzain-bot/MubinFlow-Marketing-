# Chasing payment and overdue conversations

Verified: 2026-12-13

Read when an invoice passes its due date. Money talk is a service issue
first and a legal issue last. Invoice rules and cheque facts are in
[account financials](../../frameworks/account-financials.md) and
[commercial basics](../../frameworks/commercial-basics.md). The
managing director agent owns collections policy and any legal step.

## Trigger

A dated invoice unpaid on its due date. Run the clock below from the due
date; check the aging with `scripts/invoice-aging.mjs`.

## Steps and scripts

1. Day 1 (due date): a friendly reminder to the finance contact and
   the sponsor. "Invoice 2026-114, AED 23,100 incl. VAT, was due today;
   please confirm the payment date."
2. Day 7: a call from the account manager. Ask: is there a query? Who
   approves? Is a purchase order or a bank detail missing? Many delays
   are process, not refusal ([invoicing queries](invoicing-queries.md)).
3. Day 14: a written statement of account listing all open invoices,
   with an agreed payment date requested by return.
4. Day 21: the sponsor, by call: link payment to work in progress.
   Offer a payment plan for part-payment now; do not stop work yet.
5. Day 30: managing director agent sends a formal letter; work on new
   scope pauses in line with the contract's suspension clause.
6. Day 45 to 60: counsel's demand letter; consider the routes below.
7. Throughout: log every contact ([CRM log](crm-log.md)); never
   threaten what you will not do; never post or message the debt to
   third parties.

## Legal routes (practice, to confirm with counsel)

- Cheque: a post-dated cheque presented and returned is a record; the
  Central Bank FAQ covers the rules
  ([commercial basics](../../frameworks/commercial-basics.md)).
- Small claims and payment orders: the DIFC Small Claims Tribunal
  generally hears claims up to AED 500,000 where it has jurisdiction
  [S6324]; onshore courts have their own small-claims and payment-order
  routes whose limits change: confirm with counsel before choosing.
- VAT: a long-unpaid invoice may qualify for bad debt relief on the
  output tax, subject to the conditions in the VAT law; the FTA lists
  the adjustment on its site [S6323]. Time limits quoted by advisers
  centre on six months from supply [unverified]; the tax adviser
  confirms before any credit note.
- Interest: charge it only if the contract says so and the law allows.

## Quality gate

Every step is dated and logged; the cause is known before any letter;
undisputed sums are asked for in full; no threat is made that the agency
will not carry out; the managing director agent has seen anything beyond
day 30.

## Choosing

| Case | Approach | Why not the others |
| --- | --- | --- |
| Process delay | Call, fix the blocker | A letter hardens |
| Cash pressure at client | Part-payment plan | Court costs more |
| Dispute on quality | Pay undisputed, resolve rest | Withholding all stalls |
| Silence, large sum | Managing director settles | Endless reminders fail |

The trap: finishing the work while unpaid. Leverage drops after
delivery; bill by milestone
([estimate and phase](../../frameworks/estimate-and-phase.md)).

Not legal advice; counsel confirms every legal step and limit.
