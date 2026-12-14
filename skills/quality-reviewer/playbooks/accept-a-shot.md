# Playbook: accept or refuse a generated shot (film)

## Trigger
A request of kind `film-from-still` or `film-from-words` has
completed. A `film-from-still` is reviewed only after its still was
accepted (the `after` rule).

## Inputs
The asset's plan row, the clip, its technical data, sampled frames
(first, middle, last and each cut), difference scores at full frame
rate, shot boundaries, the viewer's report, the still it came from,
the continuity sheet and the references.

## Steps
1. **Check the file**: length, ratio, frame rate, resolution, audio
   track present or absent as planned. Done when each equals its
   `settings`.
2. **Read the measures before the frames.** Jumps in the difference
   scores, unasked cuts and unasked camera moves are marked with
   timecodes. Done when the list of timecodes to inspect exists.
3. **Run the critical list on sampled frames**: drawn words, anatomy,
   product against reference in first, middle and last samples, dress
   and setting, no refused element. Frames are sampled: say that a
   clean sample does not prove the frames between.
4. **Ask the viewer** for `motion`, `artefacts`, `product-true` and,
   for speech, `lips-and-sound`; for the first shot of a film also the
   three attention questions. A frames viewer cannot answer sound
   ([viewer](../frameworks/reading-the-viewer.md)). Done when each
   needed answer is cited or `held for machine check`.
5. **Find the usable range.** Mark where the clip is clean, from the
   timecodes of steps 2 to 4
   ([range rule](../frameworks/severity-and-the-budget.md)).
   Compare with the beat the shot serves in the `production-plan`:
   is the clean part long enough?
6. **Check the join**: the first and last frames against the shot
   before and after (light, background, position of the subject). A
   shot that does not join is refused for `BG-SHIFT` or accepted with
   a note for the film editor.
7. **Decide and write** with the
   [attempt template](../templates/review-attempt.md).
   A refusal names one change ([refusal](write-a-refusal.md)).

## Decision points
- **Hands in the product moment**: critical; no range saves it.
- **Fast action**: if a blur or smear shows in the difference scores
  and the viewer confirms, do not name a prompt change; the cause is
  the shot (`FAST-ACTION`). Take the fall-back.
- **Motion that is clean but weightless** is below the bar; refuse
  with the physics named (`MOT-WEIGHT`).
- **A good clip with a bad last second**: accept with the range; the
  next shot's `after` still needs this clip's last frame, so check it.
- **Attempt 2 of 2**: accept with a range if any clean range serves
  the beat; otherwise the fall-back or stop.

## Quality gate
[Attempt checklist](../checklists/attempt-acceptance.md); the film's
rows each answered; every held row named with what it waits for.

## Output
An attempt review with the clean range in seconds; the share record.

## Failure modes
- Trusting the first and last frames and missing the middle.
- Citing a clean viewer answer for a fault shorter than a second.
- Naming a range the film editor cannot use (shorter than the beat).

## Effort
Ten to twenty minutes a shot, mostly reading measures.

## Traps

- Sampling three frames of a ten-second clip: a fault under a second
  lies between them; read the difference scores first.
- Accepting a "clean range" shorter than the beat it serves.
- Treating a viewer's clean answer as proof for sound: a frames
  viewer cannot hear; `held for machine check`.
- Missing the join: a good clip whose last frame breaks the next
  shot's `after` rule.

## Choosing

- Hands in the product moment: refuse; no range saves it.
- Fast action with smear: take the fall-back; the cause is the shot,
  not the prompt.
- Clean middle, bad last second: accept with the range, and check the
  last frame against the next shot.
- Weightless but clean motion: refuse with the physics named; why:
  a clean fault-free clip can still sit below the bar.
- Speech shot: add the lips-and-sound row; a silent shot does not
  need it.
