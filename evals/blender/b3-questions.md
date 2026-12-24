# Questions: characters and animation (unit B3)

Technical questions on the character files; no hands-on task is set
(4gs). A third are at expert depth. Paths are under `skills/blender/`.

### Q-B3-01
Why is a human about 2 units tall when you match a Rigify meta-rig?
Expected answer: Rigify assumes 1 unit is 1 metre. Scale the geometry in
Object Mode and Apply Scale before positioning bones.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-02
Why must the meta-rig be kept after generating the rig?
Expected answer: Rigify regenerates from it and overwrites the rig, keeping
modifiers and constraints. Without it later fixes and version updates are
blocked. The rig itself works without the add-on.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-03
What is the difference between parenting to a bone and an Armature modifier?
Expected answer: Parenting to a bone moves the child as a whole and never
deforms it. The Armature modifier with vertex groups deforms the mesh.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-04
What does Automatic Weights do, and what can go wrong?
Expected answer: It assigns weights by distance from vertices to bones (bone
heat). Overlaps in complex rigs or bad meshes leave parts that do not follow;
paint weights by hand.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-05
Relative or absolute shape keys for visemes, and why keep values in 0 to 1?
Expected answer: Relative keys blend, so use them for visemes and expressions.
Values beyond 0 to 1 extrapolate and can invert the shape.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-06
Why finish topology before shape keys, and what does New Shape from Mix do?
Expected answer: A key stores positions of existing vertices only; vertices
cannot be added to a key afterwards. New Shape from Mix copies the visible
mix, so a complex pose can be split with a vertex group.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-07
Why is Voxel Remesh wrong for a character that will be animated?
Expected answer: It rebuilds a uniform grid whose edges do not follow the
form, so it deforms badly. It also ignores modifiers and shape keys.
File: `library/characters/character-modelling-retopo.md`

### Q-B3-08
How does Blender Studio avoid baking high to low for stylised characters?
Expected answer: The subdivided retopology captures the sculpted shapes;
detail comes from textures and procedural shaders.
File: `library/characters/character-modelling-retopo.md`

### Q-B3-09
On which object do you enable collision for cloth, and what must you do after
moving the cloth object?
Expected answer: On the collider (a mesh), not the cloth. Clear the cache
after moving or editing, then bake again.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-10
What does the Generate Hair Curves node need to work?
Expected answer: A surface with a Surface UV Map; the surface transforms must
match the modifier object.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-11
Which engine runs Principled Hair, and how is strand variation made?
Expected answer: Cycles only. Random Color and Random Roughness remap the
values by a percentage per strand.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-12
Which subsurface method for skin and what is its limit?
Expected answer: Random Walk (Skin), Cycles only. It adapts the radius from
the colour texture. Random Walk needs closed meshes without overlaps or holes.
File: `library/characters/character-looks-photoreal.md`

### Q-B3-13
Which engine has Shader to RGB, and what does it break?
Expected answer: EEVEE only. It breaks the PBR pipeline: AO, contact and soft
shadows and screen-space refraction become unpredictable, and upstream BSDFs
vanish for SSR and subsurface.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-14
Where does the Toon BSDF work, and what are its inputs?
Expected answer: Cycles only. Colour, Size (0 to 1 for 0 to 90 degrees) and
Smooth; component Diffuse or Glossy.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-15
What does the Line Art modifier require and what is its cost trap?
Expected answer: An active camera; it draws only what the camera sees. Each
modifier runs its own occlusion, so many modifiers multiply time.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-16
Name two Freestyle limits.
Expected answer: It is memory heavy because all mesh objects load at once, and
it supports only faced meshes.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-17
Which Rhubarb recognizer for Arabic, and why?
Expected answer: phonetic. pocketSphinx is for English; phonetic is for non-
English recordings.
File: `library/characters/character-lipsync.md`

### Q-B3-18
How many mouth shapes does Rhubarb use, and which is the rest shape?
Expected answer: Six basic (A to F) plus three extended (G, H, X). X is the
idle rest shape.
File: `library/characters/character-lipsync.md`

### Q-B3-19
What are MediaPipe world landmarks?
Expected answer: 33 3D keypoints per pose in metres with the midpoint of the
hips as origin, with visibility and presence scores.
File: `library/characters/character-mocap-retarget.md`

### Q-B3-20
What does FreeMoCap's AGPL-3.0 licence mean for the product?
Expected answer: Run it as a separate tool and keep only the data. Do not
embed its code in a product or service.
File: `library/characters/repos-b3.md`

### Q-B3-21
Why is OpenPose rejected?
Expected answer: Its licence allows academic or non-profit non-commercial
research use only.
File: `library/characters/repos-b3.md`

### Q-B3-22
Why may a GPL toon add-on still be used for client renders, and what stays
true?
Expected answer: Per 4gu the render is the client's work; the add-on code
keeps its licence. Run it as a tool; copy no code.
File: `library/characters/repos-b3.md`

### Q-B3-23
How do you halve the render cost of on-twos animation?
Expected answer: Render every second frame, then `ffmpeg -framerate 12 -i
%05d.png -r 24` repeats each frame once. Keep camera moves on ones.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-24
How do NLA tracks combine, and what does Tweak Mode do?
Expected answer: Strips on tracks work like layers; higher tracks take
precedence unless blended. Tweak Mode edits one action.
File: `library/characters/character-mocap-retarget.md`

### Q-B3-25
Depth: expert
The IK solver starts frame 1 with limbs lagging. Why and what do you do?
Expected answer: Simulation mode estimates target speed and takes a few frames
to reach the target. Use the default Animation mode or pre-roll the scene.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-26
Depth: expert
Why is Hair Dynamics Physics not the default for a mascot with swaying hair?
Expected answer: Physics (XPBD thin rods) is marked experimental. Default to
Animation mode plus bone-driven sway; bake physics only for long falls of
hair.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-27
Depth: expert
You instance a walker with Instance on Points. What goes wrong?
Expected answer: All instances of one evaluated object show its pose at
the current frame, so they move in step (tested: three instances sat at
the same animated position). Use linked duplicates with offset NLA
strips, or one baked mesh cache per variant.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-28
Depth: expert
Ears render black with Random Walk skin. Why, and what else must hold?
Expected answer: Random Walk uses volumetric scattering, so overlapping faces
or holes break it; give ears thickness and close the mesh. Subsurface weight
should be 0 or 1.
File: `library/characters/character-looks-photoreal.md`

### Q-B3-29
Depth: expert
A toon character with SSS skin goes dark in EEVEE. Why?
Expected answer: Under Shader to RGB the upstream BSDF is invisible to
subsurface scattering (and SSR). Use a toon ramp for skin, not SSS.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-30
Depth: expert
Explain how to keep Line Art cost down for a scene with three styles.
Expected answer: Each modifier does its own occlusion; use the cache option on
later modifiers (some settings become unavailable), limit sources to
collections, and bake lines for long shots.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-31
Depth: expert
Cost a 20 s film, 24 fps, 45 s a frame on an L40S at USD 1.09 an hour, with
the 20 per cent allowance, in AED.
Expected answer: 480 frames x 45 s = 21,600 s = 6.0 h; USD 6.54; plus 20 per
cent USD 7.85; times 3.6725 is 28.8, so AED 29 rounded up.
File: `library/characters/playbook-char-crowd-mocap.md`

### Q-B3-32
Depth: expert
Decide the lip sync route for a 25-second Arabic hero line.
Expected answer: Rhubarb phonetic is generic; derive cues from alignment
character timings with a letter-to-shape table, then check closed-lip and
vowel frames against the cue times; no native reader is used.
File: `library/characters/character-lipsync.md`

### Q-B3-33
Depth: expert
Describe a headless retarget without an add-on and two traps.
Expected answer: Copy Rotation per bone from source to target, root by leg-
length ratio, bake with bpy.ops.nla.bake (visual keying, clear constraints).
Traps: foot sliding from proportions; rest pose mismatch twisting arms.
File: `library/characters/character-mocap-retarget.md`

### Q-B3-34
Depth: expert
How do you simulate a long flowing hem without exposing the body? (No
Emirati dress on a generated person.)
Expected answer: Pin the upper half through a vertex group, simulate the lower
half, keep a body-fitted inner layer weighted to the rig, pre-roll 20 to 40
frames and bake.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-35
Depth: expert
The scene is 25 fps but cues were keyed for 24. What is the symptom and fix?
Expected answer: Slow-motion drift of the mouth against the voice. Frames are
round(t x fps); regenerate with --fps 25; the job also refuses a mismatch.
File: `library/characters/character-lipsync.md`

### Q-B3-36
Depth: expert
What does regenerating a Rigify rig keep, and what must be visible?
Expected answer: It overwrites the rig but keeps modifiers and constraints
and, where possible, generated features. Rig and meta-rig must both be visible
or it aborts.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-37
Depth: expert
A Freestyle render from a script draws nothing and logs "strokes set empty".
Why?
Expected answer: A scene built from factory settings with use_empty has a line
set with no line style. Assign bpy.data.linestyles.new() to lineset.linestyle;
then the outline draws.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-38
Depth: expert
nla.bake returns FINISHED but the target has no animation. What was missed?
Expected answer: only_selected defaults to True and no bone was selected. Pass
only_selected=False, with visual_keying=True, clear_constraints=True and
bake_types={'POSE'}.
File: `library/characters/character-mocap-retarget.md`

### Q-B3-39
Depth: expert
Your Line Art contour is invisible in a 320 x 180 test but fine at 1080p. Why,
and what do you check?
Expected answer: The modifier radius defaults to 0.0025, a hairline at small
sizes (0.03 drew a clear contour). Test at the delivery size and set the
radius from it.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-40
Depth: expert
An inverted-hull outline shows nothing with Solidify offset 1. What is wrong?
Expected answer: Flip Normals was off, which put the shell inside the body.
Offset 1, thickness positive and Flip Normals on put it outside with inward
normals; the shader shows emission where Backfacing is 0 and transparent where
it is 1.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-41
Depth: expert
How do you generate hair on a mesh from a script on 5.3.1, and how do you set
its density?

Expected answer: Append Generate Hair Curves from the bundled
procedural_hair_node_assets.blend, make a hair_curves object with surface and
surface_uv_map set, add a NODES modifier with that group, and set inputs
through modifier.properties.inputs[identifier]['value']; item assignment
raises a TypeError. Density is per square metre.
File: `library/characters/character-hair-cloth-crowds.md`

