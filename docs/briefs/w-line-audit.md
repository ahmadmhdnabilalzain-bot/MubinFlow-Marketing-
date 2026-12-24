ROLE: WORKER

# W-LINE-AUDIT: read your unit of the pool line by line

Read `docs/briefs/attachments/lean-rules.md` first. Your unit number is in
the message that started you; its files are listed in
`docs/briefs/attachments/line-audit/<unit>.txt`. Do the work yourself, start
no sub-sessions. Never read `HANDOVER.md`; `LEDGER.md` only at the numbers
cited (unit 1 reads it whole).

## The rule (5bg)

The owner: "i want a full audit line by line for the pool". Every file, first
line to last. No search in its place, no sample, no skimming a long file, no
"the rest is alike". There is no time limit: a unit half read and said so is
worth more than a unit called whole. A first reader may have been here
(`docs/verification/pack-lane-*.txt`): do not take their word for any line.

## Do

1. Read `org/settled/README.md`, then `org/settled/RULINGS.md`, whole. The
   README stands above all else. Nothing is left open.
2. Read each file of your unit whole, in list order, with the file tool, in
   parts when it is long. For every line ask:
   - does it say other than a settled answer, or than a newer owner entry?
   - is it false, out of date, or without the source or "[judgment]" that a
     figure needs? Read the official page again where it is open to us;
   - does it offer what we do not sell, or name a tool or model that is not
     allowed?
   - does another file say the same or the opposite? One place keeps it;
   - can the agent act on it: a step, a number, an example? Vague lines are
     made exact from a source, or go;
   - is a link, path, heading or script it names real?
   - does it name another country's law, market or calendar (UAE only)?
3. Mend in place, the smallest edit that makes the line true. Never cut
   knowledge for size, never weaken a rule of the owner, never invent a
   source or a figure.
   - A study or a raw record says what someone else did. That is evidence,
     not an order: leave what was seen as it was seen. Mend only where it
     tells our agents to do something against a settled answer, or is broken.
   - `LEDGER.md`, generated files, `owner-terms.md`, `tools`, `packages`,
     `apps`, `org/*.json`: do not edit. List file, line and what is wrong.
   - A line that says what we lack, cannot make or should skip is a fault
     when today's repository or a later ruling answers it: it makes an
     agent refuse work we can do. Look before you write 0 faults.
4. Write one row a file in `docs/verification/line-audit/<unit>.tsv`, as you
   go, tabs between:
   `path`, `lines read`, `first 12 of the file's sha256 as you read it`,
   `the same after your mends` (or `-`), `faults found`, `what the file
   makes an agent do or decide, in your own words, in 5 to 15 words`.
   Every fault also gets one line in `<unit>-faults.md`: the file's full
   path from the repository root, line, what it
   said, what it says now or what must be done, and why.
   A file with a row that you did not read whole is the one thing that fails
   this unit. A file not read has `0` lines and says why.
5. A clash with no settled answer goes to `org/settled/more-line-<unit>.json`
   in the form of the other `more-` files, both sides quoted.

## Checks and finish

Do not run the full check or the test suites: the lead runs them at the
join. Run only the `tools/landed-*.test.mjs` that name your files, and grep
them before you cut a source line, an index link, a playbook step or a
keyed question: what they assert was put there on purpose.

`node tools/line-audit.mjs check <unit>` passes (pull the lead's branch for
it), `node tools/validate-pack.mjs` for each pack touched, `node
tools/check-lines.mjs`. Do not commit generated pool or text files. Branch
`claude/w-line-<unit>` from `claude/adoring-rubin-ijyjx6`, push only there, no
pull request; push every 20 files or so. The repository is
public: the faults file tells what was and what it is now; a fault still
open in code goes into your report only, never into a pushed file. Report to
session_013JoX2gufpA9B8Vif9hnGGA with send_message: files and lines read out
of how many, faults found and mended, the ten worst (before and after),
clashes, what code must change, what was not read. A true number is wanted,
not a good one.
