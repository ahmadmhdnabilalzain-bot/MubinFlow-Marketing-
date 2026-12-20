ROLE: WORKER

# FIX-LOGO-LAUNCH: the logo service's launch breaks, and slow journeys

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
The breaks come from the logo launch walk
(`docs/verification/w-launch-logo.txt`); read that file first.

## Done when (each with a test that failed before the fix)

1. Price: a logo order shows the logo price at every step. Today it
   shows the social tier's lines (AED 2,958.21) before the payment ask
   and one line of AED 1,500.00 at the ask. Find the cause in
   packages/signup (flow, tiers) and fix it there.
2. Regulated clients: the reminder never says silence approves.
   Add a second reminder line (EN and AR) in `org/client-arabic`
   en/ar.json beside logo msg.reminder and pick it in
   `logo-client.ts` when the client is regulated (default true).
3. The download reads a `logo-delivery` area for a logo order:
   `zipOf` in apps/web mine-thread.ts and the host-prod logo zip writer
   agree on the name; old `social-delivery` rows still read.
4. The signed intake's answers (name, sector, feelings, uses) reach
   the logo order's record, so the makers can read them.
5. Journeys under load: `tests/journeys/ads-launch.test.ts` and
   `social-campaigns.test.ts` time out at 5 s on a busy machine
   (they pass at 30 s). Give journey tests a 30 s timeout in the
   vitest config that runs them, and exclude `.claude/**` from every
   vitest config so agent worktrees are never collected.
6. The logo, logo-run, logo-launch, ads-launch and social-campaigns
   journeys pass, plus worker-service, host-prod and apps/web vitest
   and `pnpm -r typecheck` for the packages you touched;
   `node tools/check-lines.mjs` is ok.

Out of scope: Arabic gate records (W-ARABIC-CHECK owns them), the
makers themselves (pictures stay stand-ins, 4tr), LEDGER.md,
HANDOVER.md, docs/briefs. No sub-sessions; contact nobody.

Branch `claude/fix-logo-launch`; push there only; no pull request.
Time limit 60 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG
with send_message: each item, the file:line fixed, the test names and
the counts.
