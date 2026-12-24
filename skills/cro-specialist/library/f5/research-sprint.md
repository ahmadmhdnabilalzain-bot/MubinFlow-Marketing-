# Research sprint: from questions to an evidence-backed backlog

Trigger: a CRO engagement starts, a quarterly reset, a menu rebuild, or "we
have ideas but no proof". Output goes to [hypotheses and
backlog](../../playbooks/hypotheses-and-backlog.md).

Map: steps from "Steps"; the gate from "Quality gate"; the hand-in from
"Hand-in".

## Inputs

Analytics and search log exports sent in the chat, the client's existing
call notes, chats and reviews from recent buyers (names removed), the
list of pages and menu labels, the business question in one line ("why
do paid visitors not book?"). Frameworks used: [research-led
model](research-led-model.md), [JTBD](jtbd-and-language-mining.md),
[site search](site-search-analysis.md), [segmentation](segmentation.md),
[card and tree tests](card-sorting-and-tree-tests.md), [first-click and
five-second](first-click-and-five-second.md).

## Steps

1. Write the question and the decision it feeds (what changes if the
   answer is X). Done when both fit in two lines.
2. Pull the quantitative base: funnel by device and source, 90-day
   search terms, top exit pages. Done when four segments are named
   before looking at results.
3. Collect the client's notes and chats; we contact no one. Done when
   each record has a date.
4. Code the forces from them; mine reviews and chats.
   Done when the force table has people counts.
5. If findability is in doubt, run a tree test on the current menu with
   8 to 10 tasks and 30 task-visitor runs; score with the script
   `scripts/score-tree-test.mjs`. Done when the failing tasks are named.
6. Run a five-second or first-click test on the first screen of the
   top landing page, with task-visitor runs. Done when recall and first-click
   rates
   are in the sheet.
7. Collate: one row per issue with evidence kinds (quantitative,
   observed, stated, expert) and a proposed test or fix.
8. Rank: two or more kinds first; one kind as "check".
9. Hand over the table and the force table, with the language bank.

## Decision points

- No buyer records: skip the force ranking and say so.
- Under 3,000 visits a month: skip tree test and maps; do steps 1
  to 4 and 6 with 5 task-visitor runs.
- Tree test mean success under 60 percent: the menu is the first
  fix; hold page tests until it is fixed.
- Results contradict the owner: show the quotes and the numbers; the
  owner decides, you record the decision.

## Quality gate

- Every issue row names at least one evidence source with a count.
- Every top force has three or more people behind it.
- Segments were written down before the data was read.
- Scores come from the script, and the file shows its output.
- No client or buyer name in any shared file; quotes stripped of
  identifiers.
- Arabic quotes sent to the Arabic reader before use in copy.

## Hand-in

A research table (issue, evidence kinds and counts, hypothesis, effort),
the force table, the phrase bank with counts, the tree-test and
first-click scores, and the three tests proposed first. Template: use
the [experiment plan](../../templates/experiment-plan.md) for each.

## Failure modes

Coding only the loudest customers; testing a menu with five people;
reading a map from 34 users; handing over a deck with no counts.
Effort: a few days; the compressed route is shorter [judgment].
Worked example: [Noor Dental](research-sprint-noor-dental.md).
