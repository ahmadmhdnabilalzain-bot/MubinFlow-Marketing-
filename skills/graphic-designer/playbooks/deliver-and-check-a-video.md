# Playbook: deliver and check a video

Verified: 2026-12-06

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

## Trigger

A piece planned in a signed-off `production-plan` has been made and
exported, and is to go to review.

## Inputs

The signed-off `production-plan`; the exported files; the fourteen
inputs of the `video-editing` pack as far as they exist, the viewer's
report among them; the claims log of the `copy-deliverable`. Template:
`video-deliverable`.

## Steps

1. Probe each exported file and fill its row of the delivery sheet: the
   name by the creative file pattern, the placement, the right size by
   its pointer, and the measured resolution, length, frame rate,
   loudness and size. Done when every destination of the plan has a
   file or a stated reason.
2. Run the final check in the order of
   the final check (`video-editing` pack, `final-check.md`) and write one
   row per item with its input and its evidence. A result is only one
   of the closed list in
   inputs (`video-editing` pack, `inputs.md`); an item with no input is
   `not checked`, never `pass`. Done when no item is blank.
3. Fix what failed in the order of cost, and re-run the failed items
   and every item the fix touched.
4. Score the piece on the maker's sheet
   (the scoring sheet (`video-editing` pack, `scoring-sheet.md`)). Your
   score is the maker's, never the recorded one.
5. Build the manifest: one row for each licence, consent and release
   by id, the AI-use list with provider, model and step, and the
   disclosure each destination needs (the rules are in
   [licensing](../frameworks/licensing.md) and the compliance pack).
6. Point to the piece's record for the cost against the estimate. A
   cost past twice the estimate goes to the `creative-director` first,
   who takes it to the managing director.
7. List what still has to pass: Arabic lettering on screen (the attested-usage
   check) and a paid broadcast spot's script read-back always; the rest by the
   rule in the inputs file.
8. Send to the reviewers the catalogue names (`social-media-manager`,
   `arabic-editor`, `gulf-reader`, `quality-reviewer`), then to the
   `creative-director`, who signs, scores the piece and records it in
   a `review-decision`. After three returns the signer decides alone.

## Decision points

- A fail you cannot fix inside the plan: stop and tell the
  `creative-director`; do not add a paid step.
- The viewer's report is unsure of an item: re-run it with
  `packages/viewer-frames` and the reader panel; still unsure, hold it
  and tell the `creative-director`.
- A measurement and the viewer disagree: the measurement wins and the
  disagreement is written in the row.

## Quality gate

Every file is named by the pattern and probed; no item is blank; the
maker's total is the sum of its lines; everything held for machine check is
listed.

## Output

A `video-deliverable`, in review, then signed off.

## Failure modes

- A file named by hand: the pattern is checked by a script.
- A `pass` written for an item with no measured input.
- The review copy with its burned timecode delivered by mistake: it is
  never delivered.

## Effort

Two hours for one piece with three destinations.

## Choosing

- A short ad or cover video: check the first frame, the captions and
  the end card at phone size. Not only on a monitor.
- A video with claims: read the claims log against what is on screen
  and said.
- A video with Arabic captions: the Arabic gate (4me) and a player test.
- A late fix: re-export and recheck the whole file, not only the
  frame changed.
- Near alternative: a viewer-only report; it costs the checks that
  need the plan.

## Traps

- A caption burned in at a size that disappears on a phone.
- A file that passes in the editor and fails after platform
  re-encoding.
