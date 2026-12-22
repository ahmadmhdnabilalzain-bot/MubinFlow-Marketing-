# Template: concept-cards

The card step of a website order (`LEDGER.md` 4yg): one page per client
is read from the signed brief, three writers draft twelve short concept
cards, code gates drop the weak ones, a reader who has not seen the
brief checks what each is for, and a blind ranking picks five to show.
The code gates check them; the client's pick signs them off. Costs,
faults and seats stay internal: a client sees a card's words and picture
only. Where something does not apply write "Not applicable:" and why.

```
# Concept cards (`concept-cards`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `creative-director`
- Sign-off: `account-manager`, on the client's pick
- Status: draft | signed off | superseded
- Built from: `client-brief` v<n> (signed off, required)

## Cards
One row per kept card. The shown cards are the client's choice; a spare
waits in case a picture fails.
| Card | Headline | Idea | Shown |
|---|---|---|---|

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `generation-specialist` | pictures the shown cards | - |
| `account-manager` | offers the client their pick | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
