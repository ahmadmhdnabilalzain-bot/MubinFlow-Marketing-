ROLE: WORKER

# FIX-MAP: each service carries what governs it, once

## Goal and done when

Audit checks 2, 6 and 7, and the map-side lines of check 3 (craft paths
and ledger rules), reach 0 on every service; check 8 (door size per
service) falls, and a blind A/B shows the output does not drop.
1. Social map wording (4un, 4uo): social-content holds content
   creation and scheduling; social-campaigns holds paid ads campaign
   management on every ad platform, including replies to comments and
   DMs. Fix `holds`, the service lists of sources, and the order-step
   routing in `org/knowledge-map.json`.
2. Craft scoping (4on, 4tw): a pack or folder goes to the services
   whose work it serves; common knowledge goes to every service that
   needs it (4tx). Today 937 of logo's 1,030 craft files are also in
   website. Decide per source folder (the audit's check 3 craft counts
   by folder are the list) and record each decision in the map.
3. Rules carried whole (check 2, check 7): one copy of the owner rules,
   not `LEDGER.md` and `rules-in-force.md` both. The digest
   (`rules-in-force.md`, built by `tools/build-pool.mjs`) must carry
   each rule's text, not the title only: for an entry with no "Rule:"
   clause, take the owner's ruling from its body (345 entries from 1b to
   4nq lack one). Each service carries whole only the rules that govern
   it (the map's service lists and `org/ledger-map/` say which); rules
   about the lead's own conduct, sessions or the repository are not
   carried to agents. Everything else stays reachable through the map
   and `pool.mjs read`.
4. Staleness (check 6): one `node tools/build-pool.mjs` run leaves the
   pool current (today it needs two).
5. A/B (4uq: no drop in output): 12 seat calls (4 each for website,
   logo-and-identity, social-content; real roles and real order text
   from `jobs/` or `lab/`), old pool against new, judged blind by
   `tools/lib/bar-judge.mjs`. Accept only if the new pool scores no
   lower on any call and no rule-bound fault appears. Keep the spend
   to about 30 calls. If it fails, report which rules were missed and
   carry them.

## Scope

In: `org/knowledge-map.json`, `tools/build-pool.mjs`,
`tools/lib/pool-map*.mjs`, `tools/lib/pool-seed.mjs`,
`tools/lib/pool-copies.mjs`, `tools/lib/pool-leftout.mjs`, their
tests, generated pool files. Out: packs and standards (other units),
`tools/lib/model-door.mjs` and `claude-ask.mjs` (W-CACHE),
`tools/lib/pool-audit-*.mjs` (read only), `LEDGER.md`.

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
