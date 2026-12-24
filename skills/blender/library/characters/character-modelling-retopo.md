# Characters: getting a body that can deform

Read: 2026-12-13 from the Blender 5.3 manual and Blender Studio write-ups;
read again in full 2026-12-14 (manual pages S701, S706, S708, S712, S713,
the MPFB licence file S730 and the Rex page S736 re-read; the script below
re-run on bpy 5.3.1 and reproduced 960 triangles). Steps marked [S755]
were run with the bpy 5.3.1 module; steps marked [unverified] were not
run. S735 and S759 are Blender Studio blog pages (production habits, not
settings).

Read for: making or sourcing an invented character (mascot, guide,
crowd member) whose mesh will bend cleanly under a rig. Rigging is in
[character-rigging-skinning.md](character-rigging-skinning.md); the
look in [character-looks-photoreal.md](character-looks-photoreal.md)
and [character-looks-toon-npr.md](character-looks-toon-npr.md). Only
invented characters: no real person's likeness, no real brand's
character.

A client piece's body comes from a generated, scanned or supplied
model (`LEDGER.md` 5bd): where this file says sculpt, it means shaping
and cleaning that model, never building a body by script.

## Choosing

- A hero or mascot that bends on screen: fits sculpt then retopologise; does
  not fit MPFB, because it is generic and not ours; a Skin blockout, because
  it is rough.
- Many ordinary adults in a scene: fits the MPFB base human; does not fit a
  sculpt per person, because the cost multiplies.
- A character that only stands in a still: fits sculpt and remesh, no
  retopology; does not fit a full retopology, because nothing bends.
- A layout or pose test: fits a Skin-modifier blockout; does not fit any final
  route, because it is slower than the test needs.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Sculpt, then retopologise.** Decision rule: pick it for any body that
  bends on screen. Starting point: sculpt, then retopologise on the sculpt,
  subdivide at render. Depart when: the body never moves, so remesh and
  render. Trap: a voxel remesh used as the final mesh [S712].
- **MPFB base human.** Decision rule: pick it when many different people are
  needed. Starting point: the CC0 base mesh with its clothes and rig [S730].
  Depart when: a hero that must be unique. Trap: topology edited after rigging
  breaks shape keys [S708].
- **Skin-modifier blockout.** Decision rule: pick it to test a pose or a
  layout fast. Starting point: layout only. Depart when: never for a final
  body. Trap: a blockout slipping into the film.
- **Borrowed studio rig.** Decision rule: pick it to study or to start fast.
  Starting point: test it on 5.3 first [S736]. Depart when: the rig UI fails
  or the credit cannot be given. Trap: a rig made for an older Blender [S736].

## Pick the route

Decision rule: choose by how much the character must act, not by how
it looks in a still.

- Realistic adult, many variants: MPFB base human with its CC0
  assets; the licence file splits the code (GPLv3) from the bundled
  assets (CC0 1.0) and says the output, renderings included, is the
  user's own [S730]. Starting point for human extras and crowds.
- Stylised hero or mascot: sculpt, then retopologise on the sculpt
  [S735]. Starting point for any hero.
- Blockout in minutes: Skin modifier on an edge skeleton, then
  subdivide [judgment]. Layout only.
- Talking head, no body: head and shoulders with shape keys only.
  Starting point for presenter shots.
- Free ready rig: a CC-BY studio rig [S736], with credit. Study it
  first.

- Depart from the default when the shot never moves the body: a
  static hero in a packshot needs no retopology; sculpt, remesh and
  render (see [three-d-modelling.md](../../three-d-modelling.md)).
- Trap: a rig built for an older Blender. The Rex rig is CC-BY, was
  published 12 November 2021 for Blender 3.1, and its page now says it
  "currently requires Blender 3.3-3.6, and may break on lower or higher
  versions" (read 2026-12-14) [S736]. Open it headless on 5.3 and test
  every control before it goes in a brief.

## Concept in 3D, then fix the line-up

- Blender Studio designs characters in 3D, not in 2D first, and puts
  early shading, rigging and animation tests on rough sculpts so
  problems show at once [S735].
- Compare every character side by side. Any time effort went to one
  character the whole line-up suffered [S735]. For a brand family
  (a mascot and three friends), render all four in one frame each
  review.
- Give the sculpt a subtle expression that fits the character [S735].

## Sculpt to production mesh

- Sculpt at any density with Voxel Remesh or Dyntopo to get shape;
  the studio does a quick retopology once shapes are approved [S735].
- Voxel remesh gives a uniform grid; it is not for a mesh that will
  deform, because the edges do not follow the flow of the form
  [S712]. Remesh also ignores modifiers and shape keys, and fails on
  a Multiresolution object [S712].
- The Remesh modifier returns quads in Blocks, Smooth, Sharp or
  Voxel modes [S713]; use it for stand-ins and collision proxies,
  not the final deforming mesh [judgment].
- Retopologise with the sculpt as a snapping target (Shrinkwrap
  modifier or face snapping) [S735][judgment]. Then add Subdivision
  with Multires or at render time.
- The studio does not usually bake high to low. The subdivided
  retopology captures the sculpted shapes; detail comes from
  textures and procedural shaders [S735]. Starting point: no normal bake
  for stylised work. Depart when a game-style real-time export is
  asked for.

## Topology that deforms

Rules the best riggers ask for [judgment]:
1. Quads, with edge loops that circle the eyes and the mouth, and
   run around shoulders, elbows, knees and wrists.
2. Put poles (vertices with 3 or 5 edges) in flat areas, never on a
   joint or on the lips.
3. Two or three loops across each bending joint; one loop only if
   the joint never bends past about 60 degrees.
4. Enough loops where the mouth opens for a smile, a pucker and a
   wide A shape; thin lips need extra loops.
5. A relaxed pose: arms about 45 degrees down (A-pose) or T-pose,
   fingers slightly curled, knees and elbows with a slight bend so
   Rigify can read their direction [S701].
6. Separate objects (eyes, teeth, tongue, clothing) are cleaner than
   fused geometry; with Rigify's legacy face, eyes and teeth bind by
   Child Of, not weights [S701].
7. UVs and normals before rigging; a topology change after shape
   keys breaks them [S708].

- Mark Seam edges along the sculpted strokes to guide retopology of
  hair shapes [S759].

## Scale, units and cleanup

- Rigify assumes 1 unit is 1 metre, so a human is about 2 units
  tall. Scale the geometry in Object Mode first, then Apply Scale
  [S701].
- Apply scale and rotation on every body part; unit scale 1.0.
- Check for loose vertices, doubles and non-manifold edges before
  skinning. The manual says automatic weights, which use the bone-heat
  method, can often lead to armatures that do not deform the child
  well [S706]; it does not name these causes, so they are [judgment].
  Run 2026-12-14 on 5.3.1: a closed box and a box with an inner copy
  and a deleted face both took automatic weights without an error
  (16 weighted vertices per bone on the copy), so the check is a
  habit, not a proven failure.

```python
# Run on bpy 5.3.1. Report the facts a rigger needs.
import bpy, bmesh
for ob in bpy.context.scene.objects:
    if ob.type != 'MESH':
        continue
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    tris = sum(len(f.verts) - 2 for f in bm.faces)
    bad = [e for e in bm.edges if not e.is_manifold]
    print(ob.name, 'tris', tris, 'open edges', len(bad),
          'scale', tuple(round(v, 3) for v in ob.scale))
    bm.free()
```

Result [S755]: a UV sphere reported 960 triangles, 0 open edges and
scale (1, 1, 1).

## Characters for a UAE audience

All of this is [judgment]; the client's own guidance wins.
- No generated character wears a kandura, ghutra and agal, or an
  Emirati abaya and shayla, or is presented as Emirati. Use business
  or uniform wear. Long garments take the cloth treatment in
  [character-hair-cloth-crowds.md](character-hair-cloth-crowds.md).
- Keep a modest, friendly default for mascots and guides; ask the
  client before showing hair, arms or legs in a way their audience
  may not expect.
- Show a range of skin tones and ages across a family of characters,
  and check the lighting on each (see
  [character-looks-photoreal.md](character-looks-photoreal.md)).
- Arabic text on a character's clothing or props goes through the
  shaped-text route in [three-d-arabic-text.md](../../three-d-arabic-text.md).
- Settings from the UAE (a majlis, a souq, a mall atrium, a villa
  street) come from the client's own photographs, never from another
  country's reference.
- No real person, no religious figure, and no national symbol used as
  a joke.

## Cost on the rented GPU

Cost is frames x seconds per frame / 3,600 x the card price, with 20
per cent added, as in
[render-engines-and-cost.md](../../render-engines-and-cost.md). Character
cost drivers [judgment]:
- Triangles matter little to Cycles on a 24 GB card; textures and
  hair do. A hero at 200,000 triangles after subdivision renders much
  like one at 50,000 once the BVH is built.
- Modifiers that re-evaluate each frame (subdivision on a rig,
  cloth) cost CPU time before the GPU starts; bake them (see
  [character-hair-cloth-crowds.md](character-hair-cloth-crowds.md)).
- Time three frames: a closeup, a wide, and the one with the most
  hair, then budget on the slowest.

## FFmpeg finish

A character film leaves Blender as an image sequence (EXR or PNG),
never straight to H.264, so a fix to one frame re-renders one frame.
Join, grade and encode as in
[tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md).

## Failure modes

- Candy-wrapper twist at the wrist: too few loops; add two.
- Pinched knee or elbow: one loop only, or a pole on the joint.
- Shape key slip: topology edited after keys were made [S708].
- Rig fails on import: the add-on or UI script was built for an
  older Blender [S736].

## Quality gate

Before rigging: tri count and open-edge report saved; scale applied;
a pose test of arms up, knees up and mouth open on the unrigged
sculpt reviewed beside the line-up; licence of every borrowed asset
written in the job note.
