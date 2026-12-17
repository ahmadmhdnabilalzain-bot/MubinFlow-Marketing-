# Template: cost-model

Artifact id `cost-model`. Producer: Costing Analyst. Reviewer:
`operations-manager`. Sign-off: `managing-director`. Never released:
it stays inside the agency and the client never sees it. It prices one
package line by line and feeds the proposal or the recommendation,
whichever carries the price, and any change order.

```
# Cost model (`cost-model`)

- Client: client name
- Version: v<n> (a whole number), YYYY-MM-DD
- Author: `costing-analyst`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `client-brief` v<n>
- Reviews: `operations-manager`: agree | change | object, YYYY-MM-DD
- Sign-off: `managing-director`, YYYY-MM-DD

## The package
- What is priced, exactly as offered: the mix, the counts, the
  languages and the months, so the mix can be changed in one place

## Cost lines
- One row per paid call: line, the priced item it is a cost of, count,
  unit price in AED, cost in AED (count times unit price), the date the
  rate was read, the source; a rate that cannot be read is tagged
  unverified in the line; at least one row

## Priced items
- One row per item sold: its id in the owner's fixed price table, the
  count, the price (the table price times the count), our cost of it
  (the sum of its lines) and whether that cost is above half the
  price. An item not in the table has no price: the owner sets it.

## Total and price
- The cost total in AED (the sum of the lines), the price (the sum of
  the items sold, never the cost times a number) and the margin (price
  less cost)

## Listed apart
- Permits, third-party licences and printing at cost, never
  multiplied and never inside the total: item and amount in AED; at
  least one row

## Open items
| Item | Owner | Due |
|------|-------|-----|
- One row per open item; Owner is an agent id or a named person with
  a role; Due is YYYY-MM-DD

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | What they do next | YYYY-MM-DD |
| `managing-director` | What they do next | YYYY-MM-DD |
| `project-manager` | What they do next | YYYY-MM-DD |
```
