# Each of the 23 knows its own trade duties

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 25 December 2026 (LEDGER 5du), sent a paper on the 23 positions
and left it to the lead to use what is useful. The lead's edited text is
`docs/briefs/attachments/role-duties.md`. Today an agent's instructions hold
its documents, permissions and rules, but not what good work of its trade is;
after the cut of the old pool (LEDGER 5dt) nothing else tells it.

## Goal

1. `org/role-duties.json`: one row for each of the 23 ids of `org/org.json`:
   `for`, `does`, `decides`, `not`. Text word for word from the attachment.
2. The builder of the agents' instructions puts it under "Your role" as
   "Your trade" in every agent file, and every other road that tells a seat
   who it is (the runner, the tools' seats, the talks) reads the same row
   through one door. No second copy of the text, no shortened form.
3. In a talk between two agents both sides and the ruling manager see the
   `decides` and `not` lines of both.
4. Tests, red first: 23 rows, no more and no fewer; a missing or unknown id
   fails; every road of point 2 hands over the whole row; no row names a
   thing outside the five services (use the word test of the five services).
5. A table in your report: each `does` line and the step of the code where
   that agent does it, or "no step". The lead uses it for the check that
   every task has an agent. Build no new step.

## Not in it

The owner's paper itself is internal: it is not in the repository and is not
asked for. No text of `skills/`. No change of who makes, reviews or signs.
A line that goes against a rule you know: stop, tell the lead.

## Work

Branch `claude/w-role-duties` from `claude/w-old-pool-cut` (its builder is
the new one); take its newer pushes as they come. If you may push only to an
older branch of yours, say so and use that. Own tests and typecheck, no wide
comparison, no model run. Push early. Report: hash, tests, the table.
