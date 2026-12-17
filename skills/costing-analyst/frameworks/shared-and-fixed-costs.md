# Shared and fixed costs

Use for costs that are not made by one client's posts: Cloudflare
relays and hosting, platform subscriptions and monthly minimums.

## The rule
Allocate each shared monthly cost to a client by an equal share across
active clients, stated on the sheet. Fixed costs that exist whether or
not a client buys (a platform plan, a domain) are shared the same way;
the card shows each at its monthly figure.

## Lines
- Cloudflare Workers Paid plan: USD 5 a month for the account, plus
  request and CPU overage after the included 10 million requests and
  30 million CPU ms [S9]. The Gemini and Google relays run on it.
- Hosting for the client's reports and pages: at the account's
  monthly cost, from the invoice.
- Allocation on sheets: the Workers Paid plan, USD 5 a month [S9],
  shared equally by the active clients; with 10 active clients, USD
  0.50 each. Hosting is added from the invoice when it exists.

## Steps
1. Read the last full month's invoices for the shared services.
2. Divide by active clients (clients with a package running).
3. Put the share on each sheet as one line with its basis.
Done when the line names the invoice month and the client count.

## Monthly lines over a project term
For a project of a few weeks, sort every shared line into one kind
and say the kind on the sheet:
- **(a) Flat plan, billed per month started** (hosting, a plan fee):
  count the whole calendar months the project touches, because the
  provider bills whole months.
- **(b) Usage-priced** (relay requests, CPU milliseconds): count by
  use, shared on the use; never multiply by months.
- **(c) Per-project one-off**: once, at its invoice.

Then use ONE month count for every kind (a) line, state it, and price
the sensitivity once: one month fewer or more, as a note. Why: a
mixed basis (one line prorated, another in whole months) makes the
total depend on which line was looked at first, and the margin
shown to the owner would change with it.

Worked, a six-week campaign from 20 January to 2 March (touches
three calendar months), ten active clients, rate USD 1 = AED 3.6725:
- Plan line, kind (a): Workers Paid plan USD 5 a month [S9], share
  USD 0.50 a month x 3 months = USD 1.50.
- Usage line, kind (b): the client's measured 3 million relay
  requests at USD 0.30 per million = USD 0.90 `[judgment]` (the
  account allowance assumed used up); no month count.
- Total USD 2.40; AED 8.81 of cost; the item has no price in the
  owner's table (no price: the owner sets it).
- Sensitivity: one month fewer is USD 1.90, AED 6.98 of cost; one more
  is USD 2.90, AED 10.65. Say so as a note.

## When the standard move is wrong
- A client that drives most of the traffic (a large reporting page):
  charge a measured share, not an equal one, and say so.
- Fewer than three active clients: the equal share overstates; use
  three as the divisor and flag that the first clients carry less.

## Failure modes
- Charging the full plan to the first client.
- Forgetting the share when the client count changes: re-estimate on
  every join or leave ([refresh](../playbooks/refresh-rate-card.md)).

## Choosing
- Equal share across active clients: the default for the plan fee.
- Measured share: a client driving most of the traffic.
- Whole months started: flat plans. Prorated by use: usage meters.
  One month count for every flat line; never mixed.
- Near alternative, a share by revenue: it makes a big client carry
  more cost for the same use; not chosen.
- Rate to read, 2026-12-14 [S9]: Workers Paid USD 5 a month; 10
  million requests and 30 million CPU ms included.
