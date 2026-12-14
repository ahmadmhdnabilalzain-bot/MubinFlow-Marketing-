# Brief traceability: reviewing a plan or a piece against the brief

Read before you pass a production plan, a storyboard or a finished piece
on "it matches the brief". The check is a matrix: every line of the brief
goes to the place that answers it, and every place in the work goes back to
a line of the brief. Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule. Nothing here needed a run.

## What was read

- The ISTQB definition of a traceability matrix: a table correlating two
  entities (here, brief lines and the places that answer them), allowing
  tracing in both directions, so coverage and the impact of a change can
  be read from it [S7503]; re-read 2026-12-14, same definition [S21006].
- The pack's [plan review](../../checklists/plan-review.md) holds the plan
  rows; this file adds the method that checks them against the brief.

## 1. Break the brief into lines you can trace

Rule: no matrix from a brief that cannot be cut into testable lines.

1. Number every sentence of the signed brief that states an audience, a
   message, a deliverable, a number, a tone, a language, a deadline, a
   restriction or a budget. Each gets an id (B1, B2, ...).
2. Mark each line: must (the brief says must or a number), should, or
   context. A "must" has a test; context does not.
3. Write the test for each must in one line: "the price AED 58 appears on
   cards 1 to 12", "the line is in Gulf white dialect".
4. Mark vague lines ("premium feel", "modern") and ask the account
   manager for the concrete signal, or keep them as taste with a named
   judge ([the critique](../../frameworks/the-critique.md)).

Done when: every must has an id, a test and an owner.

Trap: reading the brief as the maker's summary of it. Use the signed
document and the client's own words.

## 2. The matrix, in both directions

Forward: for each brief id, the plan step or the shot, frame, page or
line that answers it. Backward: for each plan step or element, the brief id
it serves.

| Brief id | Test | Answered at | Result |
|---|---|---|---|
| B3 price AED 58 on every card | read all 12 | cards 1 to 12 | 6 fail |
| B7 Arabic in Gulf white dialect | rubric, 3 readers | all lines | pass |
| B9 no stock faces | look at faces | scenes 2, 5 | fail |
| (none) | | scene 4, a dancing lantern | no brief id |

Read the table two ways:
- A forward gap (a brief id with nothing answering it) is a missing
  deliverable. Tier by the must.
- A backward gap (an element with no brief id) is added work: cost it,
  and ask whether the client wanted it. It is a finding when it adds cost
  or risk (a new claim, a new face, a licensed song) and a note when it is
  craft (a transition).

Done when: every must has a result of pass, fail or held, and every
unmatched element has a note.

## 3. A plan before spend

For a plan the generation or production side wrote, add three columns:

- Cost: what it costs in AED or attempts to answer this id.
- Risk: which fault code can break it.
- Fall-back: what happens if it fails.
A must with no fall-back is the first hold. A line of the brief answered
only by the riskiest step of the plan is the second.

Starting point [judgment]: a plan covers 100 per cent of the musts or goes
back; it may leave a "should" unanswered if it says so.

## 4. Change and traceability

When the brief changes, the matrix finds what moves: mark the changed id,
read across to every place it touches and every check to rerun
([regression review](regression-review.md)). A change of the brief with no
matrix update is the usual source of a "we asked for that" dispute; the
matrix with dates is the record that settles it
([defect root cause](defect-root-cause.md)).

## 5. Choosing

- **A short brief, one asset (a single banner):** a five-line list in the
  review note; a matrix table is overhead.
- **A multi-asset or multi-language set, a campaign, a film:** the full
  matrix, both directions.
- **A plan before spend:** the matrix with cost, risk and fall-back.
- **A client's late changes:** keep the matrix versioned and dated.
- Rejected here: a score out of ten for "fit to brief". A score hides
  which must failed and cannot be traced to a fix.

Worked example (invented): Marwan Noor Optics, a spring campaign, a
15-second film, three stills and an Arabic and English landing hero. The
brief has 11 musts. The plan answers 9; B6 (opening hours in the film's
end card) and B10 (Arabic hero as a mirror, not a translation) have no
step. Result: hold; the plan returns with two added steps and one cost.
Scene 4's added lantern has no brief id: noted, costed at one extra
attempt, kept.
