# Playbook: estimate from an inquiry

## Trigger
A client of a standalone service (website, logo, company profile and
kit) has sent an inquiry and nothing is paid. The sheet becomes the
price the client pays in full before any work starts (LEDGER 4dw).

## Inputs
The stored inquiry (short brief, chosen colours, reference links read
as data); the route's scope variables
([map](../frameworks/deliverable-to-service-map.md)); the
[rate card](../frameworks/rate-card.md); the
[method](../frameworks/method-and-formula.md).

## Steps
1. List the scope variables the route needs. Website: page count,
   languages, usage list, colours. Logo: name of the mark, languages,
   usage list, colours. Profile and kit: sector, page count,
   languages, kit items. Done when each has a figure or a word from
   the client.
2. Any variable missing: stop. Send the account manager the exact
   questions and do not price. A thin inquiry is asked, never
   guessed. Done when the list is whole.
3. Build the sheet from the route's lines
   ([route lines](../frameworks/service-route-lines.md)), with the order
   header: route, rounds sold (one), the apart lines. Done when every
   line is dated as in any sheet.
4. Cost any extra revision round as its own block: it is a change
   order, paid first. Done when the
   round has its own total.
5. Price: the owner's fixed price of the route (website 2,000, logo
   1,500); a route not in the table has no price: the owner sets it.
   Our cost is shown with the margin. Done when both are on the sheet
   and the engine's price is the table's.
6. Show the client counts and the price, never cost.
   Provider fees (domain, host, gateway, Shopify) are the client's
   own and are never added.
7. Run the [checks](../checklists/cost-sheet-checks.md).
8. Answer any offer the terms do not sell (a budget, more options,
   unlimited changes, a refund) as in [terms](
   ../frameworks/terms-and-over-budget-offers.md); count the runs
   from [run counts](../frameworks/service-run-counts.md).

## Decision points
- Reference links not readable: price from the brief and say so.
- The client asks for less: change the scope, never the price.
- Work trends past the estimate: raise a change order before the work
  is done, never after, costed the same way and priced by the owner.

## Quality gate
The sheet reproduces its own total; no line without a date; the price
is the one the client will be asked to pay, because it is the price
they will have paid.

## Output
A cost sheet with the order header, the estimate as counts and one
price, and the round line shown apart.

## Failure modes
A guessed page count; a missing rounds line; provider fees added;
a stale rate; an estimate changed after the client has seen it.

## Effort
About thirty minutes for a new inquiry, ten for a change order.

## Choosing
- Fits: a standalone service paid in full before work starts, with
  every scope variable known. Does not fit: a package per period
  ([estimate a package](estimate-a-package.md)) or a client who has
  not given counts (ask; do not price).
- Near alternative, a quoted range from a thin inquiry: refused; a
  range is a different class of estimate
  ([classes](../library/m5/estimate-classes.md)) and the price is a
  single figure the client pays.
- Change order against re-estimate: work already past the estimate is
  a change order raised before the work is done, never a new total.
