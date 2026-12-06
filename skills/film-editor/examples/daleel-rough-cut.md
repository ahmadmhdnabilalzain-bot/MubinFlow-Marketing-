# Rough cut (`rough-cut`)

- Client: Daleel Home Care (fictional)
- Version: v2, 2027-05-10
- Author: `film-editor`
- Status: signed off
- Built from: `production-plan` v1 (signed off), `generation-plan` v2
  (signed off, assets accepted), `copy-deliverable` v1,
  `arabic-brand-sheet` v1
- Sign-off: `creative-director`, 2027-05-11

## Summary
- Piece id: c0233
- Job: the 15-second "service before the summer" film for Instagram
  Reels and Stories in Arabic, made from one long clip and a voice.
- Story: a technician makes a flat cooler again before the heat.
- Frame rate: 24 fps, 1080 x 1920; the clip was made at 2160 x 3840.

## Shots

- s01: asset dal_c0233_a01, in 0, out 60. Full frame, the unit and the
  technician from behind. The clip begins in motion at frame 0; no head to
  trim.
- s02: asset dal_c0233_a01, in 64, out 130. Same clip, window slipped, crop 150
  per cent on the technician's hands and the panel; pixel ratio 1.33. Change of
  scale of one step from s01.
- s03: asset dal_c0233_a02, in 12, out 72. Film-from-still of the vent; air
  moves the curtain. Hard cut on the curtain's motion.
- s04: asset dal_c0233_a01, in 140, out 206. Same clip, third window, crop 120
  per cent, the technician's profile; at least 36 frames since s02. His face
  drifts after frame 210, so out at 206.
- s05: asset dal_c0233_a01, in 216, out 286. Medium, full frame, the technician
  steps back; held under the call to action.
- s06: asset dal_c0233_a03, in 4, out 42. Still of the real van with the logo,
  composited; a 4 per cent push to the last frame.

## Structure
- First two seconds: frames 0 to 48. Frame 0 is the unit with the cover
  open; the voice starts at frame 4; the line "قبل الصيف" ("before the
  summer") appears at frame 10. Cover candidate: frame 30 of s01.
- Beats: hook and proposition to frame 126; proof (hands, vent,
  profile) to frame 252; turn at frame 252 (the technician steps back
  and the curtain moves), call to action to frame 360.
- End: frames 322 to 360 hold the van and "احجز اليوم" ("book today");
  one call to action.
- Against the leaders: the leaders show a van and a phone number; this
  film shows the work and says nothing about price.
- Sound off: "a technician services an air conditioner before summer;
  book today"; the number is on the end card as well as in the caption.

## Length
- Seconds: 15.0 (360 frames).
- Plan: 15.0; difference 0.

## Rhythm
- Shot lengths: average 60 frames, longest 70 (s05), shortest 38
  (s06).
- Changes: 5.3 per 10 seconds (5 cuts and 3 title changes in 15
  seconds); the longest stretch with no change is 70 frames.
- Words: 22 spoken in 15 seconds (1.5 a second), the voice carries the
  film; 7 read.
- Grid: no music beat; the film cuts to speech; each cut is within 6
  frames after a phrase start, with J-cuts of 8 frames at s02, s04 and s05.
- Sound places: room tone of 6 frames at each J-cut; a soft rise into the
  end; the cooling hum on s03 from the sound pass.

## Timeline
- Reference: dal_c0233_timeline_v2.json with dal_c0233_v2.fcpxml.
- Lock list: dal_c0233_lock_v2.csv, 6 rows.
- Words on screen: dal_c0233_titles_v2.csv, 3 lines, each held the longer
  of its two reading times.

## Draft
- Reference: dal_c0233_review_v2.mp4 (burned timecode, never delivered),
  dal_c0233_draft_v2.mp4 from the draft engine, `draft: true`; stills at
  each join.

## Changelog

| Version | Date | Change | Asked by |
|---|---|---|---|
| 1 | 2027-05-07 | First cut, four shots | `creative-director` |
| 2 | 2027-05-10 | s04 shortened; s05 added | `quality-reviewer` |

## Open items

| Item | Owner | Due |
|---|---|---|
| Likeness cover, generated technician | `creative-director` | 2027-05-12 |
| Read the number in the voice | `arabic-editor` | 2027-05-12 |

## Hand-off

| To | What they do next | By |
|---|---|---|
| `colourist` | Match s01 to s05, one clip | 2027-05-13 |
| `sound-designer` | Mix to speech cuts; room tone | 2027-05-13 |
| `compositor` | Real van and logo in s06 | 2027-05-13 |
| `quality-reviewer` | Check the crops against the source pixels | 2027-05-11 |
