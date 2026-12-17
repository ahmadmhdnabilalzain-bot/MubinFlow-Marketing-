# Playbook: control scope and change

## Trigger

Any request, however small, that might not sit inside the signed scope of work:
an extra channel, extra assets, extra rounds, faster delivery, extra reporting,
work for a sister company, "while you are at it".

## Inputs

Artifact ids consumed: `work-request`, `proposal` (Scope of work, Exclusions,
Change control, Fees and billing), `roadmap-90d`, `status-report`,
`agency-scorecard`, `account-plan`.

The signed proposal and scope of work, the retainer hours or deliverable counts
used to date, the `roadmap-90d`, the cost sheet, the Project Manager's effort
estimate, the account health score.

## Steps

1. **Classify the request** against the scope text, quoting the line. Done when
   the verdict is in scope, in scope but over the monthly volume, or out of
   scope.
2. **Measure the cost.** Work needed from another role is asked through that
   role's manager, never as a consult: the operations manager for the Project
   Manager's schedule impact and the costing analyst's sheet (price is the
   the owner's fixed price, 4ml); the creative director for a creative
   specialist's hours (a delivery plan only). Done when you hold the sheet price
   in AED, and what slips.
3. **Choose the response.** Options: (a) swap: add it and drop something equal,
   (b) change order with price and date, paid first, (c) defer to the next
   quarter. No goodwill absorption: free work breaks the cost-sheet rule.
   Done when you have a recommendation and a reason in the client's terms.
4. **Write the `change-order`** ([template](../templates/change-order.md)) for
   every option. Every version, a revision included, is signed off by the
   `managing-director` (the catalogue names no reviewer, so none reviews);
   an earlier signature never carries over. Done when the Sign-off line is
   filled.
5. **Show the order, then send the signed one.** Showing the `change-order`
   is the class `send-change-order-to-client`; the signed order that moves a
   date or scope is its own class, `move-client-date-or-scope`: request it
   with `release_request`, naming the change order's `ref`. Prepare the
   message to the client the same day for release, in the
   client's channel, using the formula: "Yes, we can do that. It sits outside
   the current scope, so here is what it takes: hours, cost, date, and the
   option to swap with X." Done when the client has options, not a refusal.
6. **Record the client approval** on the change order (who, when, where the
   proof is). Done when it sits in the project tool and the
   next invoice or scope document reflects it.
7. **Brief the work** only after client approval of a paid change (a WhatsApp
   "ok" from the approver counts if it is saved; see
   [Approvals and decision trail](../frameworks/approvals-trail.md)).
8. **Review monthly.** Sum paid changes and swaps against the signed scope. Done
   when a run of requests above 10 percent of the scope triggers a new-scope
   conversation in the next review [judgment].

## Decision points

- Charge or swap: nothing is absorbed. A small request still takes a swap
  or a change order at the owner's price; a fix of our own miss is not a change.
- Another country inside a UAE dispute: a request for another country inside a
  UAE dispute is separated first. Resolve the UAE part in full; for the rest
  write one line (outside scope, nothing planned, priced or dated for it) and
  tell the client plainly; never offer it as an option, a trade or a
  bargaining chip. An option on the table is a quote, and a quote is a plan;
  even a declined option that carries a number is read as available. See
  [uae](../uae.md), "Another country", and
  [scope](../../uae-market/scope.md).
- The client is senior and pushes: do not argue the contract; present the swap
  or the price as a business choice and let them choose.
- Request affects results (more channels dilute budget): involve the Performance
  Lead before agreeing.
- Pattern of creep: show three months of extra hours and move them to change
  orders
  at the owner's fixed price, paid first.
- Genuine agency miss disguised as scope: if the original brief covered it, it
  is a fix; do not charge.

## Quality gate

The client can accept the change without feeling policed; the written record
reproduces price, date, scope and approver; margin on the account is tracked
monthly.

## Output

`change-order` (template linked above), signed off by the Managing Director.
It lives in the project tool.


## Failure modes

- Saying no without an option. Detect: the client asks for the managing-director
  agent. Fix:
  always bring a swap, a price or a date.
- Silent absorption. Detect: hours burn above plan with no record.
- Charging for a fix. Detect: the client cites the brief. Fix: step 1 must read
  the brief, not only the contract.
- Options that name another country. Detect: a draft shows a foreign market
  with a number, a date or a "later" beside it. Fix: delete it; one line of
  decline, no figure.
- Over-formal wording that sounds like a threat in a relationship culture. Fix:
  lead with yes and the path to yes.

## Effort

10 minutes for a small call, 45 minutes for a priced change order.

## Choosing

- Small, inside the spirit of scope: absorb once and log; two in a row
  becomes a change order.
- Larger or new channel: change order with price from the cost sheet.
- Client says no to the price: the swap option, a later date, or a
  smaller format; not a discount.
- Urgent unpaid work: do not start until the order is signed.
