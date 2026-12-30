# Template: website-motion-choice

The client picks one of three for the website (`LEDGER.md` 5bb): live
3D, film, or 3D made in advance. It is asked before payment, as a line
of the list of what is required (`LEDGER.md` 5dq, later than 5bb); this
record files that answer once the concept pictures are signed off. The
`account-manager` asks and records it (our own brand site carries all
three). The choice is the client's own and is binding. On our own site
the owner chooses. Film or made 3D means a `website-motion` is made;
live 3D is made in the build. An order that stored the old answer
"static" is asked again.

```
# Website motion choice (`website-motion-choice`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `account-manager`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-concept-pictures` v<n> (signed off, required)
- Reviews: `creative-director`: agree | change | object, YYYY-MM-DD
- Sign-off: `operations-manager`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
- Release: who, YYYY-MM-DD, level <n>, standing release name

## Choice
Motion: live-3d | film | made-3d.
Job: client | agency-only.
Decided by: name, role (client on a client job, owner on our own site).
Date: YYYY-MM-DD.
Note: what the client said, in their words where possible.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | plans the build for the choice | - |
| `creative-director` | makes the film or made 3D | - |
| `graphic-designer` | keeps the design to the choice | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
