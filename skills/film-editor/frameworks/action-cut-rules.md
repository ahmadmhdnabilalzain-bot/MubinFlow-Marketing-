# Action cut rules: six decisions

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read to cut a fight, a crash, a chase or any sequence where something
big moves and the cut must carry it: a trailer's action stretch, a
hero film's one big scene. The steps are in
[cut an action sequence](../playbooks/cut-an-action-sequence.md). The
worked example, with every time, is
[the reference cut](../examples/reference-the-fall-cut.md), measured in
the reference-edit benchmark in `docs/benchmarks/` [S88]. Its
numbers are one film's, an idea of how good a cut can be, not a
standard (4gx). They fit a spectacle sequence close to it: action,
no dialogue, under a minute. A product launch, a brand story, a demo
or a testimonial usually wants other devices: choose by the brief
first ([one cut-point rule](cut-point-rule.md)) and write why each
device fits this film, or why none of these does.
The driver of the whole sequence is chosen first, by
[one cut-point rule](cut-point-rule.md); these rules are for an action
driver.

## 1. Cut on action

- Rule: cut inside a movement the next shot finishes, so the eye is
  carried and does not wait. The shot that starts the movement ends in
  its first third; the next shot has the same movement in the same part
  of the frame.
- In the reference: in the first third of the movement; put the impact sound in
  the new shot, 8 to 12 frames after the cut. In the reference the
  shield rises in the last frame of shot 4 and the first of shot 5
  (0:20.625); the ram is heard 10 frames later (0:21.05) [S88].
- Depart when the movement is the point: hold the closed fist on screen
  (shot 7, about 0:33.5) and cut during the swing that follows, not
  before it.
- Trap: the cut after the movement is done (the viewer waits); the cut
  on the impact itself (the impact is seen twice or not at all); a
  generated movement that is not finished inside its clean window, so
  the cut falls on a fault: check the window first.

## 2. Cut in an obscuring element

- Rule: when the outgoing shot ends with dust, smoke or spray over at
  least half the frame, cut there. The incoming shot starts with the
  same element at a similar density, and it clears over 6 to 12 frames.
- In the reference: use it for the two cuts where the scale or the light changes
  most. In the reference: 3 to 4 (aerial to street, 0:14.75) and 8 to 9
  (dust wall on a dark façade to a pale sky, 0:40.79) [S88]. Two of
  eight cuts.
- Depart when the element is thin haze: it reads as a dissolve. Use a
  hard cut on a hit instead.
- Trap: dust at every cut (it stops being a device); a cut in dust
  between two shots of different grade, which the dust hides in the
  reference but not in a film with two looks; dust that clears before
  the cut frame.

## 3. Carry a particle or debris across

- Rule: name one carried element for each cut between two shots of the
  same action: dust, paper, glass, powder, spray. It is in the last
  frames of the outgoing shot and in the first frames of the incoming
  one, going the same way.
- In the reference: one element for the whole sequence (dust), plus
  the debris of the last hit. Write it in the shot request and the
  next shot's brief as a line: "dust hangs at frame left".
- Depart when the next shot is a different place or time; then use a
  sound or a light change.
- Trap: the element changes between shots (dust, then smoke, then
  rain); a carry that the generated shot loses at its first frame, so
  check the first 12 frames of the next shot for it.

## 4. Alternate far and near to sell scale

- Rule: show the size of the giant by the jump from near to far and
  back, not by telling. Put the far shots early, to set the geography;
  once it is set, stay near; return to far once more for a consequence.
- In the reference: in nine shots, three far or wide in the first 45 per cent
  (the reference: shots 2, 3, 4, to 0:20.6); three near, closer each
  time (5, 6, 7); a far glimpse inside the hit shot (8, 0:38.8); a
  near and very low last shot (9) [S88].
- Depart when the film has one place and no geography to show: stay
  near and use a measure in frame (a row of windows, a man at the edge).
- Trap: all near, with no sense of size; all far, with no weight; the
  same size in two joined shots (a jump cut): each step changes the
  size by a grade or more and also the angle.

## 5. A hit that outruns the frame

- Rule: the camera is on the place the thing was; the thing leaves; the
  camera chases and catches it late. The viewer feels the speed because
  the frame is slower than the action.
- In the reference: after the hit, 6 to 10 frames of smear while the lens finds
  the body. In the reference the body leaves at about 0:38.4 and is
  caught, small and flying, at 0:38.8 [S88]. Give the shot the longest
  time after the hit, not before it: shot 8 is the shortest of the film
  (83 frames) and the hit is cut away inside the swing (0:37.333).
- Depart when the thing must stay readable (a product, a face): do not
  whip; cut to the result.
- Trap: a whip that finds the body at once; a smear longer than half a
  second (the viewer loses the subject); a hit with no sound before it.

## 6. The held empty frame at the end

- Rule: when the last character leaves, hold the frame for about a
  second. The empty frame is the button.
- In the reference: 0.9 to 1.0 s (22 to 24 frames) of empty sky and the last
  footfall under it. In the reference the shoulder clears at 0:43.75, the
  frame is empty by 0:44.2, the film ends at 0:45.04 with no fade [S88].
- Depart when a platform ends the film on a card: put the empty frame
  before the card, at least 12 frames.
- Trap: a cut away at the moment the figure leaves; a fade that softens
  the hold; a held frame with sound that stops dead (keep the room tone
  to the last frame).

## Methods from other rows that the reference lacks

From the already-measured sample rows in `docs/benchmarks/` (film
samples); none was re-run.

- Cutaway insert (OT01, 9 of 10): a one-second shot of a hand or a
  display between close-ups tells time or place. Use it when the
  sequence has no dust to carry the join; the trap is an insert that
  names nothing the story needs.
- Cut on named action, each with its time (OT03, 8.5 of 10): write the
  action that ends each shot into the plan, then cut on it.
- A fixed grid of cuts (OT06, OT07, OT10): a hard cut every 2 s; fits
  shots of one beat, fails on an action that needs 3 s.
- Cuts on a musical beat (VI11 to VI15): beat driver; use the
  [one cut-point rule](cut-point-rule.md), not this file.
- A cut between two grades shows (F04, 7 of 10, the one fault named:
  an exposure jump at 0:06): match light before cutting, or cut in an
  element (rule 2).
- One dip to black before an end card (CI15): the button when a card
  follows; the reference ends on an empty frame instead.

## The sound at each cut

Check against the measurement in the study. Six of eight cuts have a hit
within 0.25 s; the hit is on the cut frame or after it for five, and
before it for the cut during the swing. No part of the film is quieter
than -26 dB RMS. For tolerances on a beat-driven sequence see
[cut to voice and music](../playbooks/cut-to-voice-and-music.md).

## Traps across the six rules

- Using all six on a product film: the devices belong to spectacle.
- Measuring a cut in seconds when the sound is measured in frames.
- A carried element that is a different colour in two shots.
- Copying the reference's numbers: they are one film's, not a rule.

## Choosing

- **Cut on action** fits any movement the next shot finishes; **cut in
  an obscuring element** fits the two joins where light or scale change
  most; neither fits a join between two calm shots.
- **Carry a particle** fits a sequence with one place and one element;
  a sound or a light change fits a change of place.
- **Far and near** fits a film about size or threat; a film with one
  place and no geography stays near and puts a measure in frame.
- **A hit that outruns the frame** fits a fast, unreadable object; a
  product or a face must stay readable, so the cut goes to the result.
- **The held empty frame** fits a film that ends on the action; a film
  that ends on a card puts the empty frame (12 frames or more) before it.
- **A fixed 2 second grid** fits a calm montage; it fails on an action
  that needs 3 seconds, so cut on named actions instead.
