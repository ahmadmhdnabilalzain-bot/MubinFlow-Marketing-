# Playbook: shooter-style action film, brief to FFmpeg

Verified: 2026-12-14 (read in full; FFmpeg 6.1.1 flags and the split,
gblur, blend glow chain re-run on a test clip; the flash rule re-read at WCAG
2.2 SC 2.3.1
(S19009: not more than three flashes in any one second, or below the
threshold); arithmetic re-done).

Read for: a game-style trailer, an arcade or laser-tag promo, a
first-person run, an action teaser. Props are invented (blasters,
emitters, armour); no real weapon, brand, game or person is copied.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Laser-tag, arcade or game promo: this playbook fits.
- Realistic combat: it does not fit; invented props and stylised
  hits only, and the brief must stay non-graphic.
- Car-based action: the car playbook first, this for hits and flashes.
- Heavy smoke and debris: add the destruction playbook.
- A calm brand film: it does not fit; the look is loud on purpose.

## Trigger and inputs

Trigger: a brief that wants a first- or third-person action look.
Inputs: the brief; the venue or game (invented); platform and length;
colour code for each side; sound plan; budget in AED; safety and
compliance notes ([compliance](../../../compliance/SKILL.md)).

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Steps

1. Shot list with camera type (first person, over the shoulder, kill
   cam), length and action beat per shot. Done when the total length
   fits and each shot has one beat.
2. Previz in EEVEE with a box level and a camera on a curve (the
   final level and props are supplied, scanned or generated models,
   `LEDGER.md` 5bd). Done when
   the route shows no clipping and the FOV is set in degrees and mm
   ([shooter-style-action.md](shooter-style-action.md)).
3. Build the packages: flash (3 frames), tracer, sparks, impact.
   Done when each plays alone on a test shot.
4. Add the camera feel: bob, recoil, shake, and one ramp. Done when a 2 s
   test reads as a game.
5. Time three frames; price (the cost page); compare Cycles and EEVEE
   on the hardest frame
   ([render-engines-and-cost.md](../../render-engines-and-cost.md)).
   Done when the engine is chosen and the budget approved.
6. Render with motion blur, view layers for glow elements. Done when
   frame counts match.
7. Composite: Glare on tracers and flashes, grade, vignette, a
   light chromatic fringe if the brief wants it
   ([lens-and-finish-effects.md](../../lens-and-finish-effects.md)).
8. FFmpeg finish and the quality gate.

## Decision points

- Engine: EEVEE for a stylised game look (cheap, fast); Cycles when the
  brief wants photoreal smoke and glass [S618][judgment].
- FOV: 90 degrees default (18 mm on a 36 mm sensor) [S613]; on a
  vertical frame set sensor fit to Horizontal first (portrait trap in
  [shooter-style-action.md](shooter-style-action.md)).
- Slow motion: render at high rate; do not interpolate hit frames
  ([speed-cues-and-camera.md](speed-cues-and-camera.md)).
- Muzzle flash light: a real light only if it must light the scene;
  an emissive mesh is cheaper but lights nothing in EEVEE.

## FFmpeg finish

```
ffmpeg -framerate 30 -i frames/%04d.png -c:v libx264 -crf 18 \
  -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
```
Add a short audio hit on every flash frame: cut the sound on the
timeline at the flash frame, not by ear. Glow without the compositor:
`gblur=sigma=12` on a copy, then `blend=all_mode=screen` (tested:
`split`, `gblur`, `blend` chain ran) [S617]. Link:
[FFmpeg assembly](../../../motion-design/tool-ffmpeg-assembly.md).

## Quality gate

- Flash 2 to 4 frames; tracers start at a muzzle; sparks have blur.
- Hit package complete; no z-fighting decals.
- FOV, bob and recoil values recorded.
- Safe on a phone: tracers at least 2 pixels wide at 1080 x 1920;
  flashes within platform flash-safety practice: no more than three
  flashes in any one second across the full screen [S19009]; confirm
  with the platform rules.
- Nothing realistic that could be mistaken for a real incident.
- Cost note; sound cues marked.

## Output

MP4, image sequence, .blend, job note.

## Failure modes

Flash like a torch (held too long); tracers invisible on a phone;
weapon distorted by the wide lens (no second camera layer); cost 3x
from slow motion not budgeted.

## Effort

A 30 s reel: 3 days of agent work; render 1 to 3 hours in EEVEE, 3 to 6
in Cycles. [judgment]

## Worked example (invented client)

Al Noor Laser Arena, a fictional laser-tag venue in Sharjah. Brief: a
30 s vertical reel, 1080 x 1920, 30 fps, first-person run through a
dark arena lit by invented cyan and magenta lamps, three hits, a
final score board.
- Shots (900 frames at playback): corridor run 8 s, firefight 10 s,
  slow-motion hit 4 s at 5x (render 600 frames for it), score board
  8 s.
- Look: EEVEE, FOV 90 degrees (18 mm), tracers 60 m/s cyan and magenta,
  flash 3 frames, sparks 40 per hit, bob 3 cm at 1.9 Hz, recoil 2
  degrees over 8 frames.
- Cost (example): EEVEE 3 s a frame; frames rendered: 240 + 300 + 600 +
  240 = 1,380; 4,140 s, 1.15 h, USD 1.25, plus 20% USD 1.50, AED 5.5, so
  budget AED 6. [judgment]
- Why this fits: a bright stylised look on a small budget, so EEVEE
  with emissive streaks fits; Cycles volumes would cost far more for a
  look the brief does not ask for.
- Arabic line on the score board: "جولة جديدة تبدأ الآن" (A new
  round starts now), set in the edit.
- Gate: invented emitters; no real person; no gunfire sound; flash
  safe; the script and values saved.
