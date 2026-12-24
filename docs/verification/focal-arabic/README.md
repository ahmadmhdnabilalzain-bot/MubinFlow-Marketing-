# Focal rule and Arabic aspect on two of our starters (24 December)

Not a floor run. `tools/floor-all.mjs` refuses to start while the
owner's judging hold (LEDGER 4oj, 4ok) is on, and the hold was left
alone. What ran: the real capture tool on two starters served locally,
then the floor tool's own counting and task-writing functions. No
judge was called and nothing was scored.

- cap-img: `skills/web-developer/templates/imagery-starter`
- cap-gl: `skills/web-developer/templates/domgl-starter` (its three
  work pictures start low on the first screen, each under a tenth of
  it, so none counts)

Commands:

- `node --import tsx tools/capture.mjs <local url> --local --out <dir>`
- `pieceFromCapture`, `marketingCdCount`, `cdTask` and
  `marketingVisualTask` on those captures

Output:

```
cap-img {"count":1,"headline":1,"pictures":0,"action":0} focal points above th
e fold 1 faults {"headlineWords":3,"buzzwords":[],"passive":[],"focal":1,"inve
nted":["25.34","55.42"]}
cap-gl {"count":1,"headline":1,"pictures":0,"action":0} focal points above the
 fold 1 faults {"headlineWords":2,"buzzwords":[],"passive":[],"focal":1,"inven
ted":["1","2","3","4","5","6","7","8"]}
arabic=false: aspect in the task: false
arabic=true: aspect in the task: true
```
