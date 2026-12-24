# Playbook: car and vehicle film, brief to FFmpeg

Verified: 2026-12-14 (read in full; arithmetic re-done: 27 s of 3D at
30 fps is 810 frames, 17,820 s is 4.95 h, USD 5.40 at 1.09, USD 6.48
with 20 per cent, AED 23.8; the encode flags run on FFmpeg 6.1.1).

Read for: a car, van, bus or bike film for a client: a rental or
dealer reel, a launch teaser, a chase, a road-trip ad. All vehicles
are invented designs.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Rental, dealer or launch reel with a hero car: this playbook fits.
- A static product turntable of a car: it does not fit; use the 3D
  routes playbook.
- Crash or burn: use the destruction playbook first, this for the drive.
- Game-style chase: this plus the shooter playbook for hits.
- Footage already filmed: it does not fit; use live-action playbooks.

## Trigger and inputs

Trigger: a brief that needs a moving vehicle. Inputs: the brief and
its platform and length; brand colours and the invented vehicle's
design notes; the road and place (invented or a generic UAE desert,
coast or city road); audio plan; budget in AED; compliance notes
([compliance](../../../compliance/SKILL.md)).

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Steps

1. Shot list. One line per shot: length in seconds, camera, speed in
   km/h, light. Shots 1.5 to 3 s each; a 30 s reel has 11 to 16
   shots. Done when the total is the target length. [judgment]
2. Proxy previz. Use `scripts/vehicle-path-rig.py` for each driving
   shot (options: camera chase or side, speed in km/h, frames) and
   render EEVEE stills. Done when every shot's framing is approved
   and the wheel check passes
   ([vehicle-motion-paths.md](vehicle-motion-paths.md)).
3. Take a supplied, scanned or generated hero car (5bd) and rig it
   ([vehicle-modelling-rigs.md](vehicle-modelling-rigs.md))
   and look ([vehicle-materials-lighting.md](vehicle-materials-lighting.md)).
   Done when a still in a dark studio shows clean reflection lines.
4. Time three frames in Cycles (first, hardest, last) and price per
   [the cost page](../../render-engines-and-cost.md). Done when the
   estimate with 20% is inside the approved budget.
5. Speed cues and camera ([speed-cues-and-camera.md](speed-cues-and-camera.md)):
   shutter 0.5, shake, wheel check at two frames. Done when a
   2-second test shows streaked road and sharp car.
6. Render the sequence as 16-bit PNG or OpenEXR, to the delivery size
   (1080 x 1920 for Reels). Done when the frame count equals plan.
7. Grade and finish in the compositor or FFmpeg (see
   [lens-and-finish-effects.md](../../lens-and-finish-effects.md)).
8. FFmpeg finish (below). Done when `ffprobe` shows the planned size,
   frame rate and length.
9. Quality gate; hand over with the job note.

## Decision points

- Cycles or EEVEE: Cycles for hero shots with glass and a close car;
  EEVEE for backgrounds and fast cars under 5% of frame [S618][judgment].
- Path or physics: path unless the car must crash (hand-off trick).
- Built sky only: no downloaded HDRI, studio and road reflections
  from our lamps and sky; built sky for Dubai-style sunset hero shots.
- Frame rate: 24 only for a cinematic film; 30 to 60 for all other
  movement (5ai). We make no broadcast master; a TV station sheet
  wins for its file only.

## FFmpeg finish

Image sequence to a delivery file:
```
ffmpeg -framerate 30 -i frames/%04d.png -c:v libx264 -crf 18 \
  -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
```
Add sound as a second input with `-c:a aac -b:a 192k -shortest`.
Slow-motion sections: [speed-cues-and-camera.md](speed-cues-and-camera.md).
Codec limits per platform:
[encoding settings](../../encoding-and-colour-settings.md) and
[platform-specs](../../../platform-specs/SKILL.md). Tool detail:
[FFmpeg assembly](../../../motion-design/tool-ffmpeg-assembly.md).

## Quality gate

- Wheels roll without slide on two frames; the sign is right.
- Shutter and position written in the job note.
- Reflections clean; no maker's badge, grille or livery copied.
- Speed reads without the speedometer.
- Legal line: the film shows safe driving as dramatised; no real
  road, plate, person or brand. Guidance for marketers, not legal
  advice; confirm with the compliance pack or the client's own counsel.
- Delivery file checked with `ffprobe`; cost note complete.

## Output

Final MP4, the image sequence, the .blend, the script and its
arguments, the job note (engine, samples, timings, cost).

## Failure modes

Car floats (no roll, no weight); wheels slide (radius wrong); the
background does not streak (locked camera, shutter 0); fireflies
(small bright sun on mirror paint); cost 3x (only an easy frame timed).

## Effort

A 30 s reel: about 3 days of agent work for one hero car; render
about 5 to 6 hours of machine time. [judgment]

## Worked example (invented client)

Sahra Auto Rental, a fictional Dubai car-rental company. Brief: a
30 s vertical reel, Instagram, 1080 x 1920, 30 fps; its invented
"Sahra GT" SUV on a coast road at golden hour; end card in
Arabic and English.
- Shots (900 frames; each of setups 1 to 5 used twice, two angles): 1
  low front wheel pass (2.5 s); 2 chase camera, 90 km/h (3 s); 3 side
  tracking (2.5 s); 4 drone orbit (3 s); 5 rear with heat shimmer (2.5 s); 6
  end card (3 s, 2D).
- Settings: Cycles, shutter 0.5, denoised, 1080 x 1920, built sunset sky,
  shake from Camera Shakify [S623]. Sample timing 22 s a frame on an
  L40S (an example; measure yours): 810 3D frames x 22 s = 17,820 s,
  4.95 h, USD 5.40, plus 20% = USD 6.48, about AED 24; two re-renders
  triple it to about AED 71. [judgment]
- End card text: "سيارتك جاهزة. الطريق مفتوح." (Your car is ready.
  The road is open.) Arabic set outside Blender or per
  [three-d-arabic-text.md](../../three-d-arabic-text.md).
- Why this fits: the film needs one hero car on a road with a camera
  that follows it, so path animation with a Cycles hero look fits; a
  physics car would not hit its marks, and EEVEE-only would flatten the
  paint the client is selling.
- Gate: wheel check on shots 2 and 3; no real plate; audio: engine
  and wind only, music added at the edit.
