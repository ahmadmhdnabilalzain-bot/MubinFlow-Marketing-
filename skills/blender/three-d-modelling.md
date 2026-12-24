# 3D modelling: product shapes, bevels, modifiers

Verified: 2026-12-10 (bpy 5.3.1, run headless on Linux, 4 CPU cores);
modifier pages of the Blender 5.3 manual re-read 2026-12-14 [S19000]
to [S19004].

Read for: building a bottle, can, jar, box or other product shape in a
script, giving it edges that catch light, and checking it before a
render. Materials are in three-d-materials.md, light and camera in
three-d-lighting-camera.md. The brand sheet and reference photo come
first: see three-d-marketing.md.

Client pieces: the object comes from a generated, scanned or supplied
model (SKILL.md principle 12, `LEDGER.md` 5bd). Shapes built by script
here are for tests and camera plans only.

## Choose how to build the shape

- **Round products (bottle, can, jar, cap, glass)**: lathe a profile.
  Write the profile as (radius, height) pairs in metres and spin it in
  48 steps. One profile gives a clean quad mesh and exact dimensions;
  a sculpted or boolean-built bottle does not. [judgment]
- **Boxes, cartons, tubes**: a cube or plane scaled to the real size,
  then bevel; a carton's folds are a bevel plus a material, not
  geometry.
- **Anything organic or branded in a shape the brand owns** (a
  moulded bottle): request the maker's CAD file; remodelling by eye
  gets the silhouette wrong and the client sees it first. [judgment]
- Work in metres with scale 1 and the origin at the base of the
  product. Apply no object scale to a product; scale a cutter or a
  prop, never the hero.

## Script: a lathed bottle with bevel, subdivision and a label recess

Result when run: 290 source vertices became 3,554 after the modifiers;
size 69.5 x 69.5 x 225.0 mm; 0 non-manifold edges [S40]. The profile
is 70 mm wide, so the modifiers shrank it by 0.5 mm: Catmull-Clark
subdivision pulls corners inwards, so compare the evaluated size to
the sheet with a 1 mm tolerance, not zero [S40][judgment].

```python
import bpy, bmesh, math
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
# profile (radius, height) in metres: a 225 mm bottle, lathed in 48 steps
prof = [(0, 0), (.032, 0), (.035, .01), (.035, .16), (.03, .19),
        (.013, .205), (.013, .225), (0, .225)]
SEG = 48
bm = bmesh.new()
rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / SEG),
                        r * math.sin(2 * math.pi * i / SEG), z))
          for i in range(SEG)] for r, z in prof]
for a, b in zip(rings, rings[1:]):
    for i in range(SEG):
        j = (i + 1) % SEG
        try:
            bm.faces.new((a[i], a[j], b[j], b[i]))
        except ValueError:      # the apex ring collapses: skip repeats
            pass
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('bottle')
bm.to_mesh(me)
bm.free()
ob = bpy.data.objects.new('bottle', me)
sc.collection.objects.link(ob)
for p in me.polygons:
    p.use_smooth = True
# modifiers, in this order: bevel, then subdivision
bv = ob.modifiers.new('Bevel', 'BEVEL')
bv.width, bv.segments = 0.0004, 3            # 0.4 mm edge catch-light
bv.limit_method, bv.angle_limit = 'ANGLE', math.radians(30)
ss = ob.modifiers.new('Subsurf', 'SUBSURF')
ss.levels, ss.render_levels = 1, 2
# a recess for the label: boolean difference with a cutter
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1)
cm = bpy.data.meshes.new('cutter')
bm.to_mesh(cm)
bm.free()
cut = bpy.data.objects.new('cutter', cm)
cut.scale, cut.location = (.08, .001, .06), (0, -.0355, .08)
sc.collection.objects.link(cut)
cut.hide_render = True
bo = ob.modifiers.new('Recess', 'BOOLEAN')
bo.object, bo.operation, bo.solver = cut, 'DIFFERENCE', 'EXACT'
# measure the evaluated result, not the source mesh
ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
m2 = ev.to_mesh()
bm = bmesh.new()
bm.from_mesh(m2)
bad = sum(1 for e in bm.edges if not e.is_manifold)
print('source verts', len(me.vertices), 'evaluated', len(m2.vertices))
print('dims mm', tuple(round(d * 1000, 1) for d in ob.dimensions))
print('non-manifold edges', bad)
bm.free()
ev.to_mesh_clear()
```

What to copy from it:
- Build with `bmesh` and write to a mesh once; no operator, no
  window context (headless-troubleshooting.md).
- Measure the evaluated object (`evaluated_get`, `to_mesh`) because
  modifiers change size and count; call `to_mesh_clear()` afterwards,
  and read any count before it, since the mesh is invalid after [S40].
- `bpy.types.Modifier` lists 'BEVEL', 'SUBSURF', 'BOOLEAN', 'ARRAY',
  'MIRROR', 'SOLIDIFY', 'WELD', 'WEIGHTED_NORMAL' among its types
  [S40].

## Bevels

- A bevel modifier on 5.3.1 starts with width 0.1 m, one segment and
  limit method Angle at 30 degrees [S40]. Set width in metres: 0.0004
  is 0.4 mm. The manual defines Width Type (offset, width, depth,
  percent) and limit methods (none, angle, weight, vertex group)
  [S43]; read again on 2026-12-14 it also lists Absolute (the
  exact distance along the neighbouring edges, which differs from
  Offset when the edges meet at other than a right angle), and Weight reads
  any attribute on the mesh, including one an earlier modifier made
  [S19000].
- Width and miters: with more than one segment, the Shape slider
  runs from concave to convex and does nothing at one segment; inner
  and outer miters are Sharp, Patch or Arc, and Patch behaves as Arc
  on an inner miter [S19000].
- Width rule: 0.2 to 0.5 mm on a hand-held product; 1 to 3 mm on
  moulded plastic corners and carton edges. [judgment]
- The bevel must reach one pixel at the render size. Pixel size on
  the subject is subject height in metres divided by pixels tall:
  a 225 mm bottle filling 1,080 pixels is 0.21 mm a pixel, so a 0.4 mm
  bevel spans about two pixels and shows as a bright edge line;
  at 360 pixels tall it is 0.63 mm a pixel and the same bevel
  disappears. Scale the bevel up for small renders. [judgment]
- Three segments with smooth shading give a round highlight; one
  segment gives a chamfer that shows as a flat strip. [judgment]
- Put the bevel before the subdivision modifier. Subdivision after a
  bevel keeps the edge tight; subdivision first rounds the whole
  edge and the bevel then does nothing visible. [judgment]

## Modifiers a product job uses

- **Subdivision** (levels viewport 1, render 2 by default [S40]):
  smooth curved packaging; keep render level at 2 or 3. Level 4 on a
  lathed bottle multiplies vertices sixteen times with no visible gain
  at 1080p. [judgment] The manual warns that higher levels cost
  system and video memory and can hang Blender, and not to set the
  viewport level above the render level [S19001]. Use Limit Surface
  off for speed; Quality lowers cost when it is on [S19001].
- **Solidify**: give glass a wall (a negative thickness grows inwards).
  Glass without thickness refracts wrongly in Cycles and leaks light in
  EEVEE [S25][judgment]. Thickness uses local coordinates, so an
  object with non-uniform scale gets uneven walls: apply the scale
  first. Simple mode has Even Thickness for sharp corners; Complex
  mode has Fixed, Even and Constraints solvers [S19003].
- **Boolean**: solvers on 5.3.1 are FLOAT, EXACT and MANIFOLD [S40].
  The manual: Float is fast but lacks support for overlapping
  geometry and cannot Intersect; Exact has full support and the best
  results; Manifold is usually fastest but fails on a mesh that is
  not closed. Exact has Self Intersection and Hole Tolerant options
  at a cost in time [S19002]. Use EXACT for a recess or a window cut;
  check non-manifold edges after, as in the script. Hide the cutter
  from the render.
- **Array and Mirror**: repeat a rib, a vent or a half-profile; set
  the array offset relative to the object size, not a fixed number.
- **Weld**: merges vertices closer than a distance; use it when a
  script builds rings that meet at a seam. Mode All merges loose
  parts too; Connected leaves separate parts alone [S19004].

## Which build fits

- **Lathe** fits a round product with a known profile; **box and
  bevel** fits cartons and tubes; **client CAD** fits a moulded or
  trademarked shape. Say which in the job note and why the near
  ones do not fit (LEDGER 4gx). Lathe and box builds are for tests and
  camera plans; a client piece takes a supplied, scanned or generated
  model (5bd).
- **Boolean solver**: Exact for one-off cuts on a closed or messy
  mesh; Manifold when the mesh is closed and the cut repeats many
  times; Float only for a quick preview [S19002][judgment].
- **Solidify mode**: Simple for a clean closed shell; Complex when
  the shell has sharp or non-manifold corners [S19003].
- **Subdivision or a denser lathe**: raise lathe steps when the
  silhouette is faceted; use Subdivision when the surface is
  smooth but the profile is coarse. [judgment]

## Failure modes

- **Black or patchy faces**: normals face inwards after a lathe or a
  boolean. Call `recalc_face_normals` on the bmesh before writing it.
- **Faceted curve**: smooth shading is off; set `use_smooth` on every
  polygon, as the script does.
- **Pinched top on a lathe**: the apex ring collapses to a point;
  remove doubles after building (done in the script).
- **A boolean that returns an empty or spiky mesh**: cutter
  intersects an open mesh; close the mesh and use EXACT.
- **Size off the sheet**: modifiers or scale changed it; compare
  `object.dimensions` after evaluating, against the sheet in
  millimetres.
- **Slow viewport-free runs**: a render subdivision level raised to
  5 on a high-poly import; cap levels, merge duplicates.

## Checks the agent can run

- Evaluated dimensions within 1 mm of the brand sheet.
- Zero non-manifold edges on a solid that will be refracted.
- Bevel width of at least one pixel at the render size.
- Silhouette against the reference photo: a blind model viewer
  confirms (`viewer-or-check`).

A client's product is shown as it is, never altered to imply a claim
(see [compliance](../compliance/SKILL.md)).
