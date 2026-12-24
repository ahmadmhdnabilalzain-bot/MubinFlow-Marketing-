# Template: website-motion-choice

The website moves in one of three ways (`LEDGER.md` 5bb): live 3D, film, or 3D
made in advance. It comes with the concept the client picks (on our own site,
the one the owner picks); the client is asked nothing more (5bu). The agents
settle anything left open and the `account-manager` records it. Film or made 3D
means a `website-motion` is made; live 3D is made in the build.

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
- Client approval: the pick: name and role, YYYY-MM-DD, where the proof is
- Release: who, YYYY-MM-DD, level <n>, standing release name

## Choice
Motion: live-3d | film | made-3d.
Job: client | agency-only.
Decided by: the pick (name, role), or the agent that settled it.
Date: YYYY-MM-DD.
Note: how the picked concept moves.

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
