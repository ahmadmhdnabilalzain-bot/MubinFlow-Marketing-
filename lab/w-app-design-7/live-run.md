# Live run, 18 Dec 2026 (w-app-design-7)

Real tool: apps/web under `next dev` (lab/w-app-design-7/serve.sh) on the
made-up Kestrel Bakery run folders (lab/w-app-visual-2/make-runs.sh),
development sign-in; captures by tools/capture.mjs --scroll-set --video
and tools/visual-probe.mjs; shots by lab/w-app-design/shoot.mjs.

## Pictures (tools/app-art.mjs --home, cap USD 3)
Six pictures, USD 0.22 (0.0364 each), tagged Kestrel Bakery in tags.json:
shopfront, racks, boxes, bowls, parcel, counter. The made-for-it check
`tools/lib/picture-fit.mjs` does NOT exist on this branch or on main (it
is planned in org/ledger-debt.json under w-social-templates), so it was
not run. Each picture was looked at by eye against the copy beside it:
all show a bakery and what the band says (loaves for figures, three
sizes of box for the plan, six bowls for six steps, a tied parcel for
orders). Tests fail if a picture lacks its business tag.

## Judging (Claude Opus seat, 3 runs, home 390, scroll set, live evidence)
| Attempt | Seed | Runs | Median | Aesthetics | Usability | Originality | Cost |
|---|---|---|---|---|---|---|---|
| 1 six bands | 71 | 5.22, 5.56, 5.33 | 5.33 | 4.8 | 6 | 5 | USD 7.00 |
| 2 + card, path, index, counter | 72 | 5.78, 6, 5.89 | 5.89 | 5.4 | 6.5 | 5 | USD 7.64 |
Per aspect, attempt 2 ours: type 6, colour 6, layout 5, navigation 7,
imagery 6, motion 4, interaction 7, clarity 6, phone 6. Best reference
needs 8 to 9 on each. Files: floor/home-attempt1.json, floor/home.json.
Judging total USD 15.46 (usage in jobs/internal/INT-app-design-7).
Both FAIL (bar: at or above the references). Round 5 was 5.78.

Stopped: the lead put judging on hold (owner decision) after attempt 2.
No attempt 3 or 4, and plan 390 and figures 1440 not judged (home is
below 7.0 anyway).

Side-by-side sheet (ours beside Stripe, Mercury, Notion): private
references repo lab/w-app-design-7/side-by-side/home.jpg, hash in
side-by-side.sha256.

## Gaps (owner: skip judging, LEDGER 4om, 4oj)
Attempts 3 and 4, plan 390 and figures 1440: not judged (4oj). Picture
fit by tools/lib/picture-fit.mjs: not judged (4oj); looked at by eye.

## Final checks (merged keen-hawking, 18 Dec)
pnpm -r typecheck ok; check-lines ok; tools tests 2822 pass, 1 fail
(4ei, expected). apps/web vitest: 438 pass, 61 fail: the e2e files
(page.goto network errors, the test server is not reachable in this
container), arabic-records and visual-evidence (both failed the same
in round 6 before this change). tests/home-design.test.tsx 9 pass;
planted faults (same layout, same picture, wrong business tag, short
band, band order, no piece card, no path) each failed it, removed, pass.
