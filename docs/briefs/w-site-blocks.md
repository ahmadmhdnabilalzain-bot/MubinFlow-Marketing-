ROLE: WORKER

# W-SITE-BLOCKS: forms, booking, blog and shop on a built site

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The packages site-forms, site-booking, site-blog and site-shop exist
and pass their own tests, but no website maker can place them: they
are not in the page-templates registry. Unit rv-site-wire
(docs/plan/rival-units.md, "rv-site-wire") is the plan; read it.
Also tests/journeys/front-walk-machines.test.ts fails on the base
("ads plan screen", near lines 110-121) because it expects screens
from before the ads wiring.

## Done when

1. packages/page-templates/src/registry.ts and blocks-mid.ts attach
   the four blocks; a maker picks form, booking, blog and shop by
   the brief's needs; none is offered as a ready-made site (4tj:
   every site is made for its client). New test
   packages/page-templates/tests/commerce-blocks.test.ts.
2. One site built through the page-templates render with all four
   blocks, EN and AR (right to left), checked by the site's own
   checks; output in docs/verification/w-site-blocks.txt (paths and
   check results, never a claim that it looks good: 4tr).
3. front-walk-machines.test.ts updated to the current ads screens
   (read apps/web/src/app/start/ads and the client ads pages), and
   it passes.
4. page-templates and site-* tests, tsc --noEmit for them,
   check-lines, `npm run arabic`: all pass.

Out of scope: packages/host-prod, packages/worker-service,
tools/visual-flow*.mjs, apps/web/src/app/client (W-WIRE-SITE);
org/client-arabic (W-ARABIC-GATE); LEDGER.md, HANDOVER.md,
docs/briefs. No sub-sessions; no live model spend; contact nobody.

Merge origin/claude/magical-wright-yhgtbn before you start and before
you push. Branch `claude/w-site-blocks`; push there only; no pull
request. Time limit 90 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: files, tests,
counts, anything left.
