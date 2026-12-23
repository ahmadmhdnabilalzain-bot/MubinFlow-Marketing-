ROLE: WORKER

# W-HOME-TRUTH: every client screen says what is true and what to do next

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`. Code and data only: you change
no layout, colour or picture (our design seats are making the screens),
and you keep every component's props compatible.

## Mend, on every client screen that shows it

1. An order that waits for payment says so everywhere (home, orders, the
   job page, messages): one state, from one function in the server
   code, not "In progress" in one place and "Pay in full" in another.
2. What waits for the client is named: the payment, the approval, the
   question, with its own action. "Something waits for you" with "See
   what waits" is only for several things at once, and then it counts
   them. No line says work moves on once a thing is "looked at" when it
   moves on by paying or approving.
3. The step a client must take now carries its action wherever the step
   list is shown.
4. Figures show the value, the target and the period. Where there is no
   value yet the row says since when we measure, never "Ahead" alone.
5. The Arabic pages show no English line where an approved Arabic line
   exists; dates have Arabic month names and a range reads right to
   left; no separator is left alone at a line's start or end.
6. The plan, checkout, delivery, chat, account and sign-in screens are
   read the same way: list and mend each untrue, missing or
   contradicting state.

New client lines are held in English in `org/client-arabic/held.json`
and pinned in `held-list.json`; no Arabic in code files.

## Rules and checks

One test per point with a planted fault, walked through the states an
order can have (ordered, unpaid, paid, in progress, waiting for approval,
delivered, closed, refunded). Lines at most 80 characters, files about
300, functions about 30, British spelling, UAE only. The repository is
public: no client name, no list of weaknesses in a pushed file. Never
skip, loosen or delete a test; never delete a folder. Do not edit
`LEDGER.md`, `HANDOVER.md` or the ledger files in `org/`. Run the tests
and types of every package you touched, `npm run gen:check` and `node
tools/check-lines.mjs`; file a walk of the states in
`docs/verification/home-truth.txt`.

## Report

Branch `claude/w-home-truth`, based on `claude/dazzling-meitner-68qe52`:
push there only, no pull request, at least every 30 minutes. Do not stop
to ask: decide and say so. Your last message is the report.
