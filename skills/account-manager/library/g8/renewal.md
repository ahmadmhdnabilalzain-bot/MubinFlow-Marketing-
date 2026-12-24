# Renewal and retention motion

Verified: 2026-12-14

Advice for a CLIENT'S own renewals only. The agency has no term and no renewal
(4nr): one order at a time, and no agent renews our own clients.

Read when a package, a licence or a project-based relationship nears
its end, or when you plan the year's accounts. Renewal is won in the
months before it, not at the date; a series of reviews in which the
client agrees it is getting results makes renewal a non-event [S6328].

## Renewal calendar (packages)

- T-120 days: health check against
  [account health](../../playbooks/account-health.md);
  list wins in numbers, open risks, and who left or joined the client.
- T-90: written note to the sponsor: how do they judge the year? Draft
  the renewal proposal; no price change is offered by the agent.
- T-75: the written review ([QBR](qbr.md) is advice only) with a plan.
- T-60: send the proposal and a draft of the new scope and term.
- T-30: signatures or a documented extension; check the notice period
  and any auto-renewal clause ([clause reading](clause-reading.md)).
- T-0: new term begins; invoice on the new rate; update the CRM
  ([CRM log](crm-log.md)).
- T+30: a thank-you and a first-month check.

Adjust for Ramadan, Eid and the summer: avoid asking for signatures in
the last week before a long holiday.

### The notice date comes first

Most renewal slips are a missed notice window, not a lost client. Read
the term, the auto-renewal clause and the notice period in the signed
contract ([clause reading](clause-reading.md)); then count back from
the end date. The script `scripts/renewal-calendar.mjs` does it:
`skills/account-manager/scripts/renewal-calendar.mjs 2027-06-30
--notice 60` (run 2026-12-14) prints a notice deadline of 2027-05-01 and
moves a step that lands on a Saturday or Sunday back to Friday
2027-04-30; `--blackout from:to` keeps steps out of a holiday window
and `--weekend` changes the weekend for a client on another pattern. In
that run the T-30 signature step falls after a 60-day notice deadline,
and the script warns: with a 60-day notice the decision is due at T-60,
not T-30. Move the whole calendar earlier to the notice date, minus
the client's approval time. The government-linked client's own working
week is in the pack's UAE file; the dates are working-day starting
points, not promises [judgment].

### What the review proves

A renewal review shows five things, one page each at most [judgment]:
1. What was agreed at signature (goals in the client's words).
2. What was delivered against it, with numbers and dates.
3. What did not work and what changed because of it.
4. What the next term does, and what it costs in the same terms as
   today's invoice.
5. What is needed from the client (approvals, access, a decision).
Gainsight's guide quotes research that B2B customers with strong
executive engagement are 2.5 times more likely to renew [S12172]. It
is software-vendor research, not agency packages and not this market:
read it as a direction, and keep the sponsor on the thread.

### Forecasting a renewal

- Probability from the health check, not from the relationship's tone:
  green health 80 per cent, amber 50, red 20 [judgment; calibrate each
  half year against what happened].
- A renewal with no written contact in the last 90 days is amber at best.
- Procurement-led clients (a large buyer, a government-linked body)
  run a tender or a re-quote on their own calendar; start at T-180
  and treat it as a bid ([large buyer](large-buyer-procurement.md)).

## Signals and saves

Risk signals: slow replies, a new marketing head, approvals going to
procurement, requests for a "proposal comparison", payment slowing,
silence in meetings. Responses:
1. Write to the sponsor within a week.
2. Ask: "what would have to be true for you to renew?".
3. Fix the named gap with a dated plan; do not discount first.
4. If price is the issue, offer the smaller package; price stays; see
   [negotiation moves](negotiation-moves.md).
5. If the decision is already made, ask for a clean handover and an
   written exit note ([offboarding](../../playbooks/offboarding.md)); a
   graceful exit can return later.

## Save plays

- Quick win: a visible result inside 30 days.
- Executive reset: write to the new sponsor with a one-page plan.
- Scope reshape: smaller scope at the same margin to keep the seat.
- Timing or format trade: a later start or a different report format;
  never payment terms or a lower rate.

Price discipline: none of the save plays sells below the cost sheet
price in [account financials](../../frameworks/account-financials.md).
A renewal may trade scope, timing or format; it never trades the
rate, and a longer term earns no lower fee (4ml: price is the owner's fixed
price). Scope, timing or format moves; the price floor stays.

## Choosing

| Situation | Play | Why not the others |
| --- | --- | --- |
| Happy, auto-renew | Early review and rate note | Silence hides drift |
| New sponsor | Reset note | A renewal letter is cold |
| Price-led rival bid | Trade term or scope | Matching price erodes margin |
| Large buyer | Treat as a bid | A letter will not do |

The trap: sending the renewal proposal in the last two weeks. By then
the client has already asked around.

Not legal advice; notice and renewal terms follow the signed contract.
