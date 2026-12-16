ROLE: WORKER

# Brief: is every owner instruction in the code?

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: given in your start message, from `claude/keen-hawking-l3f8cw`.
Push there only; no pull request. Time limit: 2.5 hours. Read only;
change no behaviour.

## Why

The owner: "if such mistakes are happening then maybe you are not
fixing the code as per my instructions". Today, five landing concepts
came out without the business behind them. That happened because the
lead ran our own site through a hand-written brief that skipped the
coded flow, so rules the owner had already given were never applied.
The owner needs proof, decision by decision, of which instructions
the code enforces and which exist only as text.

## Your range

Your start message names a range of LEDGER.md entries (`### ` headings,
first and last ID). Audit every entry in that range and nothing else.

## Method, for each entry

1. Classify it:
   - **rule**: it changes how work is done, what the product does,
     or what is forbidden;
   - **fact**: a record, a spend approval for a finished item, or
     information only;
   - **superseded**: a later entry replaced it. Name the later entry
     and quote the line.
2. For every rule, find where the repo enforces it. Look for:
   - a test (`tools/*.test.mjs` or a package test) that fails when
     the rule is broken;
   - a contract check or lifecycle/org JSON that refuses the wrong
     thing;
   - a checker in `tools/`;
   - a pack line, with the eval that tests it.

   Grep for the entry's ID (for example `4kf`) and for its key words.
   Open the files you find; a mention alone is not enforcement.
3. Grade each rule:
   - **enforced**: a test or check fails when the rule is broken.
     Name the file and the test name. Break it in your head: would
     that test actually fail?
   - **partial**: it is enforced in one path, but another path
     (named) skips it. For example, client orders are checked but the
     agency's own work is not, or it holds in the tool but not in the
     app.
   - **text only**: it is written in a pack, playbook or doc, but
     nothing fails when it is broken.
   - **missing**: nowhere in the repo.
   - **conflict**: the repo contains something that contradicts it.
     Quote both sides.
4. For each partial, text-only, missing or conflict grade, write one
   line describing the smallest enforcement that would close it: the
   test, the check, or the file to change.

## Output

- `docs/audit/ledger-enforcement-<first>-<last>.md`: a table with one
  row per entry. Columns: ID, title in no more than 8 words, class,
  grade, evidence (file and test name), and the gap and fix.
  Summary counts go at the top.
- `org/ledger-map/<first>-<last>.json`: the same rows as data, as
  `{ id, class, grade, evidence: [paths], fix }`.
- Lines of 80 characters or fewer; split the table across files if
  you need to. Stay in British spelling. The repository is public,
  so name no client and copy no secret.

## Live check (4kg)

Pick the five rules you graded "enforced" that matter most. For each
one, show the test failing: temporarily break the code in your
working tree, run the test, record the failure output, then revert.
File the output in `docs/audit/proof-<first>-<last>.md`. Commit none
of the breaks.

## Checks

`node tools/check-lines.mjs`; `git status` clean apart from your
output files.

## Report

The counts by grade, and every conflict and missing rule in one line
each, with its ID.
