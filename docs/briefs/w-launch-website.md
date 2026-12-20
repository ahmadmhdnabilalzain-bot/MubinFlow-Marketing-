ROLE: WORKER

# W-LAUNCH-WEBSITE: walk one real website client end to end and
# fix every break on the path

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner launches every service except ugc-photo-video (LEDGER 4vi),
aiming at Wednesday 23 December 2026. This unit proves, through the
production door, that one website client goes from sign-up to the
end of the service with nothing broken, and fixes what breaks. Prices
are set by the owner at launch (4vi): use the test price the code has.

## Goal

Write tests/journeys/website-launch.test.ts on the production door
(host-prod machines, the real store, signed Stripe event, the real
order watch and runOrderRules; tests/journeys/world.ts, social-wire.ts
and the existing website journeys show how), walking one UAE client in
English and one in Arabic:
sign-up by email code -> choose website -> the website form (pages, sections,
goal, language) -> Stripe checkout and the signed paid event -> brief chat and
signed brief -> rivals study -> concepts (five) shown to the client -> the
client picks one -> pages built (makers stood in, 4sm) -> the preview link ->
one revision round -> approval -> hand-over (domain steps shown, nothing
published) -> the 30-day support window.

Makers and judges are stood in (recorded stand-ins); no paid call, no
real account, nothing published, nobody contacted. Assert at each step
what the client sees (page or mail, EN and AR) and what is stored.
Every break you find: fix it at its cause if the file is in scope,
else write it down for the lead with the file and line.

tests/journeys/website.test.ts (ar) "client-lines-in-arabic" (row WEB-
AR) fails on the base: fix it at its cause too.

You may add an optional, back-compatible parameter to
tests/journeys/world.ts; nothing else in it changes.

## Done when

- The journey passes in both languages.
- Every package you changed: vitest and tsc --noEmit clean.
- docs/verification/w-launch-website.txt: the walk's printed story (each
  step, what the client saw) and a table of breaks found, fixed or
  left for the lead.
- check-lines ok.

## Files

In scope: tests/journeys/website-launch.test.ts (new), the proof file, and
fixes in packages/worker-service/src/site-*.ts and website-*.ts,
packages/host-prod/src/site-*.ts and website-*.ts,
apps/web/src/app/start/website/**, apps/web/src/app/client/** pages for the
website, packages/site-*/** except tests owned elsewhere. Out of scope:
apps/web/src/app/client/finish/** (report only), the concept preview tile
route (FIX-PREVIEW-TILE owns it);
packages/host-prod/src/index.ts, packages/worker-service/src/index.ts
(ask the lead for an export), social-*.ts (W-LAUNCH-SOCIAL),
tools/lib/model-door.mjs, LEDGER.md, HANDOVER.md, docs/briefs, prices.

## Branch and report

Branch `claude/w-launch-website`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 90 minutes. Report: the break table, files
changed, test outputs.
