ROLE: WORKER

# W-TIDY: three small reds on the integration branch

## Goal and done when

1. 4fq (UAE only: no other country's law, market or dialect in any
   pack): `skills/social-media-manager/playbooks/briefing-first-
   meeting.md:271` and `briefing-hard-cases.md:67` list Egyptian,
   Lebanese, Syrian, Jordanian, Saudi, Iraqi, Sudanese, Moroccan and
   Yemeni dialects for a voice. Replace with UAE-only choices: Emirati
   Arabic, Modern Standard Arabic, or English, a man's or a woman's
   voice. `tools/rules-u08.test.mjs` test "4fq: no pack or agent gains a
   mention of another country" passes. Keep the playbooks' other text.
2. `docs/briefs/lean-rules.md` and `docs/briefs/pool-plan.md` are not
   worker briefs, so `tools/rules-u01.test.mjs` "1a: every brief ..."
   fails on them. Move both to `docs/briefs/attachments/` (the test
   already treats that folder as not briefs) and update every reference
   to their old paths (`grep -rn "lean-rules.md\|pool-plan.md"`), the
   tests that read them included (`tools/rules-4up.test.mjs` checks that
   briefs mention `lean-rules.md`; keep that check working).
3. `packages/runner` tests `claude-uncapped.test.ts` and
   `council-seat-session.test.ts` time out (5 s) under load since
   `src/council-member.ts` imports `tools/lib/prompt-cache.mjs`: the
   first dynamic import takes about 3 s. Make the import cheap (find
   what is slow) or, if it cannot be, give those two tests a stated
   timeout with a comment saying why. Never skip a test.
Regenerate generated files the change touches (`npm run gen`, `node
tools/build-pool.mjs` until `--check` says current).

## Checks

`node tools/check-lines.mjs`; `npm run -s gen:check`; `node --test
tools/rules-u01.test.mjs tools/rules-u08.test.mjs tools/rules-4up.test.mjs
tools/ledger-map.test.mjs`; in `packages/runner`, `npx vitest run`.
Live proof (4kg): the two runner tests run in a loaded machine (run the
runner suite twice in parallel) and pass; file the output in
`docs/verification/w-tidy.txt`.

## Rules you need

Copy and follow `docs/briefs/lean-rules.md`. Lines at most 80
characters. Public repository. UAE only (4fq).

## Branch and report

Branch `claude/w-tidy` from the lead commit named in your prompt; push
only there; no pull request. Time limit 45 minutes. Report: commit id,
what changed, check results.
