# Template: website-motion

The motion step of a website order (`LEDGER.md` 4kq). One per website,
written after `website-visuals` is signed off: the animation concepts for
the approved pictures (how the layers move, scroll and enter), each shown
as a short preview. `quality-reviewer` and `cro-specialist` check them;
the `creative-director` approves one; then the `web-developer` applies it
in a build round. It stays inside the agency: the owner and the client are
not approvers here and the document has no client approval or release.
Motion is never decided before the pictures. Where something does not
apply write "Not applicable:" and why.

```
# Website motion (`website-motion`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-visuals` v<n> (signed off, required)
- Reviews: `quality-reviewer`: agree | change | object, YYYY-MM-DD;
  `cro-specialist`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD

## Motion concepts
At least two, each a different way the layers move. Layers: the asset
ids of `website-visuals` that move; each is its own layer.
| Id | Layers | Move | Scroll | Enter | Reduced motion |
|----|--------|------|--------|-------|----------------|

## Previews
One short preview per concept, up to 20 seconds, a file the reviewers
open.
| Concept | File | Seconds |
|---------|------|---------|

## Checks
Each reviewer's check of each concept it looked at: weight, speed, the
reduced-motion fallback, the conversion path. The chosen concept has a
last check of `agree` from both.
| Concept | By | Verdict | Note | Date |
|---------|----|---------|------|------|

## Choice
Winner: the concept id.
Why: the reason, against the approved pictures.
Approved by: `creative-director`, YYYY-MM-DD.

## Apply
Build round: the round that applies it, from 1.
Note: what the build changes.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `cro-specialist` | reads the page with the motion | - |
| `seo-specialist` | reads the page with the motion | - |
| `quality-reviewer` | reviews the build round | - |
| `performance-lead` | reads the weight and speed | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
