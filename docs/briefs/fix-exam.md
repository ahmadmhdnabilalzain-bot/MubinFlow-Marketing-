ROLE: WORKER

# FIX-EXAM: a pool exam is only passed on the same knowledge (4vc)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal. The owner: the reviewer and the judge must carry the exact same
knowledge as the maker, "otherwise it will be a review that is
irrelevant" (LEDGER 4vc). The exam lift (W-EXAM-LIFT, merged) scores a
missing or different judge prefix as 0 on the record mark only, so a
case can still pass at 90. Fix that and four related faults.

1. tools/lib/pool-exam-mark.mjs: a case whose review or judge call has
   no usage line, no pool record, another service or a different
   prefix hash from the maker's is `pass: false`, whatever its mark,
   with the reason named. Failing test first.
2. org/gen-loop.json `workServices` names services the pool map does
   not hold ("support", "logo", "social"); the door refuses them, so
   those seats only work when MF_USAGE_SERVICE is set. Map each to a
   real service in org/knowledge-map.json (support of a website order
   to "website"; logo to "logo-and-identity"; social to
   "social-content"). Add a test that every workServices value is a
   service in the map.
3. tools/floor-social.mjs, tools/floor-all.mjs, tools/effects-beat.mjs:
   every door call passes the job's service (floor-social calls
   withUsage with none). Extend the static test in
   tools/judging-service.test.mjs to cover them.
4. tools/pool-exam.test.mjs "six services ... every one sittable"
   fails: the web-02, web-03 and web-08 cases quote text ("pricing and
   payment are parked", "paid ads campaign management only") not in
   docs/ledger/rules-in-force.md. Read the rule the case means in
   LEDGER.md (4ro for prices, 4uo for the ads boundary) and the digest,
   and fix the case quote to the digest's wording. Do not edit the
   digest or LEDGER.md (generated or lead-owned).
5. The exam command needs workspace dependencies: make
   `node tools/pool-exam.mjs` refuse with a plain message ("run pnpm
   install, then node --import tsx tools/pool-exam.mjs ...") when the
   TypeScript loader is missing, instead of holding every judge.

Files: tools/lib/pool-exam*.mjs, tools/pool-exam*.mjs and tests,
tools/judging-service.test.mjs, org/gen-loop.json and the tool that
reads it (and its test), tools/floor-social.mjs, tools/floor-all.mjs,
tools/effects-beat.mjs, evals or case files of web-02, web-03, web-08.
Not: LEDGER.md, HANDOVER.md, docs/ledger/*, skills/, pool/.

Done when: each item has a failing-first test now passing;
`node --test tools/judging*.test.mjs tools/pool-exam*.test.mjs
tools/gen-loop*.test.mjs` all pass; check-lines ok. Live proof (4kg):
`pnpm install`, then `node --import tsx tools/pool-exam.mjs sit
website` for real, and one planted judge with another service shown
failing; outputs to docs/verification/fix-exam.txt. Commit the exam
folder it writes under lab/pool-exam/ and the spend lines.

Branch `claude/fix-exam`, from `claude/magical-wright-yhgtbn`; push
there only; no pull request. Time limit 75 minutes. Report by
send_message to the lead: per item, the test and fix; the website
sit's marks per case.
