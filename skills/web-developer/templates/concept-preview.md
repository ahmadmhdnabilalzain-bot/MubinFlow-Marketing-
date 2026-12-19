# Template: concept-preview

The preview step of a website order (`LEDGER.md` 4qe). One per website,
written after the five landing concepts are filed and before the owner's
go (our own site) or the pictures (a client job): each kept concept as one
static, coded page that shows its header, hero and next two sections in
its own colours, type, language and supplied screens. Each page is
captured on desktop and phone and judged by the floor gate against the
reference list before anyone sees it. The `web-developer` builds the
pages; code holds the colours, fonts, signed facts and screens to the
concept; the `creative-director`'s seat judges. On our own site the owner
picks from the previews that passed; for a client job the creative
director decides. A concept whose preview failed twice is held with its
reasons, and its capture is never shown. Where something does not apply
write "Not applicable:" and why.

```
# Concept previews (`concept-preview`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-concept` v<n> (filed, required)
- Reviews: `creative-director`: agree | change | object, YYYY-MM-DD
- Sign-off: `operations-manager`, YYYY-MM-DD
- Fingerprint: the fingerprint of the concept set the pages were made for
- Cost: USD spent on the pages and their judging

## Previews
One row per concept. The page (`index.html`), its desktop and phone
captures and the floor gate's verdict file are kept with the row, under
`docs/concept-preview/<concept>/`. Outcome: passed or held; a held
concept keeps its reasons. The rounds and the cost of each page are
kept with its row.
| Concept | Headline | Outcome | Reasons |
|---|---|---|---|

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `creative-director` | judges the held concepts, approves the rest | - |
| `generation-specialist` | makes the pictures of the chosen concepts | - |
| `account-manager` | shows the passed previews to the owner | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
