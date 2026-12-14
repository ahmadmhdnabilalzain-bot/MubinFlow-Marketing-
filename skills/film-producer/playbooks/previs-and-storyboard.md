# Playbook: previs and storyboard

Verified: 2026-12-14

## Trigger

A sequence that is costly, complex or must be approved before money
moves: more than one location or character, a camera move that depends
on geography, a composite, a stunt, a sequence whose worst-case spend is
a tenth or more of the piece's ceiling, or any piece the client wants to
see before the first paid call. Previsualisation lets a director and
cinematographer try staging, light, camera and cutting without
production cost [S-p2-4]. It earns its keep when it removes a failure
you would otherwise pay for [judgment].

## Inputs

The scene blocks from [design coverage](design-coverage.md), the format
and lens choices ([format and look](../frameworks/format-and-look.md),
[camera and lens language](../frameworks/camera-and-lens-language.md)), the
storyboard frame format in
[`video-production`](../../video-production/storyboards-and-shot-lists.md),
the continuity sheet method in
[`video-production`](../../video-production/continuity.md), and the 3D
shot tool (`packages/studio/three-d`, guide: `GUIDE.md`).

## The ladder: cheapest proof first

Climb only as far as the risk needs. Every rung below the last costs no
paid call.

1. **Shot list on paper**: id, size, angle, move, length, route. Always.
2. **Text storyboard**: the frame block (scene, frame, beat, length,
   size, angle, move, action, place, light, sound, source). Always for
   more than one shot.
3. **Blocking diagram**: a top view with the line of action, the camera
   positions and each mover's path. For any scene with two or more movers.
4. **Animatic**: the frames timed to the sound, played at the cut's
   rhythm. Made free with `ffmpeg` from stills and a scratch track.
   Always for a film over 30 seconds.
5. **3D blockout**: the set, the objects and the camera rendered with
   the 3D tool, with the real lens and sensor, to prove geography,
   parallax and framing. For complex camera moves, composites and any
   shot that needs a lens decision.
6. **Test stills** from the picture route: each is a paid step and must be
   declared in the plan with its own budget. Only for a look the client
   must approve, or a character, product or place that must hold across
   shots.

A paid still is never a free check; free checks are rungs 1 to 5
(`LEDGER.md` 4eb).

## Steps

1. Choose the rung from the table below. Done when the sequence has a
   rung and a reason.
2. Number the shots. The id is final: never renumber after sign-off; add
   `S04a` instead [`video-production`].
3. Write each frame with every field filled ("none" where nothing
   applies). Done when no field is blank.
4. Build the animatic: one still or title card per shot, each held for the
   shot's length, joined with a scratch track (the voice-over, a count or
   the music reference). Done when the total length equals the brief's
   and each cut has been watched for rhythm.
5. For a 3D blockout, set the lens by field of view. The 3D tool takes a
   vertical field of view in degrees, so convert the real lens:
   vertical FOV = 2 × atan(h ÷ (2 × f)), where h is the sensor height in
   millimetres (14.0 for a Super 35 16:9 crop) and f the focal length
   [judgment]. On that sensor: 24 mm is 32.5°, 35 mm is 22.6°, 50 mm
   is 15.9°, 85 mm is 9.4°. Done when each lens in the plan has a
   number in degrees.
6. Test every decision the rung can test: does the line of action hold
   across the cut; does the subject stay in the middle 60 per cent of the
   width for 9:16; does a move reveal what it must; is a clean area left
   for the words? Done when each has a pass or a named fix.
7. Resolve the findings into the plan: change a size, split a shot,
   move a route to film or composite, add a cutaway. Done when the
   revised scene still sums to the brief and the budget.
8. Show the animatic or the frames to the Creative Director at sign-off.
   Done when the sign-off names the rung used.

## Which rung when

- A single product shot, locked: rungs 1 and 2.
- A film of 5 to 10 shots, one place: rungs 1, 2, 4.
- A film with two or more places or characters: add rung 3.
- A sequence with a move that crosses space (a crane, a long push-in,
  a walk through a set): add rung 5.
- A hero film, trailer or cinema piece: rungs 1 to 5 for every
  sequence; rung 6 only for the look and the main characters
  ([plan a hero film](plan-a-hero-film.md)).
- A client who cannot read a shot list: add the animatic and, where
  the budget allows, rung 6 for 3 key frames.

## Decision points

- **The previs finds that a shot cannot work:** change it now. A fault
  found in a rendered still is worth less than one found in a diagram,
  and worth far less than one found in a paid clip.
- **Previs would cost more than the shot it protects:** skip the rung;
  the shot's own attempt budget carries the risk.
- **Standard practice is wrong when** the previs frames look better than
  the generated clip can: the client then expects the previs, not the
  film. Say what the previs does not show (motion quality, final light,
  faces) in the sign-off.
- **The animatic is longer than the brief:** cut shots, not seconds from
  every shot.
- **A frame that depends on a real place or product:** use the client's
  own photographs as the source; never invent a likeness.

## Quality gate

- Every shot has an id, a size, an angle, a move, a length and a route.
- The animatic length equals the brief and was watched.
- Each lens has a field of view; each camera position is on the right
  side of the line.
- Every finding from the previs is closed in the plan or listed as open.
- Any paid still is a declared step with an estimate.

## Output

The shot list and storyboard frames inside the scene blocks of the
`production-plan`; the animatic file (internal); the blocking diagram
as text rows; a one-line note of the rung used.

## Failure modes

- **Previs as the film:** a frame in the animatic looks finished and the
  client approves a look the model cannot hold. Cure: label it as a
  guide and list what differs.
- **Previs after the spend:** an animatic built once the clips are made.
  Cure: do it before the first call, or skip it.
- **Wrong lens in a blockout:** the default sensor of the tool is not
  the plan's. Cure: convert to the vertical field of view as in step 5.
- **A beautiful board, an unmakeable shot:** the board shows a wide of
  twenty people; the route is generate. Cure: run the risk screen on
  every frame.
- **Renumbering:** the editor and the generation plan point at old ids.
  Cure: never renumber; add letters.

## Worked mini-example: Daleel Home Care, a 30-second film

Two places (a living room, a roof), one technician, a move that follows
him up the stairs. Rungs used: 1, 2, 3, 4 and 5 for the stairs. Blocking:
the line of action runs along the stairs; the camera stays on the
banister side; the technician moves screen-left to screen-right going
up. The animatic is 30.0 seconds from 11 stills and a count track and
shows that shots 6 and 7 are the same size: the plan changes shot 7 from
medium to close. The blockout, at 35 mm (22.6° vertical), shows the stairs
fill only a third of the frame, so the plan adds a low angle. Result: the
plan changes before any paid call.

## Effort

Rung 1 to 2: 15 minutes per scene. Rung 4: 45 minutes. Rung 5: 2 hours
per move.

## Traps

- Previs frames that look better than the film can: the client expects
  the previs.
- Previs spend that exceeds the shot's own risk.
- A likeness invented for a real place or product.

## Choosing

- **Boards** fit a simple sequence; **an animatic** fits timing; **a
  rendered previs** fits a stunt, a composite or a geography-heavy move.
- **Skip the rung** fits a shot cheaper than its previs.
- **Cut shots, not seconds** fits an animatic over the brief.
- **The client's own photographs** fit a real place or product; an
  invented likeness is never used.
