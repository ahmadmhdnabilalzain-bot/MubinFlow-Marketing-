ROLE: WORKER

# W-EXAM-LIFT: the review and judge open for pool exams only (4va)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal: the owner lifted the review hold (4ua) and the judging hold
(4oj, 4ok) for pool exam runs only (LEDGER 4va quotes it). Every other
review and judge stays held. Code it so it fails closed.

Now: `tools/lib/pool-exam-run.mjs` callSeat skips the review while
`judgingHeld()` (tools/lib/judging-hold.mjs); judgeAnswer calls
barJudge, which reaches assertJudgingOpen and throws. org/judging-hold
.json has `held: true`, `needs`, `allow` (per-order lifts).

Build:
- In org/judging-hold.json add a scoped lift:
  `"scopes": [{"scope": "pool-exam", "lifted_by": "owner",
  "date": "2026-12-20", "ledger": "4va"}]`.
- In judging-hold.mjs: `scopeOpen(scope, root)` is true only when a
  valid entry for that exact scope exists AND liftRecorded({liftedBy:
  entry.ledger}) is true (the LEDGER item quotes the owner). The scope
  of a run comes from code, not from a flag or env var a caller can
  set: export `withScope(scope, fn)` (AsyncLocalStorage) used only by
  tools/pool-exam.mjs; assertJudgingOpen also passes when the current
  scope is open. judgingHeld() itself is unchanged.
- pool-exam-run.mjs: run the review when judgingHeld() is false OR the
  pool-exam scope is open; same for the judge.
- Tests (node --test, a new tools/judging-scope.test.mjs plus cases in
  the existing judging-hold tests): the exam scope opens the exam
  review and judge; it opens nothing outside withScope; a scope entry
  without a quoting LEDGER item opens nothing; an unknown scope opens
  nothing; gen-loop review stays held (tools/lib/gen-loop-config.mjs
  reviewHeld untouched); a planted break (scope check removed) makes a
  test fail.
- Live proof (4kg): `node tools/pool-exam.mjs sit --service
  social-campaigns` (or the smallest service; read the tool's flags)
  for real, through the door: show review lines and judge verdicts
  present, the pool prefix hash shared by maker and reviewer, and the
  marks. File the output at docs/verification/w-exam-lift.txt.

Same knowledge (LEDGER 4vc, owner: "make sure the judge review is
having the same exact knowledge as the agent who is doing the design
and whoever is involved"): the maker, the Opus reviewer AND the judge
of a case carry the same service pool prefix. Today the exam marks
maker against reviewer by prefix hash; extend it to the judge
(tools/lib/bar-judge.mjs, which takes `service`): its door call must
file a usage line with the same pool prefix hash, and a case whose
judge hash differs or is missing gets 0 for the pool record mark. Add
a static test: every review and judge call site in tools/lib and
packages (gen-loop review, bar-judge, picture-fit, exam) passes the
job's service to the door, so production reviews share the maker's
pool too. Planted break: judge called with another service fails.

Out of scope: pool text, exam cases, any other hold. Files: the ones
named above plus their tests and the proof file.

Checks: node --test tools/judging*.test.mjs tools/pool-exam*.test.mjs;
node tools/check-lines.mjs. Not the whole npm run check.

Branch `claude/w-exam-lift`, based on `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 60 minutes. Report by
send_message to the lead: files, test outputs, exam marks per case.
