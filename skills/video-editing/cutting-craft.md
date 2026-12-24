# Cutting craft

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when choosing a cut, a dissolve, a J or L cut, or joining
interview answers. Inputs: shot boundaries, cut difference scores
(input 10), frames at each cut, transcript times. The agent decides and
writes the cut as numbers; how a cut feels is `viewer-or-check`.
Every number is a starting point. [judgment]

## Choose the cut

- **Cut on action**: cut during a movement, 2 to 4 frames after it
  starts, so the motion carries the eye across. Direction of movement
  is read from the frames either side of the cut; whether speed and
  rhythm match is `viewer-or-check`.
- **Match cut**: the next shot repeats a shape, a position or a motion
  from the last (the pour, then the cup at the same screen position).
  Place the shared element at the same coordinates in both frames
  (within 5 per cent of frame width); check with the frames.
- **Axis and eyelines**: keep the camera on one side of the line
  between two speakers, so each keeps the same screen side. Crossing
  needs a neutral shot between. A speaker looking left in one shot
  and right in the next, with no cut-away, reads as a mistake.
- **Same-size cuts**: two shots of one subject need a change of
  angle of at least 30 degrees or a size change of at least one step
  (wide, medium, close); smaller changes read as a jump cut.
- **Dissolve** (8 to 24 frames): for a passage of time or a change
  of mood, never inside a spoken exchange. **Dip to black or white**
  (12 to 24 frames out and in): a chapter or an ending. **Whip pan**
  (4 to 8 frames of blur): energetic social cuts when the camera
  really moves. A wipe or a spin ages quickly and is avoided.
- **Speed ramp**: ramp between 100 and 40 to 60 per cent over 6 to 12 frames
  around the key moment; keep a ramp on footage shot at 48 fps or more (file
  data, input 6); whether a ramp stutters is `viewer-or-check`. Never ramp
  speech.
- **Sound bridge**: carry the sound of the next scene under the end
  of this one for 6 to 24 frames, or hold the last sound over the new
  picture.

## J-cuts and L-cuts

- J-cut: the next shot's sound starts before its picture. L-cut: the
  last shot's sound continues over the next picture.
- Use them at every dialogue edit that changes shot: 6 to 12 frames
  (0.25 to 0.5 s) for conversation, 12 to 24 frames for a reflective
  line.
- Hide a trimmed word by L-cutting over a cut-away or a reaction;
  write the offset in the EDL (artifacts-picture.md).
- Do not carry the sound across a shot change when the new picture
  shows a different place and the sound still belongs to the old one.

## Interview joins

- Join two answers at a thought boundary. If a join must happen inside
  a thought, cover it with a cut-away or a punch-in: a 110 to 125 per
  cent scale on the second shot, with the crop recorded in pixels, so
  the face size changes enough to look intended.
- A punch-in must stay inside the source's pixels: crop width at least
  the delivery width, so it is not an upscale (conform-and-
  interchange.md).
- Ethics: never reorder words to change the meaning; never join answers
  to different questions into one; never remove a qualifier ("often",
  "in some cases") that makes a claim true. `viewer-or-check` any
  join of more than one answer for a regulated-sector client, and send
  the edited lines to the speaker or the client for approval.
- Keep the speaker's breath and pause pattern at the join: a gap
  under 0.1 s between the two answers in the transcript (input 11)
  is a splice risk; whether it sounds spliced is `viewer-or-check`.

## Detecting problems with the inputs

- Jump cut candidate: input 10 difference score low (the frames either
  side are alike) and the same speaker in both shots. List with
  timecodes; the decision to fix or keep is the editor's.
- Flash frame: a shot under N frames (input 10), N set per project
  (3 default). Evidence: the count and the timecodes.

## Failure modes

- Cutting to the music while the speech suffers: speech decides.
- A dissolve in the middle of a sentence.
- Match cuts that match in the transcript but not on screen: check
  frames.
- Overusing effects: more than one visible effect per 10 seconds in an
  advert reads as noise.
