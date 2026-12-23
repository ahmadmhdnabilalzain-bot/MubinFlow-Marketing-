ROLE: WORKER

# W-MERGE-SOC: bring W-SOCPACK and W-BRIEFING into the integration line

## Goal and done when

Merge `origin/claude/w-socpack` (f58cff149), then
`origin/claude/w-briefing` (c5573d65e), into a branch made from the
lead's commit named in your prompt. Done when both are merged, every
conflict is resolved as below, generated files are rebuilt, and the
checks below pass.

## Decisions (do not reopen)

- `tools/lib/build-role.mjs` conflict: keep both sides' rules. W-CONTRA
  says two revision rounds (4qr) and no VAT field; W-SOCPACK says social
  is two services (4un: content creation and scheduling; paid ads
  management with comment and DM replies, 4uo), no AED 800 or 3,000
  prices, monthly billing paid in full in advance. Where both edit the
  same sentence, write one sentence that holds both.
- `skills/*/owner-terms.md`, `knowledge-index/*.json`,
  `docs/rules-register/files.json`, `org/knowledge-pool.json`: never
  hand-merge. Take either side, then regenerate with the repository's
  generators (`package.json` scripts: the `gen:` ones that build role
  files and knowledge indexes, `node tools/build-pool.mjs` run twice
  until `--check` says current, and the rules register builder).
- W-BRIEFING's own work is accepted as its branch has it.

## Checks

`node tools/build-pool.mjs --check`, `node tools/check-lines.mjs`, and
these tests: `node --test tools/socpack-4un.test.mjs
tools/contra-pool.test.mjs tools/knowledge-pool.test.mjs` plus every
`tools/*brief*.test.mjs` and `tools/*socpack*.test.mjs`, plus the
generators' own `--check` modes where they have one. The only allowed
failure is `tools/ledger-map.test.mjs` reporting "no record: 4up" or
"no record: 4uq" (another unit adds those).

## Rules you need

Copy and follow `docs/briefs/attachments/lean-rules.md`. Lines at most 80
characters. Public repository.

## Branch and report

Branch `claude/w-merge-soc`; push only there; no pull request. Time
limit 45 minutes. Report: commit id, each conflict and how it was
resolved, check results.
