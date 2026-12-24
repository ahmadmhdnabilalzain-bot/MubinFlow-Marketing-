# Playbook: estimate a package

## Trigger
A package is offered to a client, or the Managing Director asks what
a package costs to make.

## Inputs
The package as offered (deliverables, counts, languages, sizes,
durations, periods); the client's plan of post types if one exists; the
[rate card](../frameworks/rate-card.md); the run log if any.

## Steps
0. Check the plan has post types, counts, languages, durations and
   periods. If not, return it to its producer (the Account Manager or
   Strategist who wrote it) with the missing fields named; do not
   fill gaps with a typical client. Done when the plan is whole or
   returned in writing.
1. Write the mix at the top of the sheet: post types and counts, the
   languages, platforms, film seconds, periods, report. Done when one
   block holds every figure that changes the price.
2. Map each post type to its calls
   ([map](../frameworks/deliverable-to-service-map.md)). Done when
   every type has agents, still counts, film seconds, voice and music.
3. Count Claude tokens per run ([counts](../frameworks/token-budgets.md)).
   Done when each agent run has its counted steps.
4. Set the allowance ([pass rate](../frameworks/retries-and-rejects.md)).
   Done when each text run has a counted step list and each generation
   a quantity at 1 / 0.9.
5. Price each line from the card with its date. Done when no line
   lacks provider, model, unit, price, currency, date, source.
6. Add the monthly lines and the shared share
   ([shared](../frameworks/shared-and-fixed-costs.md)); read its
   section "Monthly lines over a project term" first when the project
   is shorter than a period or crosses periods. Done when the share
   names its basis and each line its kind and period count.
7. Total and convert ([formula](../frameworks/method-and-formula.md)),
   then, for one of the two social packages only, show its told price
   and the margin ([price rule](../frameworks/price-rule.md)). Done
   when the sheet shows USD, AED and the price or "price held".
8. List the apart lines at cost. Done when each is quoted or "none".
   A piece whose media is a shoot or a real-world service follows the
   [field-work card](../frameworks/field-work-card.md); done when each
   such line is its own line, outside the fixed-price total.
9. Run the [checks](../checklists/cost-sheet-checks.md), then hand the
   sheet to the Managing Director and Operations Manager.

## Bundles: all in one, and all in one plus full rework
(LEDGER 4gq)
- **All in one** = SEO, website, scheduling, content, campaigns.
  **All in one plus full rework** = all in one plus logo and brand
  identity (a full rebrand).
- Cost each service on its own sheet at its own formula
  ([service lines](../frameworks/service-route-lines.md)); each
  service's price is its own fixed price; the bundle price is the sum
  of those prices. No bundle discount (LEDGER 4cl, 4ml).
- **Campaigns are ads management** (LEDGER 4un, 4uo): the price is not
  set, it is quoted, with the daily replies, never worked from the
  campaigns service's cost lines (profile audit, build, launch, optimise,
  report). Those lines are our cost, shown with the margin.
- Ad spend is the client's own money on its own ad account and never
  appears on the agency's invoice. Other pass-throughs stay at cost,
  outside the sum ([apart](../frameworks/pass-through-lines.md)).
- A client who wants less is sold fewer services, never a lower
  price. Done when the bundle sheet lists each service, its
  price, and the sum, and the sum equals the parts.

## Decision points
- The plan was chosen by the agent, not the client: cost that plan;
  a clear client request wins and is what is costed (LEDGER 4fy).
  Record "chosen by the agent, client agreed or not yet asked", and
  list what a clear request removed. A correction is a new sheet.
- Mix not given: use the assumed mix in the examples, say so at the
  top, and show the all-pictures and all-films prices.
- An unverified rate above 10% of the total: tell the Operations
  Manager, who tells the Managing Director before the quote goes anywhere.
- The client asks for a lower price: change the package (fewer films,
  shorter, fewer languages); never the price.

## Quality gate
Checklist passes; the sheet reproduces its own total from its lines.

## Output
A cost sheet from the [template](../templates/review-cost-sheet.md).

## Failure modes
Average post used for a mixed plan; wrong model rate; seconds
delivered used for seconds generated; stale rate; licence missing.

## Effort
About forty minutes for a new package, ten for a mix change.

## Choosing
- This playbook: a monthly social package with a plan of post types.
  Does not fit: a standalone service (website, logo, kit), which runs
  [estimate from an inquiry](estimate-from-an-inquiry.md); a package
  over several periods with changing mix, which runs
  [multi-period](cost-a-multi-month-package.md).
- A client who states a ceiling: [fit to a budget](
  fit-a-package-to-a-budget.md), not a discount here.
- Near alternative, a rate per post: quick to quote, wrong because a
  film costs about five times a picture; not chosen
  ([mix](cost-the-post-mix.md)).
- Costing the plan the agent chose against the plan the client asked
  for: the client's clear request wins (LEDGER 4fy).
