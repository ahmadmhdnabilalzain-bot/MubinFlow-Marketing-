# Template: council-record

The record of the concept council of a website order (`LEDGER.md` 4lm
steps 3 and 4). At least three members on at least two different models
brainstorm the sector, what makes the site attractive and the extra value
we can give, draft whole-page concepts, cross-review, and return five.
The whole council is timed: about two minutes, five at most; a longer run
is refused as a record. One per website order. The `creative-director`
writes it from the council's output; the concept step needs it signed off.
Where something does not apply write "Not applicable:" and why.

```
# Council record (`council-record`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `creative-director`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `client-brief` v<n> (signed off, required)
- Reviews: `quality-reviewer`: agree | change | object, YYYY-MM-DD
- Sign-off: `operations-manager`, YYYY-MM-DD

## Members
At least three, on at least two different models (one vendor may
supply both). Vendor: anthropic | google |
openai | other.
| Id | Vendor | Model |
|----|--------|-------|

## Round 1 notes
One row per member: the sector, what makes the site attractive, the extra
value we can give.
| Member | Sector | Attraction | Extra value |
|--------|--------|------------|-------------|

## Drafts
Every concept drafted: who drafted it, who backed it (never only the one
who drafted it).
| Concept | Drafted by | Backed by | Headline |
|---------|------------|-----------|----------|

## The five
The five concept ids the council returns, each a row of Drafts.

## Timing
Seconds: the whole council, at most 300.
Target seconds: 120.
Limit seconds: 300.
Third vendor: different-vendor | another-model-same-vendor.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `generation-specialist` | turns the five into prompts | - |
| `marketing-strategist` | reads the sector notes | - |
| `quality-reviewer` | reviews the record | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
