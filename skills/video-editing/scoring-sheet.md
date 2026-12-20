# Scoring sheet for a finished cut

Read when a cut is ready for sign-off and the agent must say how good it
is. Output: eleven scores with evidence, a total, and a decision (go to
sign-off, or return with notes in the form of
[feedback-notes.md](feedback-notes.md)). The client releases (release level,
LEDGER 4a); the score is a review aid, not a certificate. Anchors and thresholds
are judgement
tied to this pack's other files. [judgment]

## Rules

1. Score each line from 1 to 10 using the anchors at 2, 5 and 8; scores
   between anchors are allowed.
2. Each line names the inputs that support it (the fourteen in
   inputs.md). A score cites the value it rests on.
3. A line is scored only when every input it lists is held; otherwise
   it is `not scored`. Never guess or carry a score from another line.
   A line takes the score of its weakest measured criterion. What the
   middle scores mean: 5 is a weak but passable line (the weakest
   criterion sits at the 5 anchor); 6 is the floor: every measured
   criterion at or above the 5 anchor and the line shippable with notes;
   7 is clearly competent: the weakest criterion between the 5 and 8
   anchors.
4. A line that needs ears or moving picture is `provisional`: score what
   the measured inputs support, write `viewer-or-check`, and the line
   stays provisional until confirmed under rule 7.
5. Total: the sum of the eleven lines, 110 at most.
6. Go to sign-off only when: the total is at least 99 of 110 (the 90 of 100
   pass mark, LEDGER 4uc); no line is
   below 6; no line is `not scored`; no line is still provisional.
   Otherwise return the cut with notes. [judgment] A Hook, Story or
   Clarity line below the floor is a structural return to the creative
   director, not a notes pass: the fix is a re-edit or a new script, not
   a list of trims.
7. Confirmation: a provisional line is confirmed by the viewer's report
   (input 14) when one is given and sure about it; cite it as evidence
   ("viewer report, item 7, 00:00:12:00 to 00:00:15:00, sure"); otherwise by a
   measured check, or it stays provisional. A line that needs Arabic lettering
   confirmed, and any paid broadcast delivery's script read-back, is
   machine-checked (`automated check`). Where a measured input and the viewer
   disagree,
   the measurement wins and the disagreement is written on the line.

## The lines

### 1. Hook
- Timing figures for a hook (when the first value and the first change
  must arrive) are homed in `structure.md` of video-production; read
  them there.
- 2: opens on a logo, greeting or title; the first value comes far later
  than the hook figures allow.
- 5: the subject is clear in time but nothing pulls on; the first change
  is later than the figures allow.
- 8: the most surprising or valuable frame first, a reason to continue
  stated or shown, first change inside the figures.
- Inputs: 1 (first words and times), 2 (frame at 0, 1, 2 s), 3 (first
  cut time). Whether it grabs is `viewer-or-check`.

### 2. Story
- 2: the piece cannot be summarised in one sentence; beats out of order.
- 5: summarisable; a beat is missing or two beats repeat.
- 8: the story sentence (structure.md) holds; every beat serves it; the
  change at the end is visible.
- Inputs: 1, 3, the paper edit.

### 3. Pacing
- 2: average shot length far outside the format, or stretches with no
  change over twice the format limit.
- 5: within the format's range but monotone (every shot within 10 per
  cent of the average).
- 8: variation of 30 per cent or more around the average, changes at
  the format's rate, pauses only where intended.
- Inputs: 3, 11 against rhythm-by-format.md; the feel is `viewer-or-check`.

### 4. Clarity of the one message
- 2: two or more messages; the claim is not stated.
- 5: one message, stated once, partly competing with other text.
- 8: one message, stated in words and shown in picture, one call to
  action.
- Inputs: 1, 2 (text on frames), the brief.

### 5. Picture
- 2: key subjects out of focus or cut off; heavy shake.
- 5: subjects sharp at key lines; some framing or exposure faults.
- 8: sharp, well exposed, framed for the destination's shape, no
  distractions.
- Inputs: 2 (focus, exposure, framing), 7; motion is `viewer-or-check`.

### 6. Colour
- 2: shots do not match (luma over 10 per cent, white balance over 400
  K); skin off the line by over 20 degrees.
- 5: matched within twice the tolerances; skin within 15 degrees.
- 8: within the tolerances (luma 3 per cent, white balance 150 K,
  saturation 5 per cent); skin within 10 degrees; look as in the notes.
- Inputs: 7, 2, grade notes.

### 7. Sound
- 2: speech hard to follow; loudness off target by over 6 LU; clipping.
- 5: speech clear; loudness within 2 LU of target; gap between voice and
  music under 12 dB in places.
- 8: loudness and peak on target; gap 12 dB or more; no clipping; mono
  within 3 LU.
- Inputs: 4, 5, 8, 12; sound quality by ear is `viewer-or-check`.

### 8. Titles and captions
- 2: typos, wrong names, text out of the safe zone, Arabic direction
  wrong.
- 5: correct text; holds shorter than reading time in places.
- 8: correct, held for reading time, inside safe zones, numbers and
  names checked against the approved copy, Arabic confirmed.
- Inputs: 1, 2, the title sheet; Arabic lettering is `automated
  check`.

### 9. Fit to the brand
- 2: look, tone or logo use contradicts the brand file.
- 5: consistent with the brand in colour or voice, not both.
- 8: colour, type, tone and logo follow the brand file exactly.
- Inputs: 2, 7, grade notes, brand file.

### 10. Fit to the platform and its viewer
- 2: wrong shape, titles in the interface area, length over the limit.
- 5: right shape and length; no sound-off design; some text in margins.
- 8: right shape, length and safe zones (platform-specs); works with
  sound off; paced for the viewer.
- Inputs: 6, 2, platform-specs.

### 11. Technical quality
- 2: wrong tags, mismatched frame rate, unexportable file.
- 5: correct container and codec; one tag or range doubt.
- 8: probe matches the delivery sheet line by line; no bit rate above
  the ceiling; no flash frames, black frames or clicks (input 5); sync
  within 1 frame.
- Inputs: 6, 9, 10, 13, 5.

## Recording

A score line reads: `line, score or not scored, inputs used, value,
viewer-or-check?`. Example: `Sound 7, inputs 4 5 8 12, -14.2 LUFS
-1.4 dBTP gap 13 dB mono -0.7 LU, viewer-or-check: voice on phone`.

## Failure modes

- A high total with one line far below the floor: one weak line is a
  return, not a rounding error.
- Scoring "Colour" from a compressed frame grab: use input 7.
- Scoring a line `not scored` and then signing off anyway.

## Choosing

Craft practice [judgment]; confirm against the brief.

- A hard gate fails: not accepted whatever the total.
- A total that hides one low line: the low line rules.
- A line without an input: "not scored", never a guess.
- Two cuts within a point: the one with the lower risk to the claim wins.
