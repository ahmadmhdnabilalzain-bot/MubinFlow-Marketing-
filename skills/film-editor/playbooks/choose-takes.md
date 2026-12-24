# Playbook: choose takes

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

An asset has more than one attempt or more than one candidate shot
serves one beat. The general order of rules for takes is in the choosing
takes file of the [video-editing](../../video-editing/SKILL.md) pack;
generated footage changes the faults and the evidence.

## Inputs

The accepted asset and its other attempts (the reviewer kept both when
a second attempt was made); the assets' windows from
[take in the assets](take-in-the-assets.md); the suite's `takes` view.

## Steps

1. Put the takes side by side with `edit_try` op `takes`: the same
   frames of each, the same measures (sharpness, exposure, shake,
   loudness) in one row each [S19]. Done when you hold one sheet.
2. Rule 1, meaning: does the take show what the beat needs (the right
   product, the right gesture, no claim the plan does not make)? If
   not, reject it.
3. Rule 2, the product: is the product the real product? A generated
   shot whose product differs from the reference by shape, colour or
   label is rejected even if it is the best picture.
4. Rule 3, faults: list each take's faults by frame
   ([catalogue](../frameworks/generated-faults.md)). A fault in the window
   you will use counts; a fault outside it does not.
5. Rule 4, motion at the cut: the take whose motion begins by frame 6
   and ends clean before its drift is easier to join.
6. Rule 5, continuity with its neighbours: light direction, colour and
   the subject's look match the shots either side. A matched but weaker
   take beats a better take that fights its neighbours.
7. Choose. Record with `edit_try` op `choose`: which take, in and out,
   and the reason in one line. Done when every beat has one recorded
   choice and the others stay in the project.

## Decision points

- Two takes tie: take the one with the longer window.
- Take A is better but Take B matches the grade: choose B and say so; ask
  the `colourist` before spending an attempt.
- Neither holds: do not mix halves of the two within one shot; cut to
  another shot between, or return the shot.
- A take that is exceptional but not in the plan: raise it with the
  Director before using it; it may change the claim.

## Quality gate

One recorded choice per beat; reasons stated; rejected takes kept.

## Output

The `why` of each row of `shots` in the `rough-cut`, and the
`takes` record in the working timeline.

## Failure modes

- Choosing by prettiest still: a take is a movement; judge frames 6 to
  window end at speed.
- Throwing away rejects: a claim may change and a reject may be needed.
- Joining two attempts of one shot to fix a fault: the join shows.
- Using the attempt the reviewer refused without a note.

## Effort

10 minutes a beat with two takes.

## Choosing

- **The longer window** fits a tie between takes; **the better take**
  fits when its grade can be matched by the `colourist`.
- **Match the grade (take B)** fits a take that sits with its
  neighbours; **spend a new attempt** fits when neither take matches and
  the attempt budget has room.
- **Cut to another shot between** fits two halves that must not be mixed
  inside one shot; mixing halves is the rejected alternative: faces and
  light change at the seam.
- **An exceptional take that is not in the plan** goes to the Director
  first; it may change the claim.
- **Choose by faults first, taste second**: a clean middle beats a better
  look with a fault inside the window.
