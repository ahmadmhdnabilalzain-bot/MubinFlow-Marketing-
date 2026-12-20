ROLE: WORKER

# FIX-PATH: the last model call outside the door

## Goal and done when

Pool audit check 5 (`node tools/pool.mjs audit --full`) reports one
call path outside the usage gateway: `tools/social-study-read.mjs`
calls a fal or model host directly. The door is the only way to a
model (4tz): route that call through the gateway the other study
files use (`tools/lib/study-claude.mjs` and the usage gateway in
`tools/lib/usage*.mjs` and `tools/lib/model-door.mjs`; read how they
are called, do not edit model-door.mjs or claude-ask.mjs, another unit
owns them). The call carries its service (social-content) and writes a
pool record. Done when check 5 is PASS 0, the test "no file calls a fal
or model host outside the gateway" passes, `tools/social-study.test.mjs`
passes, and a live proof (one real study read through the gateway,
spend under USD 0.10) is filed in `docs/verification/fix-path.txt` with
its usage line.

## Scope

In: `tools/social-study-read.mjs`, `tools/social-study*.mjs` callers if
needed, their tests, `docs/verification/fix-path.txt`. Out: the door,
`claude-ask.mjs`, packs, the map.

## Rules you need

Copy and follow `docs/briefs/attachments/lean-rules.md`. Lines at most 80
characters; functions under about 30; public repository; no model call
outside the door.

## Branch and report

Branch `claude/fix-path` from the lead commit named in your prompt;
push only there; no pull request. Time limit 45 minutes. Report:
commit id, the change, check 5 before and after, test totals.
