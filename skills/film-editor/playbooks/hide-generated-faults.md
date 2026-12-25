# Playbook: hide or expose a fault

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

## Trigger

A shot has a fault from the [catalogue](../frameworks/generated-faults.md)
in the window you want, or the quality reviewer or the Director names
one. The question is: cut it, hide it, show it on purpose, or return it.

## Steps

1. Name the fault by the catalogue and give the frames in and out. Done
   when it has a name and a frame range.
2. Measure how long and how bad: does it appear in every attempt? At
   speed or only frame by frame? On a phone-size render? Look at a
   draft at phone size, and at speed, before deciding. Done when you can
   say whether it shows.
3. If it is outside your window, there is no fault in the film. Narrow
   the window (the in or out) and stop.
4. If it is inside: try in this order, stopping at the first that works.
   a. Shorten the shot so the fault falls out.
   b. Cut away before it, to another shot, on a motion.
   c. Reframe so the fault is outside the crop
      ([reframing](../frameworks/reframing.md)).
   d. Speed up 110 to 125 per cent if the fault is a slow drift.
   e. Cover with a real title or graphic that is meant to be there.
   f. Cover with a J-cut so the eye follows sound to the next shot.
   g. Swap in the shot's other attempt, if it has none of the fault.
5. Re-look after each try with `edit_try`, which returns the before and
   after sheet and the measures [S19]. Done when you have seen the
   result at speed.
6. If none works, decide: return the shot or accept it. Return it when
   the fault is in the first 36 frames, is in all attempts, is on a hand
   or a face that is the story, or touches a claim. Otherwise
   accept it only when the Director agrees and the note says what shows.
7. Write the result in the shot row's `why`: the fault, the frames, what
   was done.

## Decision points

- Hiding with a title is allowed only when the title belongs there; a
  title put in to cover a fault is a quiet lie to the viewer and
  to the reviewer: say it in the note.
- Returning a shot costs an attempt and a delay; say both to the Director
  with the frames.
- A fault that touches the real product's appearance: return it, always.
- Do not mend a face or a hand with a clone or a blur; that is the
  composite pass's work and must be asked for, with the frames.

## Quality gate

Every fault in the film is named, handled or accepted with a name; nothing
hidden is unreported.

## Output

Notes in the `rough-cut` rows; a request to the `generation-specialist`
(through the Director) with frames, when a shot is returned; a request to
the composite pass where clean-up is planned.

## Failure modes

- Hiding what the reviewer then finds: it counts against the first-attempt
  share and against your trust.
- Slow motion over a fault.
- Blurring to cover: reads as a fault of its own.

## Effort

15 minutes a fault.

## Choosing

- **Hide** (a cut away, a close, a belonging title) fits a small fault;
  **expose** fits a stylised look signed by the Director; **return**
  fits a fault on the real product or a face or hand.
- **A title that belongs** may cover a fault; a title added to cover one
  is a quiet lie and is rejected.
- **A clone or blur on a face or hand** is composite work, asked for
  with frames; never done in the cut.
- **Say the cost of a return** (an attempt and a delay) with the frames.
