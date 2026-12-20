ROLE: WORKER

# W-WIRE-ADS: the ads service, joined end to end for launch

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Read `docs/verification/w-launch-ads.txt` (the walk and its break
table) and `docs/verification/review-ads-wire.txt` first.

## Done when (each with a test that failed before the fix)

1. WLA-01: production ads have a real creative maker and preflight.
   `host-prod/src/ads-doors.ts` must never fall back to
   `standInCreatives` for a paid order; the maker writes creatives
   from the signed brief and the client's form through the existing
   model door (no Anthropic API key, no batch route: 4us), and the
   ranked preflight (`preflightMaker`, ads-preflight.ts) runs before
   the client sees the preview. A paid order with no maker answer is
   held with a named reason, never sent canned text.
2. WLA-02: export `preflightMaker` from worker-service `src/index.ts`.
3. WLA-03: register `adsListenJobs`, the commerce jobs and the crisis
   hold in `ADS_JOBS` (ads-jobs.ts) and the host runner, and send the
   client one plain figures message at 72 hours and then weekly (EN
   and AR, from org/client-arabic), from the stored daily spend.
4. WLA-04: the month report window is the plan's own start and days,
   not the order period.
5. WLA-05: a renewal carries the ads form forward, as content does.
6. WLA-06: checkout refuses an ads order whose form is not filled,
   with a client line that says what to fill.
7. WLA-07: a stranger's ad account is told to the client at the
   first refusal, not the third.
8. Meta destination: the ads form and contract collect the
   destination Meta needs for leads, sales and installs (pixel,
   instant form or app link), and `metaInputsOf` passes it; without
   it those goals are refused at the form, not held silently later.
9. The report-only items in review-ads-wire.txt: runReplies returns
   the platforms whose inbox failed; Zernio createProfile is called
   once a client and its id kept; recordAdsAct's queue is made safe
   for more than one process (a store-level compare-and-set or a
   unique act id, your call, with a test of two writers).
10. Live proof the same day: run the ads-launch and social-campaigns
    journeys and one full ads order through the order step with the
    recorded doors, and file the output in
    `docs/verification/w-wire-ads.txt`.
11. worker-service, host-prod, marketing, apps/web vitest and
    `pnpm -r typecheck` for touched packages pass, except a failure
    you show also fails on the base; `node tools/check-lines.mjs` ok.

Out of scope: `tests/ads-preflight.test.ts` and the typecheck items
FIX-GREEN owns; the logo files, packages/signup tiers and vitest
configs (FIX-LOGO-LAUNCH); LEDGER.md, HANDOVER.md, docs/briefs.
Contact nobody; no real ad account.

Branch `claude/w-wire-ads`; push there only; no pull request. Time
limit 120 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: each item with file:line and test names, counts, and
anything left open.
