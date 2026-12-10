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

## When the standard move is wrong
- A client that drives most of the traffic (a large reporting page):
  charge a measured share, not an equal one, and say so.
- Fewer than three active clients: the equal share overstates; use
  three as the divisor and flag that the first clients carry less.

## Failure modes
- Charging the full plan to the first client.
- Forgetting the share when the client count changes: re-estimate on
  every join or leave ([refresh](../playbooks/refresh-rate-card.md)).
