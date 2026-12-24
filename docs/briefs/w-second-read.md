ROLE: WORKER

# W-SECOND-READ: check the pool against every settled answer

Read `docs/briefs/attachments/lean-rules.md` first. Your topics are in the
message that started you. Do the work yourself, start no sub-sessions.
Never read `HANDOVER.md`; `LEDGER.md` only at the numbers cited.

## Why

33 workers each read their own packs once and mended them (5az). One reading
is not proof: a rule can be right in one pack and old in the next. You read
across all packs, one question at a time. You mended none of these files, and
you do not take the first reader's word: their lists in `docs/verification/`
say what was read, not that it is right.

## Do

1. Read `org/settled/README.md` whole. Its rulings stand above everything.
   Then your topics in `org/settled/RULINGS.md`.
2. First check the answers themselves: does each line of your topics agree
   with the README and with the newest ledger entry it cites? A line that
   does not is mended in the topic's JSON file, not in RULINGS.md, which is
   generated: name the ones you mended.
3. For each question write down the ways an old or different answer would be
   worded (other numbers, units, names, and the plain statement of the
   opposite, not only the old phrase). Search `skills`, `evals`, `org`,
   `docs/standards` for all of them. Read every hit in its paragraph.
4. Mend each line that says other than the answer, smallest edit, with its
   condition. Never cut knowledge for size or weaken a rule of the owner.
   A generated file is not edited: name its source.
5. Exams the first readers only searched (marked "not whole" in
   `docs/verification/pack-lane-*.txt`): the lane `exams` reads them whole.
6. Draw 5 mended files per topic at random and read them whole, to see what
   a search cannot. If one holds a fault, read 10 more and say so.
7. Do not touch `tools`, `packages`, `apps` or `org/ledger*`: list what the
   code must change, with file and line.

Write `docs/verification/second-read-<lane>.txt`: each question, the words
searched, hits read, lines mended, files drawn and what they showed. A
question you did not reach is listed as not reached.

## Checks and finish

`node tools/validate-pack.mjs` for each pack touched, `node
tools/check-lines.mjs`. Do not commit generated pool or text files. Branch
`claude/w-second-<lane>` from `claude/adoring-rubin-ijyjx6`, push only there,
no pull request. Report to session_013JoX2gufpA9B8Vif9hnGGA with
send_message: questions checked out of how many, old lines still found (the
number, and the ten worst), faults in the drawn files, code to change, what
was not reached. A true number of misses is the result we want.
