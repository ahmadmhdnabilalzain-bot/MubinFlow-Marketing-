ROLE: WORKER

# W-GATES-REACH: every pack check runs where the work is made

Read `docs/briefs/attachments/lean-rules.md` first. You reviewed the pack
gates, so you know the code. Do the work yourself, no sub-sessions.

The owner wants to be shown that agents "are having full access and
utilizing the pool perfectly", from records of real jobs. Your review found
checks that exist and never run. This unit closes them.

1. **"Not run" gates.** For each page, email, build, ads and order gate that
   can only answer "not run": wire it to the step that makes that work, with
   the data the step really has. Where no step makes that work (we send no
   campaign e-mail), take the gate off and say so in the pack line. When you
   finish, no gate may be able to say "not run" on a made piece; a test
   counts them.
2. **The period report.** `marketingPeriodReport` (packages/engine) has no
   caller in the product. Trace how a client's report is made today, from
   the trigger to the page the client opens. If it runs on other code, say
   which and move the good parts (comparison, moving dates) into that road,
   then delete the dead one with its export. If none runs, wire it: the
   monthly report of a social package. One road only.
3. **Guides that tell an agent to run a script.** An agent has no command
   line. About 170 guide lines still say "run `scripts/x.mjs`". List them
   (`git grep` over `skills/**/*.md`), and for each: the gate runs it
   ("the check runs on your text and its answer comes back with the piece"),
   or no gate does, then either add it to point 1 or say what the agent does
   by reading. A test fails on a new such line. The line audit reads these
   files at the same time: change single lines only, and refresh the row of
   a file that has one in `docs/verification/line-audit/`.
4. **Small.** An Arabic headline is reported as "English has N words". A link
   broken over two lines passes `tools/validate-pack.mjs` unseen. A film
   shorter than about 3.4 s can pass the seen check from the prompt's length
   alone: make it unknown, and unknown is refused.

Tests first, each seen failing. Live proof (4kg): one stored real order of
each service through its gates, the answers filed in
`docs/verification/gates-reach.txt`; no paid call.

Run only the tests that name your files, plus tsc in the packages you touch;
the lead runs the suites. Branch `claude/w-gates-reach` from
`claude/adoring-rubin-ijyjx6`, push only there, a push after each point; no
pull request. 90 minutes. Report to session_013JoX2gufpA9B8Vif9hnGGA: per
point what was, what is, the test.
