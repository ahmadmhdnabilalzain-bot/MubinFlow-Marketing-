# Template: website-design

The page-design step of a website order (`LEDGER.md` 4kp, 4kq). One per
website, written after `website-visuals` and `website-copy` are signed off:
each page designed around the approved pictures. Words a visitor reads or
clicks (headline, buttons, prices, legal lines) are live text in code, never
pixels in a picture; a picture may be split into layers for depth.
`quality-reviewer` and `cro-specialist` check each page; the
`creative-director` approves; the animation concepts of `website-motion`
come after. It stays inside the agency: the owner and the client are not
approvers here and the document has no client approval or release. Where
something does not apply write "Not applicable:" and why.

```
# Website design (`website-design`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `graphic-designer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-visuals` v<n> (signed off, required);
  `website-copy` v<n> (signed off, required)
- Reviews: `quality-reviewer`: agree | change | object, YYYY-MM-DD;
  `cro-specialist`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD

## Pages
One row per page. Pictures: the asset ids of `website-visuals` the page
uses. Words: always `live-text`.
| Page | Pictures | Words | Layout | Layers |
|------|----------|-------|--------|--------|

## Checks
Each reviewer's check of each page. Every page has a last check of
`agree` from both.
| Page | By | Verdict | Note | Date |
|------|----|---------|------|------|

## Approval
Why: the reason, against the approved pictures and the concept.
Approved by: `creative-director`, YYYY-MM-DD.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds the pages from the design | - |
| `creative-director` | approves the animation concepts later | - |
| `copywriter` | reads the words in place | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
