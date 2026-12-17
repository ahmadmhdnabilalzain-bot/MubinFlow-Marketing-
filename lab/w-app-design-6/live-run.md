# Live run, 17 Dec 2026 (w-app-design-6)

Real tool: apps/web under `next dev` (lab/w-app-design-6/serve.sh) on the
made-up bakery run folders (lab/w-app-visual-2/make-runs.sh),
development sign-in, captures by tools/capture.mjs --scroll-set --video
and tools/visual-probe.mjs, pictures by lab/w-app-design/shoot.mjs.

Spend (USD 15 in all: 12 judging, 3 pictures): none so far.
- Pictures: tools/app-art.mjs --ui, picture 7 of 9: HTTP 402 "prepayment
  credits are depleted". No cost recorded. Blocked.
- Judging: a first run was refused before any call: 15 pictures of
  lab/w-app-design/ui-pick/ are not in the private references repository
  (only refs/ and side-by-side/ were pushed). Reported to the lead.

Found: the figures chart (recharts) never drew on the page as captured:
its container stayed 0 by 0, so the judge saw an empty box (the round 5
capture shows the same hole). Now plain SVG drawn on the server.
Fixed here: scripts/add-figures.ts (targets need a period key since the
period model), OrderViz (start date, not month), capture.mjs merge.
Pre-existing failures, same with my changes removed: arabic-records
(signup.checkout record) and visual-evidence "reads the file again".
