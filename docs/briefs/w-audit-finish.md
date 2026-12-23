ROLE: WORKER

# W-AUDIT-FINISH: read the last unread files, mend what is wrong

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your
unit is named in the message that started you. Do the work yourself,
start no sub-sessions, skip any plugin set-up prompt. Never read
`HANDOVER.md` or `LEDGER.md`.

The owner asked for the whole repository to be read line by line. The
files of your list are the last ones nobody has read whole; most are
tests. The audit is finished only when every list is at zero.

## Read, with a record

Repeat until nothing is left:

    node tools/audit-read.mjs next <unit> <a fresh scratch folder>
    (read the whole text it wrote, with the Read tool, to its end)
    node tools/audit-read.mjs done <unit>

Mark a batch only after you have read all of it. Never mark what you
skimmed or searched. `status <unit>` shows where you are. Read first,
note what is wrong, and mend in blocks: reading comes before mending,
and all of the list is read. Commit the record after every few batches.

## Look for, in a test

1. It would pass if the code were broken: no assertion, an assertion
   inside an `if` or a loop that never runs, an early return, a caught
   error, a stand-in that is tested in place of the code, a title that
   claims more than is checked.
2. It asserts what a rule in force forbids: a money stop, a limit on
   length or count with no real reason, another country's law or
   calendar, a price or our cost shown to a client, a client's piece
   approved by silence in a regulated trade.
3. It hangs or leaks: no time limit on a browser, a server left open,
   the wall clock, a date that will pass, a tracked file it rewrites.
4. It shows, by what it has to do, that the code itself is wrong: a
   lost write, a second payment or send, one client's data shown to
   another. Follow it into the code and mend the code.

In a source file: wrong logic, errors swallowed, races, a repeated paid
call, unsafe paths or HTML, a day counted in UTC in place of Dubai's,
right to left and Arabic faults, keyboard and reduced-motion faults.

## Mend

For a fault in code: a failing test first (`audit-finish-<area>`), then
the smallest fix at its cause. For a weak test: make it test its claim,
prove it by breaking the code once by hand, and put the code back. Fix
the cheap and the serious; what is large goes in the report with your
recommendation. Other workers edit source outside your list at the same
time: keep a source change small, and merge the base before you finish.

## Rules that hold

UAE only. No paid call, no deploy, no message to anyone real. Never
skip, loosen or delete a test to get green. Never delete a folder.
Lines at most 80 characters, British spelling, no claim of compliance.
The repository is public: no client name, address, phone number or
secret in a file, and no list of weaknesses in a pushed file, a commit
message or a test name. Weaknesses go in your last message only.

## Checks and end

The tests of every file you touched, `tsc --noEmit` in each package you
touched, `node tools/check-lines.mjs`. A timed-out test is run again
alone before it is called red.

Push to your branch, `claude/w-audit-finish-<unit>`, only, based on
`claude/dazzling-meitner-68qe52`; no pull request. Time limit 100
minutes. Your last message is the report, at most 60 lines:

- the `status` line of your unit;
- faults mended: severity, file:line, what went wrong and for whom;
- faults NOT mended: the same, with what you recommend and how long;
- upgrades worth making, by gain for the customer;
- checks run and their result.
