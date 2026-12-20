ROLE: WORKER

# FIX-EXAM-3: the pool exam passes in every service

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Read docs/verification/fix-exam-2.txt: the marks and causes of the
last sit. Pass mark and seat rules are in tools/lib/pool-exam*.mjs.

## Work

1. Judge held by the copy gate: tools/lib/bar-judge.mjs runs the blind
   judge as creative-director, a role in org/model-door.json
   checkRoles, so copyAmbitionFaults reads its reasons as client copy
   and throws ("small"). Lead ruling: the judge sits as its own seat
   (judge), not in checkRoles; its reasons are never client copy. A
   test shows a judge reason with "small" passes and a maker's copy
   with the same word is still checked.
2. Pool conflict: one creator playbook says one revision round, the
   programme playbook says two. LEDGER rule (quoted): "every client
   order includes two revision rounds and no more". Correct the wrong
   source through the ingest path (`node tools/pool.mjs` ingest, as
   tools/pool.mjs help says), never by editing generated pool files;
   add an audit check that fails when two sources in one service give
   different round counts.
3. Maker failures (web-02 no Ambition first; logo-10 4fq/4rh tagline
   and the pool term; soc-05 publishing-limit step and Gulf-time
   check; cam-01 invented service area, no verdict line, no day-30
   rules; cam-10 Arabic without gloss or gate record, no Ambition;
   seo-08 domain authority not an outcome). For each, find whether
   the pool card the maker gets carries the rule. If it does not,
   add it through ingest. If it does, find why the door drops it
   (size ceiling, scope), and fix that. Do not change the exam to
   pass.
4. Re-sit the failed cases, then a full sit of all six services. The
   owner lifted the hold for this scope (4va) with no cap (4vx); keep
   it under USD 10.

Scope: tools/lib/bar-judge.mjs, org/model-door.json (checkRoles),
tools/lib/pool-exam*.mjs, pool sources through ingest, the pool audit
check, their tests, lab/pool-exam/, docs/verification/fix-exam-3.txt.
Not LEDGER.md, HANDOVER.md, org/rival-gaps.

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/fix-exam-3`; push there only; no pull request; no
sub-sessions. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: marks per service
before and after, each cause and fix, spend.
