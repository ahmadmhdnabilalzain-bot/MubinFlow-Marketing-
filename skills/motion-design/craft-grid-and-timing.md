# Grids and timing for moving graphics

Read when laying out a vertical reel or story: where the hook, the
product and the call to action go inside the safe zone, type sizes,
margins and spacing steps, the profile grid crop, Arabic right-to-left
layout, and when each element enters and how long it stays. It turns
the lines MG-G1 to MG-G5, MG-E1 to MG-E5 and MG-K3 in
[craft-lines.md](craft-lines.md) into frames and pixels for each
format. Safe zones per platform are in
[platform-specs](../platform-specs/SKILL.md); the 9:16 numbers below
are the ones the studio uses.

Verified: 2026-12-21 against the studio's canvas and safe zone.
Numbers marked [judgment] are starting points a frame check may move.

Fits: placing and timing type, a card, a figure or a mark on a frame.

Not for: the choice of curve (see
[easing-and-springs.md](easing-and-springs.md)) or title timing to
speech (video-editing `motion-and-titles.md`).

## The frame by format (1080 px wide unless noted)

- **Reel, story, short**: frame: 1080 x 1920; reading zone (px from edge): top
  269, bottom 672, sides 65; notes: the studio's zone.
- **Feed portrait**: frame: 1080 x 1350; reading zone (px from edge): 64 each
  side and top, 96 bottom [judgment]; notes: 4:5.
- **Feed square**: frame: 1080 x 1080; reading zone (px from edge): 64 on
  every side [judgment]; notes: 1:1.
- **Wide**: frame: 1920 x 1080; reading zone (px from edge): 96 sides, 54 top
  and bottom; notes: 5 per cent.

On 9:16 the zone is 950 wide and 979 tall (y 269 to 1248). Older notes
that set a 936 px text box sit inside it; the studio refuses text
outside the zone, so follow the studio. A piece that may show in a
profile grid also keeps its hook inside the centre square (y 420 to
1500), so the hook sits between y 420 and 1248.

## Three bands on a vertical frame

Split the zone into three bands and give each one job
([MG-G2](craft-lines.md)):

- **Upper band** (y 269 to 590): the hook or the figure. One idea.
- **Middle band** (y 590 to 930): the subject: product, face, mark,
  chart. Nothing else moves here while the hook is still.
- **Lower band** (y 930 to 1248): the action line, the lower third, or
  the price. Captions use the lower band, so a lower third and a
  caption never share a moment ([MG-T3](craft-lines.md)).

The picture behind them fills the whole frame, interface area
included ([vertical-composition.md](vertical-composition.md)); only
reading content obeys the zone.

## The step and the sizes

- Every margin, gap and offset is a multiple of 8 px; fine gaps 4 px
  ([MG-G4](craft-lines.md)). A card padded 24 px and 40 px reads as
  built; one padded 27 px and 33 px reads as nudged.
- Type sizes in a 1.5 ratio: hook 96, support 64, body or label 44, and
  legal or terms never under 44 on a 1080 wide frame. A long hook uses
  64 and the support drops to 44.
- Line height: Latin hook 1.1, support 1.25; Arabic needs 1.3 to 1.5 so
  marks above and below the line do not touch [judgment].
- Characters in a line: the box width divided by half the size. At 64
  px in 950 that is about 29; keep to 2 lines, so about 12 words.
- Arabic is set 1.17 times the Latin size beside it (the studio's
  font scale), and an Arabic and an English line in one card share a
  baseline only if they sit side by side; stacked, give each its own
  line height.

## One edge, two directions

All Latin blocks start on one left edge, all Arabic blocks on one
right edge ([MG-G3](craft-lines.md)). For a bilingual piece choose
the language of the audience first: its block is larger and earlier, the
other is smaller and 6 to 12 frames later. Numbers keep the digits of
the approved copy; do not convert between Western and Arabic-Indic
digits unless the copy does ([MG-D1](craft-lines.md)); `counter`
takes `digits`: western or eastern. Animations that
have a direction (a wipe, an underline, a lower third, a progress bar)
mirror for Arabic. An icon that shows time passing or a chart axis does
not mirror.

## Timing by format (30 fps) [judgment]

Frames at 30 fps: 1 s is 30, 2 s is 60, 3 s is 90.

- **6 s bumper (180)**: hook: 0 to 60; body: 60 to 120; close: 120 to 180;
  rule: one idea; mark held 30.
- **15 s ad (450)**: hook: 0 to 90; body: 90 to 360; close: 360 to 450;
  rule: end card at rest 24 frames in.
- **30 s reel (900)**: hook: 0 to 90; body: 90 to 780; close: 780 to 900;
  rule: a new beat every 3 to 5 s.
- **Story card (150)**: hook: 0 to 30; body: 30 to 120; close: 120 to 150;
  rule: each frame is a still.

- The hook is on screen and legible by frame 15 and has finished its
  move by frame 45; the first frame is already composed (`preroll`).
- A type moment: in 6 to 12 frames, hold for reading time, out 4 to 8
  frames. The out is shorter than the in ([MG-E2](craft-lines.md)).
- A new element every 3 to 5 s keeps a 30 s piece moving; a new element
  every second makes the piece read as noise.
- Stagger: 3 frames a step, 18 frames across the group at most
  ([MG-E5](craft-lines.md)). A list of four items takes 9 frames to
  start all four, and each then rests 24 frames or more.
- Hold the end card: logo hit plus 30 frames minimum, the card itself at
  least 2 s, and the action line's reading time plus 1 s if longer.

## Worked layouts

Layout only: words, picture and reason come from each job's own script.

**Clinic, 15 s advert, Arabic and English.** Upper band: the English hook
at 96 px, the Arabic line at 64 beside its 1.17 scale, 6 frames behind
it. Middle band: a still plate, locked-off. Lower band, frame 150 to
270: `lower-third` for the consultant, in 14 and out 10. Close: a 9-frame
dissolve to the end card, mark held 36 frames.

For: a new patient unsure who will see them; naming the doctor gets a booking.

**Real estate, 30 s reel.** Upper band: `counter` for "42 floors" on
frames 90 to 126, held until 210. Middle band: a plate of the tower at
blue hour with a slow `push`. Lower band: the price from the approved
copy, held still from frame 600, no animation beyond a 6 frame fade.

For: a buyer comparing towers; height and price put this one on the list.

**Café, 6 s bumper, loop.** The hook "Cardamom, slowly" in a line mask
reveal (12 frames) in the upper band; the steam plate loops under it.
The seam is checked, and the type is out of frame by 150 so the loop
restarts clean.

For: a passer-by who thinks coffee is all alike; cardamom makes them stop.

**Retail offer, story card.** `recipe-offer-badge` in the middle band,
held still; dates in 44 px in the lower band, held for their reading
time; no motion on the dates or the price.

For: a past buyer who is waiting; the end date brings them in this week.

## Checks

1. Every reading element's box is inside the zone for every frame, not
   only the last ([MG-G1](craft-lines.md)).
2. Margins and gaps divide by 4; sizes are on the 96, 64, 44 steps.
3. One start edge per language across the whole piece.
4. Each type moment has an in, a hold at least its reading time and an
   out; the hold is not shortened by the next element's entrance.
5. The first frame is composed; the last frame is a poster.
