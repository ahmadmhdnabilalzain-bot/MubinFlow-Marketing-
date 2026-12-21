ROLE: WORKER

# FIX-UI-BANS-ORDERS: 16 new design-rule breaches in website builds

Read `docs/briefs/attachments/lean-rules.md` first (token use).

## Goal

`node tools/ui-bans.mjs` (run by `npm run check`) reports 16 NEW
breaches, all in the website builds the agents made last night under
`lab/cap/web-orders/{fx,hero,ktx2,media,stage,ui}/order/`:
- `share-meta` (6 builds): no apple-touch-icon or og:image in
  index.html.
- `decorative-3d` (3 builds, 17 hits each in mf-runtime.js):
  CapsuleGeometry, DodecahedronGeometry, IcosahedronGeometry (4sz).
- `stock-photos` (fx): the unsplash.com host in mf-runtime.js (4sg).
- `svg-art` (media): a 480 px SVG poster (4sf).
- `mixed-greys` (stage): warm and cool greys on one canvas.
- `webgl-budget` (stage, ui): WebGL with no device pixel ratio cap
  of 2.
- `off-band-void` (ui): a dark void outside #070709-#0D0D11.

## What to do

For each breach, find the cause in the code that MADE the build: the
website maker, the runtime source in `packages/site-runtime`, or the
block library. Do not hand-edit the lab output. Fix the cause, then
rebuild the affected lab orders with their own live scripts so the
output comes from the fixed code.

- If the hit is in library code bundled into mf-runtime.js and no
  authored scene uses that geometry, report it as a probable false
  positive. Give the line, the module it came from and why. Do NOT
  change `tools/ui-bans.mjs` or any ban rule: the lead rules on
  false positives.
- `share-meta`: every built site must carry an og:image and an
  apple-touch-icon made from the client's own assets.
- `stock-photos`: no stock host may ship in a client runtime (4sg).
- `webgl-budget`: cap the device pixel ratio at 2 in the runtime
  source.

## Done when

`node tools/ui-bans.mjs` reports 0 new breaches, or only ones you
report as probable false positives with evidence. Tests for each
maker fix pass. The rebuilt orders are committed.

## Checks

- `node tools/ui-bans.mjs`
- the tests of every package you change
- `node tools/check-lines.mjs`

## Rules

Lines at most 80 characters. Never weaken a ban or a test. Workers
never call visuals good (4tr). No paid generation: rebuild from the
images already filed with each order.

## Branch and report

Branch `claude/fix-ui-bans-orders`, from `claude/magical-wright-yhgtbn`.
Push only there; open no pull request. Time limit 90 minutes. Report
to the lead with send_message: each breach, its cause, the fix or the
false-positive evidence, and the final ui-bans output.
