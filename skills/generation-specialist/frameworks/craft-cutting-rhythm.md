# Craft: cutting rhythm for generated shots

Verified: 2026-12-21

Read when a plan fixes how long each generated shot runs and where
the cuts fall. The pacing numbers by format are in
`../../video-editing/rhythm-by-format.md`; cut cues are in
[cut cues](cut-cues-and-carry-over.md); beats in
[sound beats and timing](sound-method-beats-and-timing.md). This file
joins them for the plan. Numbered lines: [index](
craft-camera-colour-index.md).

## The idea

The viewer feels time through cuts. A cut should come when the eye has
taken in the frame and a new thing is wanted [judgment]. Models make
clips with a minimum length and a drift risk, so the plan asks for the
shortest clip that carries one beat and trims it in the edit.

Rules of the lines (ids CAM-CR):

- CAM-CR-1. Plan the shot list as a rhythm table first: each shot, its
  size, its held seconds on screen, what changes. Then choose clip
  lengths to cover those seconds.
- CAM-CR-2. Make the clip longer than the shot by about 1 second so
  the editor can choose the in-point and out-point; trim the first
  and last half-second where models settle or drift [judgment].
- CAM-CR-3. A phone reel changes something every 2 to 3 seconds: a
  cut, a size change, a title. Do not hold a static frame past 4
  seconds without a reason (see the rhythm table).
- CAM-CR-4. Hook inside the first 2 seconds: the first frame is a
  face, a product or the key word, already a good thumbnail.
- CAM-CR-5. Cut on action or at the end of a move, never in the
  middle of a settling drift ([S40215]; the continuity lines).
- CAM-CR-6. Vary the length: a short shot (1 to 1.5 s) after a long
  one lands as a beat; a run of equal lengths feels mechanical.
- CAM-CR-7. Let the picture lead the sound at a cut, or the sound
  lead the picture: start the next line of voice or the next sound
  just before the picture cut (a J-cut) or let the old sound run a
  little under the new picture (an L-cut) [judgment]. It joins shots
  made apart.
- CAM-CR-8. Cut to the beat of the music bed: move each cut to the
  nearest beat within a small window; a cut on the bar for a change
  of idea, a cut on a beat for a change of size (the `beats` step of
  the studio does the moving).
- CAM-CR-9. Hold the end frame 1 to 1.5 seconds for the call to action
  to be read; ask the model for a half-second hold at the end of the
  last clip for that.
- CAM-CR-10. Words on screen stay long enough to read; shorten the
  line before shortening the hold (reading time in the rhythm table).

## How long each shot is on screen, and how much longer to make the clip

- Shot held 1.5 s: Muse Video 2.0 minimum is 4 s; ask for 4 s and
  keep the best 1.5 s [S31].
- Shot held 3 s: ask for 4 s, keep 3 s.
- A micro-scene of 2 connected beats: 8 s, then cut it at the action.
- A shot under 3 s is often skipped: make 4 s or more and cut it short
  [judgment]. Only Happy Wan takes a start frame [S31]; otherwise the
  model is chosen per shot from kept results (5av).
- One long take is not a plan: more than 8 s in one clip invites
  drift; use a chain with end states instead.

## A thirty-second reel: how long each shot runs (fictional client)

Rimal Roastery, 30 s, 9:16, one idea: the first cup of the day.

- 0 to 3 s: extreme close-up, beans pouring (hook, face of the
  product).
- 3 to 8 s: medium, the barista tamping (action cut on the press).
- 8 to 12 s: close-up, the pour starts (match on the stream).
- 12 to 18 s: wide of the roastery floor, a slow track (place).
- 18 to 25 s: medium close-up, the first sip, a smile.
- 25 to 30 s: hold on the cup with the end card; the logo arrives
  half a second before the end.
- Six shots, ASL 5 s, a size change every shot, three actions cut
  on movement; inside each long shot something changes every 2 to 3 s (a
  push-in, a title), so no frame sits still past 4 s. Clips made at 8 s
  each, trimmed in the edit.

## Cut to the beat, and where to hold the end frame

Cut to the beat of the music bed (CAM-CR-8): the `beats` step moves each
cut to the nearest beat of the bed within a small window.

## Where to hold the end frame so the call to action can be read

Hold the end frame on the last shot of the reel: the final 1 to 1.5
seconds are a still, composed end frame, held, with the call to action
on screen and readable, and nothing moving under it. Ask the last clip
for a half-second hold, then extend the hold in the edit. The logo may
arrive half a second before the end of the reel.

## Prompt patterns per model

Muse Video 2.0: ask for the shortest length allowed and write the
action to finish before the end, then trim: "...she lifts the cup;
the action completes; hold still for half a second."

Happy Wan: write the cut cue at the end of each shot ("Cut on the
lift", "Cut before contact"), and in the plan state which seconds
are used. With first and last frame, the clip is already shaped to
its cut.

Nano Banana 3: make a still for the held end frame and the hook
frame so the thumbnail and the end card are chosen on purpose.

## Checks a reviewer can apply

1. Count changes per 10 seconds and the longest still stretch.
2. Is the first frame a valid thumbnail and the hook inside 2 s?
3. Does every cut land on action, a move end or a beat?
4. Is there a variety of shot lengths and sizes?
5. Is the end frame held 1 to 1.5 s with the call to action readable?
6. Do the sound cuts (J or L) hide the joins, or do voice and music
   restart harshly at each cut?

## Failures and fixes

- A reel feels slow: shots are the same size and held too long. Cut
  shots to 2 to 3 s and vary the sizes.
- A reel feels frantic: every shot is under 1.5 s. Hold the key
  benefit shot 3 to 4 s.
- A cut feels like a jump: neighbouring sizes match or a drift was
  cut into. Change size a step and choose the in-point after settle.
- Voice restarts on every cut: lay one voice track across the cuts and
  cut the picture over it.
- The end card is unreadable: held under 1 second. Extend the hold.

## Choosing

A hook-led reel: short shots, size changes, beat cuts. A calm brand
film: longer shots, locked frames, cuts on move ends. A property
walk-through: 3 to 4 s per room, track moves, a dissolve only between
spaces. Near alternative: let the model decide the pace in one long
clip. Right for nothing; it cannot be cut on a beat that was never
planned.

Sources: S40215 cutting on action; S31 model fields. Pacing numbers
are starting points [judgment]. Guidance for craft, not a guarantee of
a model's output.
