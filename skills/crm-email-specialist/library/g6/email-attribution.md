# Revenue attribution for email: what to claim and how

Verified: 2026-12-13

Email gets credit for sales it did not cause (a person who was going
to buy anyway clicks a link) and loses credit for sales it did cause
(a message read, a purchase a week later by search). A senior states
the window, the rule, and the bias.

## When to use, and when not

Use in every monthly report that shows email revenue. Do not present
platform-reported revenue as "caused by email" without a holdout
([flow holdouts](flow-holdouts.md)).

## Models in plain terms

- **Last-click in a window.** The platform credits an order to the
  last email click within N days. Easy and generous; overstates.
- **Last-touch across channels.** The analytics tool credits the last
  non-direct source. Email loses to search that the email prompted.
- **Open-based windows.** Credit any order after an open. Mail
  privacy protection fires opens without a person, so this inflates
  ([after MPP](../../frameworks/metrics-after-mpp.md)). Refuse it.
- **Holdout (incremental).** A random share receives nothing; the
  difference in revenue per person is the lift. The only causal
  measure.

## Rules: rule, start, depart, trap

1. **Use a click window, never opens.** Start: 5 days for retail
   promotions, 30 for a long consideration (cars, property) as a
   starting point [judgment]; write the number in the report.
2. **Tag every link.** Start: UTM source, medium, campaign and a
   flow-or-send id ([lead sources](../../frameworks/lead-source-taxonomy.md)).
   Trap: the platform's own redirects with no UTM in the order.
3. **One revenue per recipient figure.** Revenue over delivered
   recipients, per send and per flow. Trap: dividing by opens.
4. **Reconcile to the shop.** Platform revenue plus other channels
   must not exceed shop revenue. If email plus search plus paid social
   sums to 140 per cent of the till, the windows overlap; say so.
5. **Report two numbers.** Attributed revenue (window) and, where a
   holdout ran, incremental revenue. Never add them.
6. **Currency and tax.** AED, VAT as the shop records it; say which.

## Choosing

- **Last-click in a click window** fits routine reporting and flows;
  not a claim of what the programme earned.
- **Holdout** fits a flow with enough volume to read a difference
  (below); not a launch send to a tiny list.
- **Analytics last-touch** fits comparing channels on one rule; not
  judging a nurture where search closes the sale.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Window and model named; no open-based credit; UTMs on every link;
reconciled to the shop total; holdout figure kept apart.
