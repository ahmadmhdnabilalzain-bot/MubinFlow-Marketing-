ROLE: WORKER

# W-LAUNCH-SOCIAL: walk one real social-content client end to end and
# fix every break on the path

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner plans to launch on Wednesday 23 December 2026. Social
content is the first service to sell (packages AED 5,000 and 8,000 a
month, 4vf). This unit proves, through the production door, that one
client can go from sign-up to the first month's report with nothing
broken, and fixes what breaks.

## Goal

Write tests/journeys/social-launch.test.ts on the production door
(host-prod machines, the real store, signed Stripe event, the real
order watch and runOrderRules; tests/journeys/world.ts and
social-wire.ts show how), walking one UAE client in English and one in
Arabic:
sign-up by email code -> choose social content, package 1 and 2 ->
the social form (platforms, goal, answers) -> Stripe checkout and the
signed paid event -> brief chat and signed brief -> first set made
(makers stood in, 4sm) -> preview to the client -> one revision round
-> approval -> scheduled posting through the Zernio door (recorded
stand-in, no real account, 4uo) -> 72-hour figures -> the month's
report -> renewal notice for month 2.

Assert at each step what the client sees (page or mail, EN and AR)
and what is stored. Every break you find: fix it at its cause if the
fix is in a file no other running unit owns (see Files), else write it
down for the lead with the file and line.

## Done when

- The journey passes, both languages, both packages.
- Every package you changed: vitest and tsc --noEmit clean.
- docs/verification/w-launch-social.txt: the walk's printed story
  (each step, what the client saw) and a table of breaks found,
  fixed or left for the lead.
- check-lines ok.

## Files

In scope: tests/journeys/social-launch.test.ts (new), and fixes in
packages/worker-service/src/social-*.ts, packages/host-prod/src/
social-*.ts, apps/web/src/app/start/social/**, apps/web/src/app/
client/** pages for social, org/social-client-lines.json. Out of
scope (other units own them now): packages/host-prod/src/index.ts,
host-prod ads-*.ts and search-*.ts, worker-service ads-*.ts and
search-*.ts, packages/worker-service/src/index.ts (ask the lead for
an export), tools/lib/model-door.mjs, tools/lib/pool-exam*,
LEDGER.md, HANDOVER.md, docs/briefs, prices (only the two social
packages carry one, 4vf).

## Branch and report

Branch `claude/w-launch-social`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 90 minutes. Report: the break table, files
changed, test outputs.
