# Rough cut (`rough-cut`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-03-04
- Author: `film-editor`
- Status: in review
- Built from: `production-plan` v1 (signed off), `generation-plan` v1
  (signed off, assets accepted), `copy-deliverable` v1,
  `arabic-brand-sheet` v1
- Sign-off: Not known: `creative-director`, expected 2027-03-05

## Shots

- s01: asset rim_c0171_a01, in 14, out 59. Steam over the cup in window light,
  the hook and cover candidate. Attempt 1 chosen: attempt 2 drifts the cup
  handle at frame 70. Motion begins at source frame 14, so the head is trimmed
  to it.
- s02: asset rim_c0171_a02, in 10, out 70. A hand tears the drip bag. Out at
  70: fingers fuse from frame 71 in every attempt. Hard cut on the tear, action
  started 3 frames before.
- s03: asset rim_c0171_a03, in 10, out 118. The water spiral. 120 per cent so
  the water reads at the speed of a pour (at 100 it floats); out at 118, the
  wobble starts at 126.
- s04: asset rim_c0171_a04, in 18, out 63. Macro of drops falling into the cup.
  Match cut from s03: the stream's position is within 4 per cent of the frame
  width.
- s05: asset rim_c0171_a05, in 8, out 83. A hand lifts the cup, medium. Cut on
  the lift, 3 frames in.
- s08: asset rim_c0171_a08, in 8, out 83. The cup carried to the table,
  medium.
- s09: asset rim_c0171_a09, in 12, out 87. The first sip, mouth out of
  frame, the hand and the cup only.
- s10: asset rim_c0171_a10, in 10, out 85. The cup set down by the open
  drip bag and the box edge.
- s11: asset rim_c0171_a11, in 16, out 76. Steam again, the light now
  higher; it sets up the turn.
- s06: asset rim_c0171_a06, in 20, out 80. The turn: the kitchen window opens
  up wide behind the cup. The scale change from macro to wide is the reveal.
- s07: asset rim_c0171_a07, in 6, out 66. Real box on the counter, composited
  by the compositor from the product reference; the generated counter ends at
  frame 78 before the steam loops. Hold 48 frames at the end.

## Structure
- First two seconds: frames 0 to 48. Frame 0 is the steam over the
  cup; the first motion is at frame 3; the hook "صباحك يبدأ بكوب" ("your
  morning starts with a cup") is on screen from frame 12 to frame 45, 33
  frames, ending on the cut so no title crosses it. Hold needed
  ([reading time](../frameworks/reading-time.md)): 3 Arabic words, 0.3 +
  3 x 0.3 = 1.2 s = 28.8, so 29 frames; 15 characters (spaces included)
  at 14 a second = 1.07 s = 25.7, so 26; floor 20. The longest, 29,
  rules; 33 gives 4 spare.
  Cover candidate: frame 24 of s01, which is cleaner than frame 0.
- Beats:
  - Frames 0 to 105: hook and proposition, s01 and s02, voice phrase 1.
  - Frames 105 to 240: proof, s03 and s04, the pour and its sound.
  - Frames 240 to 315: s05, the cup lifted.
  - Frames 315 to 600: the morning, s08 to s11; the music drops at 594.
  - Frames 600 to 720: the turn at 600 (s06), then the end.
  The turn is the scale change from the macro of the drops to the wide
  kitchen, paying off the question the hook asks: what is the morning?
- End: frames 672 to 720 (2 s) hold the real box and the line "اطلبها اليوم"
  ("order it today"), one call to action.
- Against the leaders: the five leaders of the field open on a person
  or a logo; this film opens on the steam and the cup and keeps people
  out of frame until the hand.
- Sound off: muted, the film reads as "a drip bag, a pour, a good
  morning, order it"; the price is not spoken so no number is lost.

## Length
- Seconds: 30.0 (720 frames).
- Plan: 30.0 in the production plan; difference 0.

## Rhythm
- Shot lengths: average 65.5 frames, longest 90 (s03), shortest 45 (s01,
  s04).
- Changes: 4.7 per 10 seconds (10 cuts and 4 title changes in 30
  seconds); the longest stretch with no change is 90 frames, s03, which
  carries a speed of 120 per cent.
- Words: 22 spoken in 30 seconds (0.7 a second); 10 read, none under its
  hold.
- Grid: 96 beats a minute, a beat every 15 frames; all ten cuts (frames
  45, 105, 195, 240, 315, 390, 465, 540, 600, 660) are on the beat;
  the tear in s02 starts 3 frames before its cut, and the cut stays where
  the picture puts it.
- Sound places: a drop of 6 frames before frame 600; a hit on the
  tear at frame 50 of the film; room tone for 4 frames at each join under
  the voice.

## Timeline
- Reference: rim_c0171_timeline_v1.json (the suite's form), with
  rim_c0171_v1.otio and rim_c0171_v1.edl written from it.
- Lock list: rim_c0171_lock_v1.csv, 11 rows, in frames.
- Words on screen: rim_c0171_titles_v1.csv, 3 lines: the hook (frames 12
  to 45, hold 33 against a needed 29), the proof line
  "محمّصة قبل أيام، لا أشهر" ("roasted days ago,
  not months", frames 120 to 168, hold 48 against a needed 44: 5 words
  1.8 s = 43.2, so 44; 22 characters 1.57 s = 37.7, so 38) and the
  call to action (frames 672 to 720).

## Draft
- Reference: rim_c0171_review_v1.mp4 (burned timecode, never delivered);
  rim_c0171_draft_v1.mp4 from the draft engine, `draft: true`; stills at
  each join in rim_c0171_stills_v1/.

## Open issues
Not applicable: nothing is open that the cut cannot hold.

## Open items

| Item | Owner | Due |
|---|---|---|
| Read the three Arabic lines | `arabic-editor` | 2027-03-05 |
| Steam of s01 shimmers from 40 | `colourist` | 2027-03-08 |
| Voice phrase 2 late by 3 frames | `sound-designer` | 2027-03-08 |

## Hand-off

| To | What they do next | By |
|---|---|---|
| `colourist` | Grade per shot; match s03 to s04 | 2027-03-08 |
| `sound-designer` | Mix to the grid and places | 2027-03-08 |
| `compositor` | Real box in s07, frames 6 to 66 | 2027-03-08 |
| `quality-reviewer` | Look at the draft and fault notes | 2027-03-05 |
