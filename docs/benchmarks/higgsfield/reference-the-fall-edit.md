# The owner's reference, studied cut by cut: "The Fall" (U-ref-edit)

Dated 2026-12-13. Companion of `reference-the-fall.md` (the prompt and
Gemini's marks). Public page: https://higgsfield.ai/s/d1NjFzX9VVY. The
film is named and linked as a reference, not copied; no frame or sound is
committed. Method of use: `skills/film-editor/examples/
reference-the-fall-cut.md` and the playbooks it links.

## How it was measured (no paid call)

- The video file was fetched from the public page with the pre-installed
  Playwright and kept in a scratch folder only. 1920x1080, 24 fps, 1081
  frames, 45.042 s; AAC, 48 kHz, stereo.
- Cuts: `ffmpeg` scene detection (`select='gt(scene,0.3)'` found two;
  lowered to 0.05 with `showinfo` and `metadata=print` it found eight
  cuts scoring 0.135 to 0.35). Each was checked by eye on two frames
  either side; one false hit (3.46 s, dust inside shot 1) was rejected.
  The weakest score, 0.135, is the 37.333 cut: a blurred swing.
  Times below are frame numbers over 24, exact to the frame. Frame 0 is
  0:00.000.
- Frame strips: first, middle and last frame of each shot, viewed. The
  last frame of a shot was taken with `select='eq(n,N)'`, because seeking
  with `-ss` landed one frame late.
- Sound: `ebur128` (integrated -13.1 LUFS, loudness range 3.5 LU, true
  peak +0.7 dBFS); `astats` RMS in 0.1 s and 0.025 s windows; `silencedetect`
  at -30 dB for 50 ms found no silence at all (the quietest 0.1 s window
  is -26 dB RMS). Window times are the start of the window, so a hit is
  placed to about one window (25 ms) at best.
- Not measured: stereo position, frequency content, and the exact time of
  each hit inside its window beyond 25 ms. Gemini's description of the
  sound was not used.

## Every shot

Frames are the cut frame: the first frame of the new shot. Length is in
frames and seconds.

| # | In (frame) | Out (frame) | Length |
|---|---|---|---|
| 1 | 0:00.000 (0) | 0:06.875 (165) | 166 f, 6.92 s |
| 2 | 0:06.917 (166) | 0:10.792 (259) | 94 f, 3.92 s |
| 3 | 0:10.833 (260) | 0:14.708 (353) | 94 f, 3.92 s |
| 4 | 0:14.750 (354) | 0:20.583 (494) | 141 f, 5.88 s |
| 5 | 0:20.625 (495) | 0:25.750 (618) | 124 f, 5.17 s |
| 6 | 0:25.792 (619) | 0:31.625 (759) | 141 f, 5.88 s |
| 7 | 0:31.667 (760) | 0:37.292 (895) | 136 f, 5.67 s |
| 8 | 0:37.333 (896) | 0:40.750 (978) | 83 f, 3.46 s |
| 9 | 0:40.792 (979) | 0:45.042 (1080) | 102 f, 4.25 s |

Sum 1081 frames. Mean 120 frames (5.0 s); median 124 (5.17 s).

### What each shot shows and how it moves

| # | Distance and angle | Move |
|---|---|---|
| 1 | Street wide; then near, in dust | Handheld, late whip up |
| 2 | Far telephoto; ends on a face | Tremor, pan jerk |
| 3 | Steep aerial, both giants | Drift, lurch to reframe |
| 4 | Asphalt wide; ends nearer | Footfall jumps, rack |
| 5 | Close, low, long lens | Hurried pan, snap back |
| 6 | Close, shield and eye | Pitching grid, slip |
| 7 | Extreme low, wide lens, hand | Held, then a swing |
| 8 | Telephoto cheek; then wide | Hit, whip right |
| 9 | Extreme low, up a gap | Jolt per step, then still |

Seen at, by shot:

- 1: a man at the left edge looks up (0:00); the whip up is late
  (about 0:01); the first jolt is behind the shelter rail (0:03.4).
  The last frame (0:06.875) is the red shoulder and visor rising from
  dust beside the shelter.
- 2: low-angle along a pale stone face with horn tips at the left edge
  (0:06.92); stone falls past intact windows (0:08.9); the last frame
  (0:10.79) is the face, a red eye low in a frame full of hide.
- 3: roof edges wander as in a rotor (0:11); the taxi roofs are the only
  yellow (0:11 to 0:14.7); the last frame is dust over the crossing.
- 4: boot and shin left, the creature far right (0:14.75); focus moves
  to the boot (about 0:17); the last frame (0:20.58) is the thigh at
  left, the shield rising, the creature's brow near.
- 5: the shield fills the upper left (0:20.625); the roar; a pan to the
  horn and back (about 0:23); the last frame (0:25.75) is the brow on the
  shield's rim, the mech small at left.
- 6: the shield edge-on, the red eye at the right (0:25.79); the slip
  off the eye and recovery on the hand; the last frame (0:31.625) is the
  horn over the shield and the visor's blue glow.
- 7: the hand arches over the lens, the shield upright at right
  (0:31.667); orange light in the palm and a closed fist (about 0:33.5);
  the last frame (0:37.29) is the swing, a blur, the creature behind.
- 8: the cheek, the eye and horn roots, a dark arm at the left
  (0:37.333); the fist is in the frame at 0:38.0; the body leaves and
  the frame smears for about 10 frames (0:38.4 to 0:38.8, frames 921 to
  931); the creature is caught again, small and flying right, at 0:38.8;
  the last frame (0:40.75) is a dust wall on a façade.
- 9: the chest and visor from the pavement, grey dust light (0:40.79);
  the mech turns and walks right, out of the frame; the shoulder is
  leaving at 0:43.75 (frame 1050) and the frame is empty by 0:44.2
  (frame 1060): an empty strip of sky for about 0.9 s to the end
  (0:45.04), with the last footfall at 0:44.1 (-12 dB).

### How each shot ends and the next begins (the cut)

Hit = the sound rises by 5 dB or more inside one window. Dip = a drop of
about 5 dB just before one. Offsets are against the cut frame.

| Cut | At | Type | Hit offset |
|---|---|---|---|
| 1 to 2 | 0:06.917 | On a sound hit | on the cut, +0.18 |
| 2 to 3 | 0:10.833 | On scale, no hit | none (+0.39 small) |
| 3 to 4 | 0:14.750 | In dust | +0.05 after a dip |
| 4 to 5 | 0:20.625 | On action (shield) | +0.43, inside shot 5 |
| 5 to 6 | 0:25.792 | On action (shove) | +0.11 |
| 6 to 7 | 0:31.667 | Hard, on the lock | +0.23 |
| 7 to 8 | 0:37.333 | During the swing | -0.16, held to +0.12 |
| 8 to 9 | 0:40.792 | In dust, on landing | +0.08, swell at 0:39.7 |

What carries over each cut, and why it was cut there:

- 1 to 2: a mass at the left edge (red armour, then brown horn tips).
  The fall is over; the monster is introduced. Sound: a dip to -26 dB
  for 0.15 s, then -12 dB on the cut frame.
- 2 to 3: brown horns at the top of the frame and dust at the creature's
  base. A scale cut, face to aerial, as the turn ends; no hit.
- 3 to 4: the dust cloud, and the creature at the right with its head
  to the left. The plan says "cut before contact"; the cut is before
  the foreknuckle lands. Sound: a dip to -24 dB, then -14 dB at +0.05.
- 4 to 5: the shield rising, a dark disc at upper left in both frames;
  the creature at the right. The plan says "cut on that lift". The ram
  is heard at 0:21.05 (-9 dB), ten frames into shot 5.
- 5 to 6: the shove goes on; the red centre and rim stay at the left,
  the brow stays at the right. Medium-close to close.
- 6 to 7: the shield, now upright at the right of the frame, and the
  horns above it. Close to extreme low.
- 7 to 8: the fist's blur crossing from the left, the creature's head
  behind it. The sound of the punch starts at 0:37.17, 4 frames before
  the cut; the fist lands in shot 8; a second hit at 0:37.65.
- 8 to 9: a wall of dust fills the last frame; the first frame of shot 9
  is dust-grey light on the chest. Far to near.

## Rhythm

- Shot lengths in seconds: 6.92, 3.92, 3.92, 5.88, 5.17, 5.88, 5.67,
  3.46, 4.25. No shot is under 3.4 s (83 frames).
- The film does not accelerate. The longest shot is the first (6.92 s),
  and the second and third are both the same 94 frames, so the pair
  reads as a short unit between two long ones (0:06.9 to 0:14.75).
- The middle (shots 4 to 7, 0:14.75 to 0:37.3, 22.6 s) is four shots
  of 5.2 to 5.9 s: the long, held stretch is the fight itself.
- The film shortens only at the end: 3.46 s (the hit and the flight),
  then 4.25 s (the walk-out). The shortest shot is the hit shot, 0:37.3
  to 0:40.8.
- The shortest shot holds the biggest event. Time is given to
  the consequence (the flight and the dust) and not to the punch: the
  punch is cut away inside the swing (0:37.333).
- Shots 2 and 3 are 3.92 s each: the two distant shots are the shortest
  until shot 8. They set the stage; the long shots are close.

## Scale: alternating distance

Order by distance from the action (seen at the first frame):

1. 1 wide, then ground-level near (0:00 to 0:06.9).
2. 2 far telephoto, ending near (the face, 0:10.79).
3. 3 far (aerial, 0:10.8 to 0:14.7).
4. 4 far to mid (creature far, boot near, 0:14.75).
5. 5 near, 6 near, 7 extreme near (0:20.6 to 0:37.3).
6. 8 near, ending far (the creature flying across the street, 0:38.7).
7. 9 extreme near and low, the sky (0:40.8 to 0:45.04).

What builds the size of the giants:

- A tall frame beside a small one. The first frame of shot 1 (0:00) puts
  a man at the left edge and a bus shelter in the same frame as dust the
  height of a house; shot 2 follows a pale façade whose windows are rows
  of small squares (0:07).
- A far shot straight after a near one. The face (0:10.79, filling
  the frame) is followed by the aerial (0:10.83): the same creature
  as a small shape between rooftops. The size is shown by the jump,
  not told.
- Foreground and background in one frame (shot 4, 0:14.75): the mech's boot
  and shin at left foreground; the creature far away between the towers
  at the right. The focus moves from far to near inside the shot.
- A measure in the frame: windows beside the helmet in shot 9 (0:41 to
  0:44), the roofs level with the shoulders in shot 3 (0:11).
- The cut never goes from near to near of the same size in the fight
  (5, 6, 7): 5 is medium-close, 6 closer, 7 extreme low; each size
  step is at least one grade.

## How continuity is carried

- Dust. Shot 1 ends in dust (0:06.875), shot 3 ends in dust (0:14.7),
  shot 4 starts with dust behind the creature (0:14.75). Shot 8 ends on a
  dust wall (0:40.75) and shot 9 begins in dust-lit grey light. The two
  big transitions of the film (3 to 4, 8 to 9) are cut in dust.
- Debris and powder: shot 2 has stone falling past the windows (0:08.9),
  shot 3 has rubble at the creature's base, shot 4 has grit at the foot.
- Screen direction: the mech is at the left and the creature at the right
  in 3, 4, 5, 6, 7 (left hand and shield) and 8 (the fist enters from the
  left). The creature flies out to the right in 8 (0:38.7) and the mech
  walks to the right in 9. The line is not crossed in the whole film.
- The shield. A dark disc rising at the upper left in the last frame of 4
  and the first of 5; the red centre and rim in 5 and 6; upright at the
  right of frame in the first frame of 7.
- Eyeline and head: the creature's head faces left in 3 and 4 (toward the
  mech); its amber eye is at the right of the shield in 5 and 6; the
  cheek and eye in 8; the head snaps right.
- Colour. Brick red is the one saturated colour (mech); the creature is
  grey with brown horns; the sky is pale; one yellow taxi is the only
  second accent (shot 3, 0:11 to 0:14.7). Orange light in the palm
  (shot 7, 0:33.5) is the one warm light.

## How the sound drives the cut

- No cut falls in silence: the quietest 0.1 s window is -26 dB RMS
  (0:04.7 to 0:05.3 and 0:06.8), and the film never goes under -26 dB.
  Mean level about -15 dB RMS, integrated -13.1 LUFS.
- Six of the eight cuts have a hit within 0.25 s of the cut frame
  (1-2, 3-4, 5-6, 6-7, 7-8, 8-9). The hit is at or just after the cut for
  five of them (+0.00 to +0.23 s) and just before the cut for one (7-8,
  -0.16 s). Two cuts are quiet: 2-3 (no hit, a scale cut) and 4-5 (the hit
  is 0.43 s after the cut).
- Dip, then hit. Cuts 1-2 and 3-4 have the lowest 0.1 s of the film
  just before the cut (-26 dB at 0:06.88, -24 dB at 0:14.55), and the
  hit lands on the cut frame or two frames after. The hit uses the
  quiet before it.
- The hit lands after the cut when the next shot is the one that shows the
  impact: 4-5 (the cut is on the shield lift; the ram is heard at 0:21.05,
  10 frames later, inside the new shot).
- The hit is heard before the picture shows it at 7-8: the swing starts
  the sound at 0:37.17; the cut is at 0:37.333; the fist lands in shot 8.
  Then a trough of about 0.15 s, and the second hit at 0:37.65.
- The landing swell is early: the deep rise at 0:39.7 to 0:40.0 is inside
  shot 8, 1.1 s before the cut to shot 9. The cut is then a second hit
  (0:40.87).
- The sound goes on past the last picture event: the last footfall is at
  about 0:44.1 (-12 dB) and the level stays at -14 dB to 0:44.9. The film
  ends hard at 0:45.0 (-20 dB in the last window): no fade.
- First seconds: hits at 0:00.5 (-11 dB), 0:01.8 to
  0:02.2 (-11 dB, the mech's hit on the tower), 0:03.9 (-12 dB). The first
  hit is 12 frames in.

## Faults seen while measuring (not the editing)

- The ratio is 16:9, not the 2.39:1 asked for (frame size 1920x1080).
- No cut shows a visible flash or an exposure jump; the shots share one
  grade (cold blue-grey, brick red), so the cuts hide in dust and
  not in light.

## Rows in other files that add a method this film lacks

Read from the already-paid files; none was re-run.

- OT03 (MAGI-2, 8.5 of 10, `higgsfield/samples-other-video-2.md`): five
  cuts each on a named action, listed with their times in the prompt's
  plan; each shot is one beat, with a held pose before the next; the
  alternation is wide static against close handheld.
- OT01 (MAGI-2, 9 of 10): one-second inserts (a hand, a display of
  text) used as story cutaways between close-ups; the reference has none.
- OT06, OT07, OT10 (MiniMax H3): hard cuts on a fixed 2 s grid. A metronome
  driver where the reference has an action driver; it works for one
  sentence of action per shot, and it fails when an action needs 3 s.
- VI11 to VI15 (Isekai, 9 of 10): cuts on a musical beat, every 1 to 2 s.
  A beat driver; the reference has no beat grid.
- F02 (Happy Wan, 7 of 10, `higgsfield-samples-film.md`): time codes for
  each shot ([0:00-0:04]) in the prompt, seven shots; the reference uses
  no time codes and still gets nine cuts in the places asked.
- F04 (studio:marketing, 7 of 10): the one fault named is an exposure jump
  at a cut (0:06). A cut between shots of different grade shows; the
  reference's shared grade and dust avoid it.
- CI08, CI15 (Cinema Studio, Kling 4.0): one transition to black before
  the end card (CI15, 16.5 s); a single hard exit that the reference
  does not use (it ends on an empty sky).
