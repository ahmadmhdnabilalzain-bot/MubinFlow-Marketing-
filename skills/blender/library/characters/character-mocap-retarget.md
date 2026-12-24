# Characters: motion capture, retargeting and cycles

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read: 2026-12-13 from the Blender 5.3 manual, MediaPipe and the
repositories' own files; read again in full 2026-12-14. Re-read that day: the
LICENSE files of FreeMoCap (AGPL-3.0), MediaPipe (Apache-2.0), Retarget and
BlendArMocap (GPL-3.0), MotionBERT (Apache-2.0), 4D-Humans and WHAM (MIT) and
OpenPose (non-commercial research only), the SMPL licence page (academic
research; commercial use by separate licence through Meshcapade) and the
MediaPipe Pose Landmarker page (33 landmarks, image and 3D world
coordinates). Re-run on bpy 5.3.1: a Cycles modifier on keys 1 to 24 gave 1.0
at frames 12 and 35; `nla.bake` takes `only_selected`, `visual_keying`,
`clear_constraints`, `bake_types`; `graph.euler_filter` exists; an NLA strip at
frame 10 of a 23-frame action ended at 33 and at 56 with repeat 2. No
third-party tool was run: BlendArMocap, FreeMoCap and the lifters were read,
not executed. Steps marked [S755] were run with the bpy 5.3.1 module on
2026-12-13; steps marked [unverified] were not run. FFmpeg lines were run on
FFmpeg 6.1.1.

Read for: getting believable body motion onto an invented character:
by hand, from a library, or from a plain video of a performer (open
tools only); then cleaning, looping and stitching it. The rig is in
[character-rigging-skinning.md](character-rigging-skinning.md).

## Choosing

- A 2 second wave or hop: fits hand keys; does not fit capture, because setup
  costs more than the move.
- A 20 second human gesture or dance: fits markerless capture; does not fit
  hand keys, because they cost days and look stiff.
- A walk already made, for a new rig: fits constraint retarget; does not fit a
  new capture, because the motion exists.
- Background walkers: fits a few cycles with offsets; does not fit capture per
  person, because the extras are never studied.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Hand keys.** Decision rule: pick them for stylised or short moves.
  Starting point: pose to pose, then overlap. Depart when: a long human
  performance. Trap: too little overlap.
- **Markerless capture.** Decision rule: pick it for human walks, gestures and
  dance. Starting point: MediaPipe pose from one static camera [S733]. Depart
  when: the character is not humanoid. Trap: a tool with a non-commercial or
  AGPL licence inside the product [S744][S732].
- **Constraint retarget.** Decision rule: pick it when no add-on suits.
  Starting point: Copy Rotation then bake [S755]. Depart when: a retarget add-
  on is already tested. Trap: `only_selected` left on bakes nothing [S755].
- **Cycles and the NLA.** Decision rule: pick them for walks, runs and idles
  that repeat. Starting point: a Cycles curve modifier and NLA repeat [S727].
  Depart when: the action is one-off. Trap: scaling a cycle too far slides the
  feet.

## Choose the source of motion

Decision rule: hand-key what is stylised or short; capture what is
human and long; loop what repeats.

| Motion | Source | Starting point |
|--------|--------|---------|
| Mascot hop, wave, point (under 3 s) | Hand keys on pose bones | Yes |
| Walk, run, idle of a human type | Cycle by hand, or capture | Cycle |
| Dance, gesture-rich talk, sport | Markerless capture from video | Yes |
| Many background people | Few cycles, offset per person | See crowds file |
| Anything with fine hands or faces | Hand polish after capture | Always |

Depart from capture when the character is not humanoid, or the
client cannot supply a full-length clip, in good light, with the
whole body in frame.

## Markerless capture from video (open tools)

- **MediaPipe Pose Landmarker**: 33 landmarks per pose; world
  landmarks are in metres with the hip midpoint as origin, each with
  visibility and presence scores [S733]. Apache-2.0 [S734].
- **BlendArMocap** runs MediaPipe inside Blender and transfers to
  Rigify rigs [S740]; GPL-3.0 [S740]. Test headless first
  [unverified].
- **FreeMoCap** captures from several cameras with Python 3.9 to
  3.11; install with the cuda or cpu extra [S731]. It is AGPL-3.0
  [S732]: run it as a separate tool and keep only the data; never
  fold its code into a product or service.
- Research lifters (video to body model): MotionBERT code is
  Apache-2.0 [S741]; 4D-Humans and WHAM code is MIT but both need
  the SMPL body model downloaded after registering [S742][S743].
  The SMPL licence, read 2026-12-14, grants non-commercial
  research, education and non-commercial artistic use only, forbids
  use in a commercial product or service, and sends commercial use
  to a separate licence through Meshcapade [S19007]; so for a paid
  job these lifters are study only.
- OpenPose is licensed for non-commercial research only [S744]: do
  not use it.

Recording rules for the client's clip [judgment]:
- Static camera at hip height, full body inside the frame all the
  time, 1080p, 30 or 60 fps, even light, plain clothing that is not
  loose, a plain background, one person.
- No real person's likeness appears in the film. The performer's
  motion drives an invented character. The client holds the performer's
  written consent; we film nobody; keep video out
  of the repository.

## From landmarks to a clean action

1. Extract frames and check the clip:
   `ffmpeg -i take.mp4 -vf fps=30 frames/%05d.png`.
2. Run the tracker; save landmarks per frame to a file.
3. Smooth: a low-pass filter on each landmark (One Euro or
   Butterworth, cutoff about 6 Hz for body) [judgment]. Over-smoothing
   makes floaty, under-smoothing makes jitter.
4. Fix: ground plane (lowest foot at z = 0), foot lock (when a foot's
   speed is under a threshold, pin it), flipped left and right,
   dropped frames (visibility under 0.5: interpolate).
5. Convert to bone rotations, or retarget (below).
6. Bake to an action on the rig; trim; save; add as an NLA strip.
7. Hand polish: hands, head, face, the first and last frames.

## Retarget without an add-on

The manual says retargeting is done through add-ons and importers
[S705]. A plain constraint method works headless [S755]:
1. Import the capture as an armature (source).
2. On each target bone, add Copy Rotation from the matching source
   bone, with rest-pose offset fixed; root and hips use Copy Location
   scaled by the leg-length ratio.
3. Bake with `bpy.ops.nla.bake(frame_start=..., frame_end=...,
   only_selected=False, visual_keying=True, clear_constraints=True,
   bake_types={'POSE'})`.
4. Delete the source; keep the baked action.

Run on 5.3.1 [S755]: the target got baked location and quaternion
curves, no constraints were left, and after the source object was
deleted the target still turned 1.0 radian at frame 10. Trap: without
`only_selected=False` the first attempt left the target with no
animation data, because no bone was selected.

Add-ons: Retarget (GPL-3.0) converts between rigs [S739];
Blender Studio rigs show good control layouts [S736]. Treat each as
a tool; copy no code.

Traps:
- Different proportions: feet slide. Use IK on feet with the foot
  lock from step 4.
- Different rest poses (A-pose vs T-pose): arms twist; correct the
  rest pose offset before baking.
- Wrist and spine twist flip at 180 degrees: use quaternions or
  filter with the Euler Discontinuity Filter, operator
  `graph.euler_filter` ("Fix large jumps and flips in the selected
  Euler Rotation F-Curves"), present in 5.3.1; not run, as it needs
  a Graph Editor context [S13920].

## Cycles: walk, run, idle

Rules of thumb at 30 fps [judgment]:
- Walk: one full cycle (two steps) in 30 to 40 frames; run: 20 to
  25 frames; a calm idle: 150 to 300 frames, with breathing.
- Key the four poses: contact, down, passing, up, then offset
  arms against legs and the head against the hips.
- Make the loop seamless: first and last frame equal, and a Cycles
  F-curve modifier on each curve, `fcurve.modifiers.new('CYCLES')`;
  on keys from frame 1 to 24 the curve gave 1.0 at frames 12 and 35,
  so it repeats with a period of 23 frames [S755].
- Move the character by travel: speed = stride length / cycle time.
  Move the root along a path, or keep the body in place and slide
  the ground, whichever keeps the camera simpler.

## Stitch with the NLA

The NLA editor stacks actions as strips on tracks, like layers: the
higher track wins unless blended; Tweak Mode edits one action [S727].
- Put a base cycle low, a gesture on a higher track limited to arms
  and head with a vertex-group-like bone mask (use a separate action
  that keys only those bones) [judgment].
- Blend in and out 4 to 8 frames to avoid pops.
- Repeat a cycle with the strip's repeat setting (a 12-frame action
  placed at frame 10 with repeat 2 ended at frame 32, and blend in
  and out are `strip.blend_in` and `strip.blend_out` [S755]); scale it
  to change walk speed by no more than 10 per cent or the feet slide
  [judgment].

## Cost on the rented GPU

- Pose capture itself is cheap on CPU; a lifting model wants a GPU
  for minutes, not hours. Time one 10-second clip (300 frames at 30
  fps) on the machine and price it as in
  [render-engines-and-cost.md](../../render-engines-and-cost.md); stop the
  machine when done.
- Baking and rendering are the same cost as any animated scene;
  the baked action adds no render cost beyond the rig.

## FFmpeg finish

- Check the match: reference above, render below, same frame size:
  `ffmpeg -i ref.mp4 -i render.mp4 -filter_complex
  "[0:v][1:v]vstack=inputs=2" check.mp4`.
- Slow motion of a captured action: render the action at 120 frames
  per second of film time, then read the sequence at 30:
  `ffmpeg -framerate 30 -i frames/%05d.png out.mp4` gives quarter
  speed with real in-between frames and no blending.
- Join clips and grade: see
  [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Failure modes

- Floaty feet: no foot lock; slid feet: scaled the cycle too far.
- Jitter in hands: tracker confidence low; hand-key the hands.
- Ground drift: hips not pinned to the ground plane.
- Pop at a cut: no blend between NLA strips [S727].

## Quality gate

Foot contacts checked on a side view; loop plays three times with no
pop; hands and face hand-polished; performer consent recorded; no
tool with a non-commercial or AGPL licence inside the product; the
job note lists each tool and its licence.
