ROLE: WORKER

# FIX-SCOPE-TEXT: each passage serves the right service

## Goal and done when

Audit check 3's text items (about 160 files; the craft-path and ledger
lines are FIX-MAP's) reach 0 on every service, by judgement, not by
hiding them. For each item decide one of:
- (a) It teaches another service's work (4un: content creation and
  scheduling is one service; 4uo: paid ads management, with replies to
  comments and DMs, is the other; website-only build matter in logo):
  rewrite the passage to name the right service or move it to the
  pack of that service.
- (b) It only mentions the other service, correctly (a prohibition, a
  hand-off, a stop rule naming both): add it to a new allow-list
  `org/pool-scope-allow.json` (file, a quoted fragment of the line,
  service, reason), and make the scope check
  (`tools/lib/pool-audit-scope.mjs`) skip allow-listed items. The
  allow-list keys on text, not line numbers, so edits elsewhere do not
  break it; an entry whose text is gone fails the check.
- A test plants an allowed mention (passes) and a teaching passage in
  the wrong service (fails), and an allow-list entry with no matching
  text (fails).
Report the split: how many (a), how many (b), by folder.

## Scope

In: `docs/standards/*.md`, packs under `skills/` EXCEPT higgsfield,
media-generation, project-manager, motion-design, quality-reviewer,
film-producer, film-editor, operations-manager, graphic-designer,
taste (FIX-GEN-PRICE owns those); `org/pool-scope-allow.json`;
`tools/lib/pool-audit-scope.mjs` and its test. Out: the map,
`tools/build-pool.mjs`, the door, generated files.

## Common to every pool fix unit

- The measure is `node tools/pool.mjs audit --full` (W-PAUDIT, merged):
  run it first; item lists land in `lab/private/pool-audit/`
  (git-ignored; weakness lists never go into pushed files). Run
  `node tools/build-pool.mjs` twice before auditing.
- Owner rules (LEDGER 4ut): "every service is then in terms of the pool
  audited fully for no conflicts and in the best way possible"; every
  finding is fixed, not listed. 4tx: common knowledge is copied into
  every service that needs it. Order of authority:
  `docs/briefs/pool-fixes-rulings.md` R0 (the owner ledger wins).
- Never hand-edit generated files (`skills/*/owner-terms.md`,
  `knowledge-index/`, `org/knowledge-pool.json`, the rules register,
  `docs/ledger/rules-in-force.md`): regenerate them.
- Copy and follow `docs/briefs/attachments/lean-rules.md`. Lines at most 80
  characters, files under about 300 lines, functions under about 30,
  British spelling, public repository, UAE only (4fq), no compliance
  or certification claim.
- Done needs a live proof the same day (4kg): the audit run before and
  after, the count lines only, filed in `docs/verification/<unit>.txt`.
- Checks before push: `node tools/check-lines.mjs`; the pool, door,
  audit and ledger tests (`node --test tools/*pool*.test.mjs
  tools/*door*.test.mjs tools/ledger-*.test.mjs`) plus every test of a
  file you touched. Allowed failure only: `ledger-map` "no record" for
  4u* entries (another unit adds them).
- Branch `claude/<unit>` from the lead commit named in your prompt;
  push only there; no pull request. Report: commit id, before and
  after counts, what you changed and why, test totals.
