# Characters: 2D animation and 2D in a 3D scene

Read: 2026-12-13 from the Blender 5.3 manual; read again in full 2026-12-14
(the animation page S753 and the onion skinning page re-read: modes Keyframes,
Frames and Selected, Fade,
Show Start Frame, all as written). Re-run on bpy 5.3.1 that day: a Grease
Pencil object with `layers.new` and `frames.new`, the per-layer onion switch,
the Line Art object with a LINEART modifier at radius 0.0025,
`object.lineart_bake_strokes` present, and `hide_render` keys coming out
CONSTANT; and the FFmpeg overlay line (12 transparent frames over a
24-frame clip gave 24). Steps marked [S755] were run with the bpy 5.3.1
module on 2026-12-13; steps marked [unverified] were not run.

Read for: drawn 2D characters made in Blender (frame by frame or
cut-out), 2D characters placed in a 3D set, and 3D characters turned
into inked 2D by Line Art. The script API for strokes, materials and
build-on effects is in
[three-d-grease-pencil.md](../../three-d-grease-pencil.md); do not repeat it.
Toon looks on 3D bodies are in
[character-looks-toon-npr.md](character-looks-toon-npr.md).

The character's drawing is generated or supplied art (`LEDGER.md` 5bd):
script keys, shows and moves it, and never draws the character.

## Choosing

- One expressive moment: fits frame by frame; does not fit cut-out, because
  the drawing is the performance.
- A mascot that speaks in many shots: fits cut-out; does not fit frame by
  frame, because 30 drawings a second sinks the schedule.
- A turning 3D body that must look inked: fits Line Art on 3D; does not fit
  cut-out, because it cannot turn.
- A moving camera over a drawn character: fits 2D in a 3D set; does not fit
  flat compositing, because it has no parallax.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Frame by frame.** Decision rule: pick it for one expressive moment.
  Starting point: 30 new frames a second, no twos (5ai). Depart when: the
  character returns in many shots. Trap: the drawing cost per shot.
- **Cut-out.** Decision rule: pick it for a speaking mascot. Starting point:
  parts parented to bones [S753]. Depart when: a turn in 3D is needed. Trap:
  pivots away from the joints.
- **Line Art on 3D.** Decision rule: pick it for an inked look on a turning
  body. Starting point: one modifier per group [S724]. Depart when: the body
  does not turn. Trap: default radius too thin [S755].
- **2.5D set.** Decision rule: pick it when the camera moves. Starting point:
  a 2D object in a 3D set. Depart when: the camera is locked. Trap: light that
  disagrees with drawn shadows.

## Choose the 2D route

Decision rule: pick by how much the character will be reused.

| Need | Route | Starting point |
|------|-------|---------|
| One expressive moment, 2 to 6 s | Frame by frame | Yes |
| Mascot that speaks and moves for many scenes | Cut-out rig | Yes |
| 2D look on a 3D body that must turn | 3D body plus Line Art | Yes |
| Flat illustrated style, camera moves | 2D planes in a 3D set (2.5D) | Yes |
| Lines that must be hand-drawn on top | Draw on the Line Art result | Rare |

Depart from frame by frame when the character appears in more than a
handful of shots: 30 drawings per second of film for every shot is
the cost that sinks a daily-post schedule [judgment].

## The ways a Grease Pencil object animates

A Grease Pencil object can move as a whole, be drawn frame by frame,
be deformed through its points, or inherit motion from a parent, a
hook or an armature, which suits cut-out animation [S753].

- **Frame by frame**: keyframes hold the strokes for a frame or a
  range; with Auto keyframe on, each stroke in Draw Mode adds a
  keyframe at the current frame on the active layer [S753]. Switch
  Auto keyframe off to add strokes to the active keyframe [S753].
- **Onion skinning** shows ghosts before and after the current
  frame; it is a per-layer switch; modes are Keyframes, Frames and
  Selected, with fade and a Show Start Frame option to help loops
  [S754].
- **Cut-out**: draw each part (head, torso, upper arm, forearm,
  hand, foot, mouth, eye) on its own layer or object; parent to
  bones of a simple armature; keep the pivots at the joints
  [S753][judgment].

Trap: the model sheet is drawn once and every shot then drifts off
it. Keep the sheet open beside each shot and compare before render.

## Production rules that save a week

1. Layers named by job: `line`, `colour`, `shade`, `fx`; one object
   per character, so a mask or a fix touches one object.
2. One material per colour role; a look change then edits one
   material, not a hundred strokes.
3. Draw at one scale on a fixed camera, then place in the set.
4. 30 to 60 new frames a second; no twos or threes (5ai, see
   [character-looks-toon-npr.md](character-looks-toon-npr.md)).
5. Run on 5.3.1 [S755]: a Grease Pencil object can be parented to a
   bone (`parent_type = 'BONE'`, `parent_bone = name`); layers are made
   with `data.layers.new('line')` and frames with `layer.frames.new(n)`;
   `layer.use_onion_skinning` is a per-layer switch. Keys on
   `hide_render` of a mouth object come out CONSTANT, so a mouth shows
   or hides exactly on its frame.
6. Mouths as a separate set: nine mouth drawings (A to H and X, as
   in the Rhubarb set [S728]) on a mouth layer or nine small objects
   shown and hidden by keys [judgment]; the voice drives which shows
   (see [character-lipsync.md](character-lipsync.md)).
7. Save a turnaround sheet and a palette per character.

## Line Art: a 3D body drawn as 2D

- Line Art builds stylised lines from a scene, collection or object
  into a Grease Pencil layer; it needs an active camera and draws
  only what that camera sees [S724].
- Each modifier does its own occlusion, so use one for the
  character, one for props, with the cache option on later ones when
  its settings allow [S724].
- Set the target layer and material in the modifier; fill the colour
  on a separate layer from a flat 3D material [S724][judgment].
- Bake the lines for a long shot (apply the modifier on a copy) so
  the machine does not recompute occlusion every frame; the
  operator `object.lineart_bake_strokes` ("Bake Line Art for current
  Grease Pencil object") exists in 5.3.1, read from RNA, and was not
  run [S13920]. Line Art runs headless on 5.3.1 and renders in Cycles;
  its default radius is too thin for a small render (see
  [character-looks-toon-npr.md](character-looks-toon-npr.md)) [S755].

## Mixed 2D in a 3D set

- Place the 2D character as a Grease Pencil object in front of a
  3D set; real camera moves then give parallax, which flat compositing
  cannot [judgment].
- Keep the ground contact honest: a soft contact shadow made as a
  3D plane with a shadow-catcher material or a blurred ellipse layer
  [judgment].
- Light the set to match the drawn shading; a 3D key light that
  disagrees with the drawn shadows is the commonest tell.
- Use the compositor only for glow and grain (see
  [lens-and-finish-effects.md](../../lens-and-finish-effects.md)).

## Cost on the rented GPU

Drawn layers are the cheapest frames Blender renders: an example of 1
to 3 seconds a frame in EEVEE at 1080p [judgment]; the formula and
prices are in
[render-engines-and-cost.md](../../render-engines-and-cost.md). Line Art
repeats its occlusion work per modifier [S724]. Time three frames.

## FFmpeg finish

- Render with a transparent background (PNG with alpha), then
  place over a plate or generated background:
  `ffmpeg -i bg.mp4 -framerate 30 -i char/%05d.png
  -filter_complex "[0:v][1:v]overlay=shortest=1" out.mp4`
  Render the character at 30 new frames a second; fewer drawings held or
  repeated to reach the rate are never delivered (5ai).
- Paper grain and a slight edge wobble give hand-made feel:
  `noise=alls=4:allf=t` on the final, at low strength.
- Join and caption: see
  [tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Failure modes

- Lines vary in width between frames: Line Art on a camera with
  strong perspective; fix thickness by distance or redraw.
- Pops in cut-out: pivots not at joints.
- Colour drift: strokes with their own colours instead of materials.
- Slow renders: many Line Art modifiers [S724].

## Quality gate

Model sheet and palette saved; turnaround checked; mouths cover all
nine shapes; a three-frame timing; transparent-background render
laid over the real background and reviewed; no real person's
likeness and no copied character.
