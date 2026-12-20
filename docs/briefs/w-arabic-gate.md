ROLE: WORKER

# W-ARABIC-GATE: every Arabic client line passes the gate before launch

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

`org/client-arabic/gated.json` lists no group, so an Arabic client is
shown the English line wherever a group has no passing gate record
(4me). The owner's rule (4vi): there will never be an Arabic reviewer
or reader; the Arabic is proven by tools. `tools/arabic-check.mjs`
(spelling, punctuation, Gulf register) is now an automatic check;
`tools/arabic-gate.mjs` is the gate that records a group as passed.

## Done when

1. `node tools/arabic-gate.mjs run client:<group> --job
   INT-arabic-gate` has a passing record for every group in
   org/client-arabic except `search` and `logo` (FIX-SEO-LAUNCH and
   FIX-LOGO-LAUNCH change those groups now; leave them). Fix each
   finding in ar.json at its source, re-run until the group passes,
   and keep `npm run arabic` at 0 findings. Never weaken a checker,
   never add to the allow list a word that is not correct Arabic.
2. `gated.json` lists those groups, written by the gate, not by hand.
3. A test fails if an Arabic client line is shown in English for a
   gated group, and if a group is gated without a record.
4. apps/web words outside org/client-arabic that a client reads in
   Arabic (for example `apps/web/src/app/start/*/words.ts`): list
   them in `docs/verification/w-arabic-gate.txt` with a plan; gate
   those already under a group's sources, report the rest.
5. Spend cap USD 15 on INT-arabic-gate; report the spend from the
   spend log. No Anthropic API key or batch route (4us).
6. `node tools/check-lines.mjs`, `npm run arabic`, the arabic-gate
   tests and the apps/web tests that read ar.json pass.

Out of scope: the `search` and `logo` groups, LEDGER.md, HANDOVER.md,
docs/briefs. No sub-sessions; contact nobody.

Branch `claude/w-arabic-gate`; push there only; no pull request.
Time limit 75 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG
with send_message: groups gated, findings fixed per group, spend,
what is left.
