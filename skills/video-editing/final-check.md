# The final check

Verified: 2026-12-14 (ITU BT.1702-3 text, EBU R 95 and the YouTube page

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

re-read: S17661, S17656, S17650)

Read before any edit goes to sign-off. Output: a check report
(artifacts-sound-and-delivery.md). Every item is `pass`, `fail`,
`not checked: <missing input>`, `viewer confirmed`, `held for machine
check`, `automated check` or `not applicable: <reason>` (inputs.md),
with evidence. An item is `not applicable` only when its reason
is stated and checked from an input (for example "no audio stream",
input 6 channel layout); an applicable item with no input is `not
checked`. See "Which items apply" below.
An item with no input is never `pass`. Inputs 1 to 14 are in
[inputs.md](inputs.md). Done when no item is blank. Thresholds are
starting points [judgment] unless a source is cited.

## Order by cost

1. **Automated, from numbers** (cheapest, run first): 7, 9, 12, 11, 14,
   13, 10, 15, 16, 17, 18, 27, 28, 19 (string compare), 2, 3, 8, 24, 23,
   30, 31, 33, 34.
2. **From code measures and the watching note** (no Claude agent reads
   frames of a video (4ox); only a cropped still of each on-screen
   Arabic caption): 1, 4, 5, 6, 20,
   21, 25, 32.
3. **Needs the viewer's report or a measured check** (ears, moving
   picture, `viewer-or-check`): 29, the sync of 25, the final file in
   24, and any such item above. The viewer is `viewer-frames`, a written
   watching note, never a person; no one is asked to
   watch or listen. Always `automated check` (OCR read-back
   and shaping by `arabic-check`, the three readers of `reader-panel`):
   the Arabic lettering in 21, the sense of 22 and 26 (law, through the creative
   director), and a paid broadcast spot's script read-back. After all items, the
   ten questions of the final review.
Fix in that order too: re-run the failed items after every fix, plus
every item the fix could touch.

## Review copy

Before sign-off, export a review copy with a timecode burned into the
picture, marked "review only, not for release", at low size. Everyone
cites a fix by that timecode. Delete it when the project closes; it is
never delivered.

## Picture and cut

1. **Jump cuts**: input 10 shows low difference between frames either
   side of a cut and input 1 shows the same speaker; the frames show
   under 15 per cent change in framing or angle. Allowed only where the
   format uses them on purpose. Evidence: timecodes. [judgment]
2. **Flash frames**: any shot under N frames (input 10, N 3 by default
   [judgment]). Evidence: the count and the timecodes.
3. **Black or frozen frames**: an undeclared run of identical frames, or
   black, over 2 frames inside the programme (planned end black excluded)
   fails. A hold that the edit list declares (the `hold` field in
   artifacts-picture.md) is allowed while no more than half a second of
   it (12 frames at 24 fps, scaled to the frame rate) is fully static,
   read as zero difference between consecutive frames (input 10); a
   declared hold needs ambient motion beyond that (slow continuous
   movement; the motion craft belongs to the
   [motion-design](../motion-design/SKILL.md) pack).
   Evidence: timecodes and the declared hold. [judgment]
4. **Pace**: no stretch with no change longer than the format allows
   (rhythm-by-format.md). Evidence: input 3 and 11 against the table.
5. **Continuity**: wardrobe, props, light, set across a scene (frames
   at joins). `viewer-or-check` where doubtful.
6. **Safe zones**: titles inside the destination's safe zone (platform-
   specs); broadcast graphics inside 5 per cent (action 3.5 per cent).
   [S7][S17656]
7. **Frame size and rate** match the delivery sheet (input 6).

## Sound

8. **Pops and clicks**: clicks (sample discontinuities, input 5) at or
   near edits; list positions. Fix with a 2 to 6 ms crossfade.
   [judgment] A discontinuity within a frame of an onset on the cue list is
   a designed onset, not a fault (music-led-and-synthesised-sound.md).
9. **Clipping**: no run of 4 or more full-scale samples (input 5).
   [judgment]
10. **Sync**: input 9 within 1 frame of the project frame rate (42 ms
    at 24 fps, 33 ms at 30 fps); over that is a fail. [judgment] Lip
    sync by eye is `viewer-or-check`.
11. **Loudness**: measured on the exported file against the target
    (loudness-standards.md): integrated, true peak, and for adverts
    short-term maximum (input 4). Evidence: numbers and tool.
12. **Silence**: head under 0.4 s and tail under 1 s unless planned
    (input 5). [judgment]
13. **Speech over music**: the gap between voice and ducked music
    stems while speech is present, from input 12, at least 12 dB,
    music-led adverts too (mixing-and-loudness.md). [judgment] Without
    input 12:
    `not checked`.
14. **Mono**: input 8, the dual-mono fold-down M = (L + R) / 2 on
    both channels, against the stereo mix of the same file: stereo
    minus mono at most 3 LU. A single-channel M reads 3 LU low and
    fails nothing. [judgment] Without input 8: `not checked`.

## Colour

15. **Shot match**: luma within 3 per cent, white balance within 150 K,
    saturation within 5 per cent between shots of one scene (input 7,
    colour-correction.md). [judgment] A visible jump when flipping two
    frames is `viewer-or-check`.
16. **Skin**: average hue within about 10 degrees of the skin line
    (input 7); no one grey or orange. [judgment]
17. **Tags** on the export match the sheet (input 6); BT.709 for SDR.
    [S20][S17650]
18. **Brand colours**: check the hex values on the title sheet and the
    grade notes, not in a compressed frame, where compression shifts
    values.

## Text and legal

19. **Typos**: every title and number compared as strings with the
    approved copy. Arabic rows are read back by OCR and by the reader
    panel (`automated check`).
20. **Names and roles** match the client's list; holds meet the
    reading-time formula (rhythm-by-format.md).
21. **Direction**: Arabic rows `rtl` in the title sheet; the frames show
    the text present and where; whether the letters join and read
    correctly is `automated check` (`arabic-check`, then `reader-panel`).
22. **Legal lines**: the lines the compliance pack requires are on
    screen for the time needed, and no claim exceeds the approved copy;
    a regulator's approval, where required, is on file.
23. **Consent and licence ids**: every identifiable person, location,
    music track and font has an id on the delivery sheet.
24. **Flashing**: ITU guidance treats a sequence as harmful when over
    three flashes occur in any second and the flashing areas together
    cover over 25 per cent of the screen (re-read in BT.1702-3, 11/2023:
    "more than three flashes within any one-second period", 25 per cent of
    the displayed area). [S17][S17661] Use input 13 (flashes
    per second and the share of frame that changes). Without input 13:
    `not checked`; sampled frames cannot count flashes. Confirm the
    finished file `viewer-or-check`.
25. **Captions** match the audio and sit inside safe zones
    (video-production captions.md); sync `viewer-or-check`.
26. **Disclosure**: AI-made or altered content is labelled as the
    platform and law require (video-production ai-video.md).

## Delivery

27. **File probe** matches the delivery sheet line by line.
28. **Name** follows the creative file pattern (media-management.md).
29. **Plays** on a phone, a laptop and a TV: `viewer-or-check`.
30. **Clean version** exported if the repurposing plan needs one.

## Release safeguards

31. **The product is shown as it is.** Colour: the product's sampled
    colour (input 7) against its reference (the brand's hex values or the
    reference frame) within 5 degrees of hue and 10 per cent saturation;
    features, interface labels and figures: the text on screen and in
    frames (inputs 2, 1) compared as strings with the product facts in
    the brief. Evidence: reference frame ids, the hue and saturation
    difference, the strings compared.
32. **Nothing private or confidential is on screen.** Frames of screens,
    documents, notices and faces (input 2) are listed with what each shows;
    each identifiable face has a consent id on the delivery sheet (item
    23); small text in a frame is read by `viewer-or-check`. Evidence:
    frame ids and what is visible, with consent ids.
33. **The claims in words and on screen match the claims log of the
    copy.** Every claim in the transcript (input 1), the title sheet and
    the captions is compared as strings with the claims log (the
    copywriter's `copy-deliverable`); a claim not in the log fails.
    Evidence: the matched claim ids and any unmatched strings.

34. **Element timing (mandatory).** The legal line, price, name and call
    to action each hold on screen for their full reading time, muted
    (rhythm-by-format.md). Evidence: the sum written element by element
    with in and out timecodes against the piece length, and the frame ids
    at each in and out. A missing title sheet timing: `not checked`.
    Never carried by voice alone. Read from the watching note at each in and
    out.

## Which items apply to which kind of piece

Decide the kind of piece from the brief and file data, write it at the top
of the check report, and set each item to `not applicable: <reason>` only
where the reason holds and an input shows it.
- **Filmed piece with speech**: every item applies.
- **Silent piece** (no voice and no recorded sound; input 6 shows no audio
  stream, or a silent track by design): items 8 to 14 are `not
  applicable: no audio stream`; item 10 sync is replaced by cue frames
  against the edit list (below); item 25 applies only if captions exist.
  If the piece has music or effects only, items 8, 9, 11 and 14 apply, 12
  applies to head and tail, and item 13 becomes the accent-to-bed gap
  (music-led-and-synthesised-sound.md).
- **Drawn or designed piece** (illustration, type, motion graphics, no
  camera): items 5 (wardrobe and set continuity), 15 (shot match) and 16
  (skin) are `not applicable: no camera footage` (or no people); item 1
  (jump cuts) is `not applicable: hard cuts by design`, replaced by cue
  frames. Item 3 follows the hold rule. Items 2, 4, 6, 7, 17 to 24 and 26
  to 34 apply. Replacements that mean something here:
  - **Palette values at a pixel**: sample the exported frame (input 7 or
    a pixel read on a lossless frame) at the listed positions and compare
    with the brand hex values; difference per channel within 3 codes on
    flat areas (item 18).
  - **Glyph and layout checks**: every text box inside its safe zone, no
    two boxes overlapping, no glyph clipped at a box edge, Arabic rows
    right-to-left, every string equal to the approved copy (items 6, 19,
    21).
  - **Cue frames against the edit list**: each cue timecode in the edit
    list (a title in, a hit, a hold start) shows the intended frame in the
    export: the frame at that timecode matches the master render's frame
    (difference score near zero, input 10) and carries the expected text
    or shape (input 2).
- **Generated piece** (AI-made footage, stills or voice): every filmed item
  applies, and these matter more: item 5 (the character, product and place
  stay the same across shots), 16 (skin), 31 (the product shown as it is: a
  generated product drifts), 23 (no real person's likeness or voice
  without written consent) and 26 (disclosure). Artefacts (hands, garbled
  text or logos, impossible objects) are `viewer-or-check`; generated text
  on screen is compared as strings (item 19).

## The final review

The last step, after every item above has a result: ask the ten questions
of a viewer-style review, read by `viewer-frames` (automated, never a
person). The agent does not say it watched or heard the
piece; each question rests on an input, the viewer's report (input 14),
or a measured check. Record the answer and its basis in the check report.
1. Would the intended viewer understand the message without the brief?
   Inputs 1 and 2 (the mute test and element timing in
   variants-and-sound-off.md), item 34 and the viewer's report;
   `viewer-or-check`.
2. Is there a compelling reason to keep watching? The hook line of the
   scoring sheet (inputs 1, 2, 3); `viewer-or-check`.
3. Does every shot earn its place? Input 3 against the roles in the
   selects log: every shot has a `use`; a shot with none is listed.
4. Does the content deliver what the opening promises? The opening
   words and frames (inputs 1, 2) against the later content; an automated
   check confirms the promise was kept.
5. Is the product or service represented honestly? Item 31, and item 33
   for the claims.
6. Does it feel like the intended brand? Grade notes, input 7 and the
   brand file; the feel is `viewer-or-check`.
7. Is any part awkward, generic, artificial, confusing or unnecessary?
   The viewer's report (input 14); `viewer-or-check`.
8. Would it still work on an ordinary mobile device? Items 7, 14 and 29,
   inputs 6 and 12; `viewer-or-check` for the phone itself.
9. Is the call to action obvious and achievable? Input 1 and the frames
   for its text, hold and place; that the link, offer or number works is
   checked by the link and number test in the delivery sheet.
10. Would the company be comfortable having this publicly associated with
    its name? Held for the creative director agent and the client's own
    sign-off. This is the last question and no input answers it.
Any answer that is not a clear yes returns the cut with notes
(feedback-notes.md).

## Evidence rules

- Evidence is a timecode, a measured value, a frame id or a file name.
  "Looks fine" is not evidence.
- Count `not checked` items in the report summary; a report with none
  and none of inputs 8 to 14 is suspect.
- A fail states the fix and the owner (an agent id).
- Items that need ears or moving picture (`viewer-or-check`, defined in
  inputs.md) are
  confirmed by the viewer's report (input 14) when one is given and sure;
  cite its item, range and sureness; otherwise a measured check. Arabic
  lettering and the script read-back before a paid broadcast delivery are
  machine checks (`automated check`).
- Where a measured input and the viewer disagree, the measurement wins
  and the disagreement is written in the check report.
- Guidance for marketers, not legal advice; check the primary source and note
  the date read before acting.

## Failure modes

- Checking the timeline, not the export.
- Passing loudness from a proxy or a preview render.
- An all-pass report: look for what it could not see.
- Fixing one defect and skipping the re-run.

## Choosing

Craft practice [judgment]; confirm against the brief.

- A social piece: the picture, sound and delivery items; broadcast items
  only where a spec asks.
- A paid spot: every item, including the evidence rules; no item skipped
  because it passed last time.
- A fix after a failed item: re-run the item and everything after it in
  the order by cost.
