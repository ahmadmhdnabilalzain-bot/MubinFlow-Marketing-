# The final check

Read before any edit goes to sign-off. Output: a check report
(artifacts-sound-and-delivery.md). Every item is `pass`, `fail`,
`not checked: <missing input>` or `viewer-or-person`, with evidence.
An item with no input is never `pass`. Inputs 1 to 14 are in
[inputs.md](inputs.md). Done when no item is blank. Thresholds are
starting points [judgment] unless a source is cited.

## Order by cost

1. **Automated, from numbers** (cheapest, run first): 7, 9, 12, 11, 14,
   13, 10, 15, 16, 17, 18, 27, 28, 19 (string compare), 2, 3, 8, 24, 23,
   30, 31, 33.
2. **From sampled frames** (the agent looks at stills): 1, 4, 5, 6, 20,
   21, 25, 32.
3. **Needs the viewer or a person** (ears, moving picture,
   `viewer-or-person`): 29, the sync of 25, the final file in 24, and any
   such item above. Always a person (`person to confirm`): the Arabic
   lettering in 21, the sense of 22 and 26 (law, through the creative
   director), and a paid broadcast spot's final listen. After all items,
   the ten questions of the final review.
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
3. **Black or frozen frames**: runs of identical frames, or black, over
   2 frames inside the programme (planned end black excluded).
   Evidence: timecodes. [judgment]
4. **Pace**: no stretch with no change longer than the format allows
   (rhythm-by-format.md). Evidence: input 3 and 11 against the table.
5. **Continuity**: wardrobe, props, light, set across a scene (frames
   at joins). `viewer-or-person` where doubtful.
6. **Safe zones**: titles inside the destination's safe zone (platform-
   specs); broadcast graphics inside 5 per cent. [S7]
7. **Frame size and rate** match the delivery sheet (input 6).

## Sound

8. **Pops and clicks**: clicks (sample discontinuities, input 5) at or
   near edits; list positions. Fix with a 2 to 6 ms crossfade.
   [judgment]
9. **Clipping**: no run of 4 or more full-scale samples (input 5).
   [judgment]
10. **Sync**: input 9 within 1 frame of the project frame rate (40 ms
    at 25 fps, 42 ms at 24 fps); over that is a fail. [judgment] Lip
    sync by eye is `viewer-or-person`.
11. **Loudness**: measured on the exported file against the target
    (loudness-standards.md): integrated, true peak, and for adverts
    short-term maximum (input 4). Evidence: numbers and tool.
12. **Silence**: head under 0.4 s and tail under 1 s unless planned
    (input 5). [judgment]
13. **Speech over music**: the gap between voice and ducked music
    stems while speech is present, from input 12, at least 12 dB, or
    the 8 to 10 dB of a music-led advert recorded as such in the mix
    sheet (mixing-and-loudness.md). [judgment] Without input 12:
    `not checked`.
14. **Mono**: input 8 within 3 LU of stereo. [judgment] Without input
    8: `not checked`.

## Colour

15. **Shot match**: luma within 3 per cent, white balance within 150 K,
    saturation within 5 per cent between shots of one scene (input 7,
    colour-correction.md). [judgment] A visible jump when flipping two
    frames is `viewer-or-person`.
16. **Skin**: average hue within about 10 degrees of the skin line
    (input 7); no one grey or orange. [judgment]
17. **Tags** on the export match the sheet (input 6); BT.709 for SDR.
    [S20]
18. **Brand colours**: check the hex values on the title sheet and the
    grade notes, not in a compressed frame, where compression shifts
    values.

## Text and legal

19. **Typos**: every title and number compared as strings with the
    approved copy. Arabic rows proof-read by a person.
20. **Names and roles** match the client's list; holds meet the
    reading-time formula (rhythm-by-format.md).
21. **Direction**: Arabic rows `rtl` in the title sheet; the frames show
    the text present and where; whether the letters join and read
    correctly is `person to confirm` (a person always).
22. **Legal lines**: the lines the compliance pack requires are on
    screen for the time needed, and no claim exceeds the approved copy;
    a regulator's approval, where required, is on file.
23. **Consent and licence ids**: every identifiable person, location,
    music track, font and stock clip has an id on the delivery sheet.
24. **Flashing**: ITU guidance treats a sequence as harmful when over
    three flashes occur in any second and the flashing areas together
    cover over 25 per cent of the screen. [S17] Use input 13 (flashes
    per second and the share of frame that changes). Without input 13:
    `not checked`; sampled frames cannot count flashes. Confirm the
    finished file `viewer-or-person`.
25. **Captions** match the audio and sit inside safe zones
    (video-production captions.md); sync `viewer-or-person`.
26. **Disclosure**: AI-made or altered content is labelled as the
    platform and law require (video-production ai-video.md).

## Delivery

27. **File probe** matches the delivery sheet line by line.
28. **Name** follows the creative file pattern (media-management.md).
29. **Plays** on a phone, a laptop and a TV: `viewer-or-person`.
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
    23); small text in a frame is read by `viewer-or-person`. Evidence:
    frame ids and what is visible, with consent ids.
33. **The claims in words and on screen match the claims log of the
    copy.** Every claim in the transcript (input 1), the title sheet and
    the captions is compared as strings with the claims log (the
    copywriter's `copy-deliverable`); a claim not in the log fails.
    Evidence: the matched claim ids and any unmatched strings.

## The final review

The last step, after every item above has a result: ask the ten questions
of a human-style review. The agent does not say it watched or heard the
piece; each question rests on an input, the viewer's report (input 14),
or a person. Record the answer and its basis in the check report.
1. Would the intended viewer understand the message without the brief?
   Inputs 1 and 2 (the mute test in variants-and-sound-off.md) and the
   viewer's report; `viewer-or-person`.
2. Is there a compelling reason to keep watching? The hook line of the
   scoring sheet (inputs 1, 2, 3); `viewer-or-person`.
3. Does every shot earn its place? Input 3 against the roles in the
   selects log: every shot has a `use`; a shot with none is listed.
4. Does the content deliver what the opening promises? The opening
   words and frames (inputs 1, 2) against the later content; a person
   confirms the promise was kept.
5. Is the product or service represented honestly? Item 31, and item 33
   for the claims.
6. Does it feel like the intended brand? Grade notes, input 7 and the
   brand file; the feel is `viewer-or-person`.
7. Is any part awkward, generic, artificial, confusing or unnecessary?
   The viewer's report (input 14); `viewer-or-person`.
8. Would it still work on an ordinary mobile device? Items 7, 14 and 29,
   inputs 6 and 12; `viewer-or-person` for the phone itself.
9. Is the call to action obvious and achievable? Input 1 and the frames
   for its text, hold and place; that the link, offer or number works is
   checked by the account manager.
10. Would the company be comfortable having this publicly associated with
    its name? Held for a person: the creative director and the client's
    sign-off. This is the last question and no input answers it.
Any answer that is not a clear yes returns the cut with notes
(feedback-notes.md).

## Evidence rules

- Evidence is a timecode, a measured value, a frame id or a file name.
  "Looks fine" is not evidence.
- Count `not checked` items in the report summary; a report with none
  and none of inputs 8 to 14 is suspect.
- A fail states the fix and the owner (agent or person).
- Items that need ears or moving picture (`viewer-or-person`, defined in
  inputs.md) are
  confirmed by the viewer's report (input 14) when one is given and sure;
  cite its item, range and sureness; otherwise a person. Arabic
  lettering and the final listen before a paid broadcast delivery are
  always a person's (`person to confirm`).
- Where a measured input and the viewer disagree, the measurement wins
  and the disagreement is written in the check report.
- Guidance for marketers, not legal advice; confirm with the regulator
  or counsel before acting.

## Failure modes

- Checking the timeline, not the export.
- Passing loudness from a proxy or a preview render.
- An all-pass report: look for what it could not see.
- Fixing one defect and skipping the re-run.
