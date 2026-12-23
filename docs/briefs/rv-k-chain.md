ROLE: WORKER

# RV-K-CHAIN: the three knowledge units, one after the other

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Read docs/briefs/rv-unit.md for the lead's rulings for every unit,
with one change: pictures are no longer paused (LEDGER 4vi), but these
units make none. Then do these sections of docs/plan/rival-units.md in
order, each through `node tools/pool.mjs ingest` (dry run first), each
with `node tools/pool.mjs audit --full` and `ingest-check` showing no
new finding after, each committed on its own before the next starts
(one ingest lane): rv-k-site-commerce, rv-k-seo-fix, rv-k-roi.
rv-k-site-story (merged) shows the shape: docs/verification/
rv-k-site-story.txt.

UAE only, no client names or figures, no price, no compliance claim.
Proof per unit in docs/verification/<unit id>.txt.

Branch `claude/gu-rv-k-chain`, from `origin/claude/magical-wright-
yhgtbn`; push there only; no pull request. Time limit 4 hours. Report:
per unit the files, the audit and ingest-check output, rows closed.
