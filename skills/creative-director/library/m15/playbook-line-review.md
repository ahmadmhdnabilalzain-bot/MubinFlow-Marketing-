# Playbook: review a set of lines, brief to hand-in

Verified: 2026-12-14

## Trigger

A batch of bilingual lines (headlines, captions, a script) has arrived
from a writer, a creator or a model. The output is one note to the maker
with ranked changes, and the lines either passed or returned.

## Inputs

The lines, the brief, the proposition, the brand voice card, the
claims list the client has approved.

## Steps

1. Put the lines in `id | English | Arabic` form and the gate runs
   `scripts/copy-lines.mjs lines.txt`. Done when the report is
   saved.
2. Read each line cold, aloud, without the brief
   ([copy direction](copy-direction.md)). Done when each has a one-line
   "asks the reader to".
3. Check the proposition: one thing per line. Cut and swap passes next.
4. Mark each claim; compare with the approved claims list. Anything
   outside it is cut or sent to the account manager for evidence.
5. Read the Arabic as its own line, with the machine Arabic check, and
   label it as a machine read in the note.
6. Rank the changes; keep five. Write each as criterion, evidence,
   change, how I will check.
7. Write a keep-list: lines that pass and must not be touched.
8. Send; record the note in the review decision.

## Quality gate

- The script report is attached and every finding has an answer.
- Five notes or fewer, each with a check.
- A keep-list exists.
- Arabic reviewed as its own line, labelled a machine read.
- No claim stands without proof or a cut.
- No "make it punchier" note.

## Worked example (invented)

Bunna Roasters, Al Ain (invented). Six lines. The script gave
four findings: "best" and "أفضل" (a superlative with no proof), "the
options on the right" (a direction word that mirrors in Arabic), an
Arabic line at 0.40 of the English length with two "!" in the English,
and one Arabic slot still in English. Notes sent: cut the superlative or
supply the roast-date proof; replace "the options on the right" with
"choose your grind when you order"; rewrite the Arabic of line 5
as an original; supply the Arabic of line 6. Keep-list: lines 1 and 3.

## Choosing

- Full six-pass review: fits a campaign set; does not fit a single
  system message, where a cold read and a proof check are enough.
- Script then review: fits a batch; one hero line gets the full read
  only.
Why not the nearest alternative (4gx): giving the maker free notes
without the ranked list buries the one fault that matters.

## Traps and sources, read 14 Dec 2026

- Arabic lines are read against the layout requirements: right-aligned
  text, digit sets that differ by region [S13409].
- A model's read is not a native check: write "checked by automated
  readers".
- Review in the order of the critique method: idea, hierarchy, then the
  named defects.
- Return a line with the one change that fixes it; do not rewrite it.
- A line that passes in English and fails in Arabic is returned, not
  patched.
