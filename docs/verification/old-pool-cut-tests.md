# Old pool cut: the deleted tests

104 test files deleted against cd76a48a82. Each row: the files,
what they protected, why that was only the pool's, and the verdict:
"covered by" a living test in tools/, or "dead". Paths of the files:
packages/marketing/tests (floor-guide*, talk-share-d-words),
packages/runner/tests, packages/studio/tests, else tools/.

**floor-guide, floor-guide-ceiling, floor-guide-keep, floor-guide-pre,
floor-guide-question, floor-guide-shape**
- Protected: floor-guideline run: files read, seats, cost cap, rehearsal.
- Why: the step is removed; it read the study files.
- Verdict: dead.

**floor-guide-checker, floor-guide-limit, floor-guide-prune,
floor-guide-words, talk-share-d-words**
- Protected: writer, checker and ruler talk of that step.
- Why: same step removed.
- Verdict: dead.

**floor-guide-pages, floor-guide-read**
- Protected: guideline pages and study sections handed to a seat.
- Why: pages of the pool.
- Verdict: dead.

**floor-guide-use, council-floor-guidelines**
- Protected: judge marks each floor guideline.
- Why: no guideline is written any more.
- Verdict: dead.

**floor-guidelines, floor-mend, gen-loop-floor**
- Protected: filing, mending and record of the guideline set.
- Why: same step removed.
- Verdict: dead.

**floor-seats**
- Protected: floor step seat money cap and sector bar lines.
- Why: the seat of the removed step.
- Verdict: dead.

**knowledge, packs, pack-scope**
- Protected: runner preload and file reads inside packs.
- Why: no seat reads a pack.
- Verdict: covered by old-pool-cut (no tool or road opens the pool).

**review-retrieval, review-retrieval, search-strict**
- Protected: search over packs, service scope, reranker.
- Why: the search is removed.
- Verdict: dead.

**knowledge-search, retrieval, retrieval-dense, retrieval-floor,
retrieval-loop, retrieval-rerank, retrieval-meaning, retrieval-health**
- Protected: the pool search: index, ranking, model pins, host report.
- Why: the search is removed.
- Verdict: dead; image pins covered by old-pool-cut.

**audit-rerank, camera-craft-retrieval, craft-cgi-vfx-retrieval,
craft-retrieval, review-rerank**
- Protected: searches reach craft pages.
- Why: the search is removed.
- Verdict: dead.

**audit-pool-exam, pool-exam, pool-exam-fix, pool-exam-spend**
- Protected: the exam on the pool.
- Why: the pool exam is removed.
- Verdict: dead.

**audit-pool-ingest, pool-ingest, pool-ingest-changed, pool-ingest-generated,
review-pool-redacted**
- Protected: writing files into the pool.
- Why: nothing writes the pool.
- Verdict: dead.

**pool-ingest-ledger**
- Protected: ledger digest stale after a ledger change.
- Why: the pool half is gone.
- Verdict: covered by rules-in-force, -live; stale digest: guard-rails.

**knowledge-pool, pool-cache, pool-linked, pool-page, pool-report,
pool-retrieve, pool-raw-note, pool-wanted**
- Protected: map, copies, cache, pages and passages of the pool.
- Why: the pool is sent to nobody.
- Verdict: dead.

**pool-map-3, pool-map-3b, pool-rule-scope, pool-scope-u4**
- Protected: scoping of pool copies, owner items per service.
- Why: no copies; owner rules now come from the ledger.
- Verdict: covered by rule-reach (every seat keeps every id it held).

**pool-audit, pool-audit-door, pool-audit-full, pool-audit-rounds**
- Protected: conflicts and ceilings in pool text; rule in every door.
- Why: pool text only.
- Verdict: rules: covered by rule-reach; the rest dead.

**pool-audit-checks**
- Protected: no AED figure but the price file's (4vf, 5ca).
- Why: the pool half is gone.
- Verdict: covered by owner-terms-*; a role-file price: guard-rails.

**pool-proof, review-pool-proof, worked-from, loop-claim, social-receipt**
- Protected: which pool files and guides a run used.
- Why: nothing is carried to record.
- Verdict: dead.

**pool-reach**
- Protected: every agent reaches its second pack.
- Why: packs are closed.
- Verdict: dead.

**pool-reach-recipes**
- Protected: recipe pages match the merged code.
- Why: pages of the pool.
- Verdict: dead.

**pool-reach-segments**
- Protected: website blocks and their gate lines in the pool.
- Why: segments gone; gate lines are the living part.
- Verdict: gate lines: web-assemble-maker; rest of loss 1: the merger.

**door-ab, door-split, lean-door, door-ab-scope**
- Protected: the 4vh pool-door experiment and its hold.
- Why: experiment and its scope removed.
- Verdict: dead; rules whole in prefix: rule-reach.

**actions, maker-guidelines, opening-guides, social-seat-guides,
website-guide-roles, web-guide, review-video-sources, sector-bar-actions**
- Protected: which guide pages each step and seat open.
- Why: no guide is sent.
- Verdict: maker told what the judge judges: judge-maker-bans; rest dead.

**guide-audit-talk**
- Protected: audit verdicts on guides.
- Why: guides are not audited.
- Verdict: dead.

**rule-step-flows**
- Protected: maker and reviewers read one rule cut (4vc).
- Why: rule text is no longer cut by step.
- Verdict: covered by judge-maker-bans.

**pack-script-gates**
- Protected: every check script has one gate and runner.
- Why: scripts moved to tools/gates.
- Verdict: covered by script-gates.

**judge-standards, judge-standards-kinds, judge-standards-wording**
- Protected: standards generated from pool pages.
- Why: the generator and its pages are unread.
- Verdict: dead; papers a prompt names: prompt-papers.

**craft-lines**
- Protected: motion craft ids parsed from a pool page.
- Why: the page is not read.
- Verdict: dead.

**catalogue-lists, gen-studio**
- Protected: studio catalogue skill generated from components.
- Why: the catalogue skill is unread.
- Verdict: dead.

**sector-bar-scope, sector-bar-studies, studies-choice**
- Protected: sector guides and the 53 studies reaching seats.
- Why: no agent reads the study.
- Verdict: dead.

**review-bar-gaps**
- Protected: studies to every seat; order file; sign-off judged.
- Why: studies unread; the other two live.
- Verdict: order file: sector-bar-door; sign-off: make-host-judged.

**pool-fix-ar, pool-fix-cd, pool-fix-gen, pool-fix-logo, pool-fix-soc,
pool-fix-web**
- Protected: no stale phrase returns to the pack pages (they pass today).
- Why: they guard pages no agent reads.
- Verdict: dead; lenis in templates and starters: guard-rails.

## By case: subjects still in the tree

A case not listed here had its subject removed with the pool (the page,
index, search, preload, guide, receipt, playbook command or module it
read). pool-fix-* cases are dead (ruled).

| deleted case | subject | tested now |
| --- | --- | --- |
| maker-guidelines: long door text by file | claude-spawn | claude-spawn-args |
| maker-guidelines: never one argument | claude-spawn | claude-spawn-args |
| knowledge: keeps role, protocol, rules and bans | prompt.ts | system-prompt |
| knowledge: refuses an old agent file | prompt.ts | system-prompt |
| catalogue-lists: capped list refuses past limit | props.ts | list-limits |
| pool-audit-checks: scripted 3D kit, tests only | door-scan | audit-door-scan |
| pool-audit-checks: a price figure is a breach | price rule | guard-rails |
| review-video-sources: film guide 24 fps, titles | owner guide | makers-own |
| door-ab-scope: no scope, flag or entry opens | judging-hold | judging-scope |
| gen-loop-floor: final record, held, open talk | gen-loop | gen-loop |
| review-bar-gaps: a sign-off is judging | make-host | make-host-judged |
| pool-reach-segments: banned blocks, gate lines | web gate | seat-lines (*) |

(*) built by the joining branch, not this one.
