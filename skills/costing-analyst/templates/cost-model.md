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
- One row per paid call: line, count, unit price in AED, cost in AED
  (count times unit price), the date the rate was read, the source; a
  rate that cannot be read is tagged unverified in the line; at least
  one row. One free-revision row per piece type: count times the
  cost of its costliest element made once, never a reshoot

## Total and price
- The cost total in AED (the sum of the lines), and the selling price:
  the total times five, rounded up to AED 10, no minimum

## Listed apart
- Ad spend, permits, third-party licences and printing at cost, never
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
