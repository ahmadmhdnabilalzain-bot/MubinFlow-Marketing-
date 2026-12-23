ROLE: WORKER

# W-LAUNCH-SEO: walk one real seo-geo client end to end and
# fix every break on the path

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner launches every service except ugc-photo-video (LEDGER 4vi),
aiming at Wednesday 23 December 2026. This unit proves, through the
production door, that one seo-geo client goes from sign-up to the
end of the service with nothing broken, and fixes what breaks. Prices
are set by the owner at launch (4vi): use the test price the code has.

## Goal

Write tests/journeys/seo-launch.test.ts on the production door
(host-prod machines, the real store, signed Stripe event, the real
order watch and runOrderRules; tests/journeys/world.ts, social-wire.ts
and the existing seo journeys show how), walking one UAE client in
English and one in Arabic:
sign-up by email code -> choose SEO and GEO -> the search form (site address,
sector, areas in the UAE, goals) -> Stripe checkout and the signed paid event
-> the site audit read -> the plan with fixes and pages to write -> fixes
shown for approval -> one revision round -> approval -> the month report (rank
and AI-answer checks) -> renewal notice for month 2.

Makers and judges are stood in (recorded stand-ins); no paid call, no
real account, nothing published, nobody contacted. Assert at each step
what the client sees (page or mail, EN and AR) and what is stored.
Every break you find: fix it at its cause if the file is in scope,
else write it down for the lead with the file and line.

You may add an optional, back-compatible parameter to
tests/journeys/world.ts; nothing else in it changes.

## Done when

- The journey passes in both languages.
- Every package you changed: vitest and tsc --noEmit clean.
- docs/verification/w-launch-seo.txt: the walk's printed story (each
  step, what the client saw) and a table of breaks found, fixed or
  left for the lead.
- check-lines ok.

## Files

In scope: tests/journeys/seo-launch.test.ts (new), the proof file, and
fixes in packages/worker-service/src/search-*.ts and seo-*.ts, packages/host-
prod/src/search-*.ts, apps/web/src/app/start/seo/** (or the search start
pages), apps/web/src/app/client/** pages for search. Out of scope: every
ads-*.ts file;
packages/host-prod/src/index.ts, packages/worker-service/src/index.ts
(ask the lead for an export), social-*.ts (W-LAUNCH-SOCIAL),
tools/lib/model-door.mjs, LEDGER.md, HANDOVER.md, docs/briefs, prices.

## Branch and report

Branch `claude/w-launch-seo`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 90 minutes. Report: the break table, files
changed, test outputs.
