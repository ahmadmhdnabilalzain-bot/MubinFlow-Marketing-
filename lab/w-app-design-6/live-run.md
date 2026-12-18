# Live run, 17 Dec 2026 (w-app-design-6)

Real tool: apps/web under `next dev` (lab/w-app-design-6/serve.sh) on the
made-up bakery run folders (lab/w-app-visual-2/make-runs.sh),
development sign-in, captures by tools/capture.mjs --scroll-set --video
and tools/visual-probe.mjs, pictures by lab/w-app-design/shoot.mjs.

Spend: pictures USD ~0.11 (3 pictures, Nano Banana 3, tools/app-art.mjs
--ui: horizon, steps, lantern; the first try answered 402 until the owner
topped up, LEDGER 4oe). Judging USD 10.27 of 12 (home 390, 3 runs, seed
81, scroll set, live evidence; runs 5.11, 5.22, 5.22). One scroll-set run
set costs about USD 10, far above the USD 3 of earlier rounds (each side
is up to 12 pictures), so the cap left no second try and plan and
figures were NOT judged.

Judged: home 390 median 5.22 (was 5.78): FAIL. aesthetics 4.6 vs 8.75,
usability 6 vs 8.75, originality 5 vs 8; type 6, colour 6, layout 5,
imagery 4, clarity 5, phone 5, motion 2. Not an improvement: the judge
rates the new home lower than round 5 on the same references. File:
floor/home.json (runs in home.json.runs.json).

Found: the figures chart (recharts) never drew on the page as captured:
its container stayed 0 by 0, so the judge saw an empty box (the round 5
capture shows the same hole). Now plain SVG drawn on the server.
Fixed here: scripts/add-figures.ts (targets need a period key since the
period model), OrderViz (start date, not month), capture.mjs merge.
Pre-existing failures, same with my changes removed: arabic-records
(signup.checkout record) and visual-evidence "reads the file again".
