ROLE: WORKER

# FIX-SUITE-4: the whole suite green (continues FIX-SUITE-3)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

PR #66 (integration branch to main) merges only when the full suite
and the PR check pass (4bb, 4vx). FIX-SUITE-3 stopped when the old
account ran out, before its report. Its branch `claude/fix-suite-3`
holds five commits (web suite fixes, rival accounts group, tsc link).

## Where it stood (handover note, 16:35Z)

apps/web vitest had 16 fail / 1041 pass: bundle-imports x3,
client-numbers film-upload, e2e journeys, launch-walk social-content,
rtl sign-up x2, sign-orders x6, sign-brief-arabic, social-view. Also
tsc: import '@payroll/marketing-piece-make' in
packages/host-prod/src/vendor-gate.ts; and the contract test
marketing-floor-all "@zumadubai is in no group". Some of these the
branch's last commits address; measure, do not assume.

## Goal

1. Fetch `claude/fix-suite-3`, work on it. `pnpm install`.
2. Measure: `npm run check` (or its parts: tools tests, check-lines,
   gen checks, check-org, contract, engine and marketing vitest,
   apps/web vitest, `npm run typecheck`), output to files, summaries
   only. List every failure.
3. Fix each at its cause. Tests that read the live order
   (jobs/mubinflow-ae-site) move onto a frozen fixture copy, because
   that order changes while the site is made. No assertion is
   weakened, skipped or deleted to get green; a test whose claim is
   wrong under a newer owner rule follows the rule and names it.
4. Do not touch jobs/mubinflow-ae-site/** or tools/lib/make-concept*,
   concept-*, visual-flow*: another worker owns them. If a failure is
   there, report it.

## Checks

The full set above, all green, run once at the end before the push,
plus `node tools/check-lines.mjs`. Regenerate generated files after
merging the integration branch (HANDOVER "Branches" lists the
commands) rather than editing them.

## Branch and report

Branch `claude/fix-suite-3` (continue it). Push there only; no pull
request. Push at least every 30 minutes. Time limit 2 hours. Stop and
report when blocked.

Report: file `docs/verification/fix-suite-4.txt` (failures found,
cause and fix for each, counts before and after per suite, anything
left and why), then send_message it to the lead session
`session_01VEtrwk35GCShxK7z6Jiygu`.
