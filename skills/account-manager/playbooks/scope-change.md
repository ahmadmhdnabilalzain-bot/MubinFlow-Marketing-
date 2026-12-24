# Playbook: control scope and change

We hold no meetings, calls or visits with clients: read every call, meeting or
visit with a client below as a written message in the client's app or email.

## Trigger

Any request, however small, that might not sit inside the signed scope of work:
an extra channel, extra assets, extra rounds, faster delivery, extra reporting,
work for a sister company, "while you are at it".

## The rules that bind this playbook

- Never quote or hint at a price (4qq), except the two content packages'
  told prices.
- There are no new orders that carry a price and no manual price
  adjustment (4qy). A request outside the signed scope is a new order
  the client places, priced from the set price list when the owner sets
  it, paid in full in advance with no deposit (4qs). Nobody marks it
  paid: the provider's confirmation does (4qx).
- One free round per social piece (5ba), two on a website or logo (4qr);
  a further one is refused plainly.
- No person from our side waits or confirms (4qp): the managing
  director agent signs off, and the flow carries the client's
  approval.

## Inputs

Artifact ids consumed: `work-request`, `proposal` (Scope of work, Exclusions,
Change control), `roadmap-90d`, `status-report`, `agency-scorecard`,
`account-plan`.

The signed proposal and scope of work, the package hours or deliverable counts
used to date, the `roadmap-90d`, the Project Manager's effort estimate, the
account health score.

## Steps

1. **Classify the request** against the scope text, quoting the line. Done when
   the verdict is in scope, in scope but over the monthly volume, or out of
   scope.
2. **Measure the effort.** Work needed from another role is asked through that
   role's manager, never as a consult: the operations manager for the Project
   Manager's schedule impact; the creative director for a creative
   specialist's hours (a delivery plan only). Done when you hold the hours and
   what slips. You hold no price.
3. **Choose the response.** Options: (a) swap: add it and drop something equal,
   (b) a new order from the client, paid in full in advance, (c) defer to the
   next quarter. A round past the limit is refused plainly. No goodwill
   absorption: free work breaks the cost rule. Done when you have a
   recommendation and a reason in the client's terms.
4. **Write the `request-routing`**
   ([template](../templates/request-routing.md)),
   a scope and dates record with no price, for every option. Every version
   is signed off by the `managing-director` (the catalogue names no
   reviewer, so none reviews); an earlier signature never carries over.
   Done when the Sign-off line is filled.
5. **Show the record, then send the signed one.** Showing the `request-routing`
   is the class `send-request-routing-to-client`; the signed record that moves a
   date or scope is its own class, `move-client-date-or-scope`: request it
   with `release_request`, naming the record's `ref`. Prepare the
   message to the client the same day for release, in the
   client's channel, using the formula: "Yes, we can do that. It sits outside
   the current scope, so here is what it takes: hours, date, and the
   option to swap with X." Done when the client has options, not a refusal.
6. **Record the client approval** (who, when, where the proof is). Done when
   it sits in the project tool and the scope document reflects it.
7. **Brief the work** only after client approval and, for a new order, after
   the provider confirms payment (a written "ok" from the approver in the app or
   by email counts for the scope; see
   [Approvals and decision trail](../frameworks/approvals-trail.md)).
8. **Review monthly.** Sum swaps and new orders against the signed scope. Done
   when a run of requests above 10 percent of the scope triggers a new-scope
   conversation in the next review [judgment].

## Decision points

- Swap or new order: nothing is absorbed. A small request still takes a swap
  or a new order; a fix of our own miss is not a change.
- Another country inside a UAE dispute: a request for another country inside a
  UAE dispute is separated first. Resolve the UAE part in full; for the rest
  write one line (outside scope, nothing planned or dated for it) and
  tell the client plainly; never offer it as an option, a trade or a
  bargaining chip. An option on the table is a plan; even a declined option
  that carries a number is read as available. See
  [uae](../uae.md), "Another country", and
  [scope](../../uae-market/scope.md).
- The client is senior and pushes: do not argue the contract; present the swap
  or the new order as a business choice and let them choose.
- Request affects results (more channels dilute budget): involve the Performance
  Lead before agreeing.
- Pattern of creep: show three months of extra hours and move them to new
  orders from the client.
- Genuine agency miss disguised as scope: if the original brief covered it, it
  is a fix; do not charge.

## Quality gate

The client can accept the change without feeling policed; the written record
reproduces scope, date and approver; margin on the account is tracked
monthly.

## Output

`request-routing` (template linked above, no price), signed off by the Managing
Director. It lives in the project tool.

## Failure modes

- Saying no without an option. Detect: the client asks for the managing-director
  agent. Fix: always bring a swap, a new order or a date.
- Silent absorption. Detect: hours burn above plan with no record.
- Charging for a fix. Detect: the client cites the brief. Fix: step 1 must read
  the brief, not only the contract.
- Options that name another country. Detect: a draft shows a foreign market
  with a date or a "later" beside it. Fix: delete it; one line of decline.
- A price in the message. Detect: a figure appears. Fix: delete it (4qq).
- Over-formal wording that sounds like a threat in a relationship culture. Fix:
  lead with yes and the path to yes.

## Effort

10 minutes for a small call, 45 minutes for a scope-and-date record.

## Choosing

- Small: still a swap or a new order; a fix of our own miss is not a
  change.
- Larger or new channel: a new order from the client.
- Client declines the new order: the swap option, a later date, or a
  smaller format; not a discount.
- Urgent unpaid work: do not start until the provider confirms payment.
