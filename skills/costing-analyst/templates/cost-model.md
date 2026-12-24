# Template: cost-model

Artifact id `cost-model`. Producer: Costing Analyst. Reviewer:
`operations-manager`. Sign-off: `managing-director`. Never released:
it stays inside the agency and the client never sees it. It costs one
package line by line, in USD, and feeds the proposal or the
recommendation; pricing is parked (4qq, 4qy), so it holds no price.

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
- What is costed, exactly as offered: the mix, the counts, the
  languages and the months, so the mix can be changed in one place

## Cost lines
- One row per paid call: line, the item it is a cost of, count,
  unit price in USD, cost in USD (count times unit price), the date the
  rate was read, the source; a rate that cannot be read is tagged
  unverified in the line; at least one row

## Priced items
- One row per item sold: its id, the count and our cost of it (the sum
  of its lines). No price and no half-price flag: the owner sets the
  price later (4qq, 4qy).

## Total and price
- The cost total in USD (the sum of the lines). No price and no margin.

## Listed apart
- Permits, third-party licences and printing at cost; outside talent
  and shoots at + 20% (4hp); never inside the total: item and USD; at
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
