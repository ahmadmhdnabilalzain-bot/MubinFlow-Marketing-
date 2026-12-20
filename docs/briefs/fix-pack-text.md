ROLE: WORKER

# FIX-PACK-TEXT: the mixed lines in shared packs (audit check 3)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Goal

After FIX-MAP, audit check 3 (scoping) has about 112 findings left in
`node tools/pool.mjs audit --full` (item lists go to the git-ignored
`lab/private/pool-audit/`). They are lines inside shared packs that
mix several services' work, so no file-level cut can fix them: for
example costing-analyst and operations-manager mention "scheduled
posts", quality-reviewer sources and named moves, taste defaults.
Owner rulings on scope: 4un, 4uo (social is two services: content and
scheduling; paid ads management, which owns comment and DM replies).
Read those two LEDGER entries only.

## Done when

1. Every check 3 item is closed at its cause: the line is rewritten so
   it is true for every service that receives it, or it moves to a
   file the map seats only in its service (then the map says so).
   Never delete knowledge a service needs; when a line is right for
   one service only, move it, do not cut it.
2. `node tools/pool.mjs audit --full`: check 3 at 0; no other check
   rises.
3. Each changed pack still validates: `node tools/validate-pack.mjs
   skills/<pack-id>`.
4. `node tools/check-lines.mjs`, and the pool and pack tests you touch.
5. Live proof (4kg): one real seat call of one changed pack through
   the door, about 2 calls, line in `docs/verification/fix-pack-text.txt`.

## Scope

In: texts under `skills/` that check 3 lists, except
`skills/social-media-manager/playbooks/briefing-*.md` (FIX-4FQ owns
them) and `skills/seo-specialist/`, `skills/compositor/`,
`skills/film-editor/`, `skills/business-kit-designer/`,
`skills/arabic-editor/` (FIX-REACH may touch their map rows; edit
their texts only if check 3 lists them, and say so). Map rows for
moved lines. Out: door and retrieval code, `evals/`, `HANDOVER.md`,
`LEDGER.md`.

## Branch and report

Branch `claude/fix-pack-text` from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 75 minutes. Report: the
items by pack and what was done, the audit counts before and after.
