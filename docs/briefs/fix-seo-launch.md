ROLE: WORKER

# FIX-SEO-LAUNCH: the SEO service's launch gaps

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Read `docs/verification/w-launch-seo.txt` (walk and breaks) first.

## Done when (each with a test that failed before the fix)

1. SEO-L2: the monthly plan has "pages to write" from the stored
   search form (sector, UAE areas, goals) as well as fixes, with new
   client lines in org/client-arabic group `search`, EN and AR.
2. SEO-L3: the month report reads clicks, impressions and average
   position from Google Search Console (packages/connect-google
   gsc-*) when the client has connected it, and says plainly when it
   is not connected (no made-up figures). The AI-answer check asks
   the model, through the existing door (no API key, 4us), the
   client's agreed questions and records whether the client is
   named; it is cheap and capped per month in the order's plan.
   No paid rank tool (that would spend the owner's money).
3. SEO-L4 and its kin: a renewal notice job for every monthly service
   (SEO, social, ads), generalising host-prod runner-renewal.ts from
   SOC-L5, once a period, 7 days before the end, to the owner named
   by the period's approval.
4. The `search` group passes `node tools/arabic-gate.mjs run
   client:search --job INT-seo-launch` (cap USD 5) and `npm run
   arabic` is 0; the start/seo words move into that group so the gate
   covers them (SEO-L5).
5. seo-launch, seo-geo, seo-report-revise journeys (30 s timeout),
   host-prod, worker-service, apps/web vitest for touched files,
   `pnpm -r typecheck` for touched packages, check-lines: all pass.
   Live proof: one SEO order through the order step, filed in
   `docs/verification/fix-seo-launch.txt`.

Out of scope: groups other than `search`; ads files (W-WIRE-ADS);
logo files; LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions;
contact nobody.

Branch `claude/fix-seo-launch`; push there only; no pull request.
Time limit 90 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG
with send_message: each item, file:line, tests, counts, spend.
