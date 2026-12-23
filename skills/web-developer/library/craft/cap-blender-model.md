# Script real product models in Blender (bpy), headless

Verified: 2026-12-14

When you need X, read from the line of Y: the code is under "Code
pattern"; the numbers are under "Tuned values"; what went wrong is
under "Pitfalls". The export side is in `cap-blender-export.md`.

**Objects are never drawn in code.** A thing a visitor would name
is a generated picture or film, the client's own picture, or a 3D model
that is generated, scanned or supplied. Ask the picture seat for it.
The `blender-products-starter` is refused and no product is modelled
by script for a client. Use this page only to finish, light and check
a supplied model.

## Technique

Model each product as code. Revolve a (radius, height) profile for
round objects, extrude a rounded outline for slabs, give every part
a bevel and one subdivision level, apply the modifiers, and attach a
Principled PBR material. Textures (label, app screen, fabric weave)
are drawn by script, so there is no asset to license. One script per
product, one `build.py` to run it, one .blend and one GLB out.
Scripts: `templates/blender-products-starter/blender/` (copy with
`site_workspace` act `seed`, run through `media_render`).

## Who uses it

Apple's Siri page has no canvas: its hero phone is pre-rendered
layers, a 10 KB hardware png, a screen jpg and card jpgs of 20 to
39 KB each [S39340]. Stripe Press loads one lit book as a Draco glTF
with KTX2 textures on a single canvas [S39341]. Both show real,
lit, photographic objects, not primitives. This recipe copies the intent,
not the code or the art.

## Setup

`pip install bpy` gives Blender 5.3.1 as a module, headless, with
Cycles on CPU and the glTF exporter included [S39342]. It is GPL-3.0:
run it as a build tool, never ship it. Pillow and numpy draw the
textures. Four CPU cores render a 2048 px still in 3 to 4 minutes
(see `cap-blender-export.md`).

## Code pattern

```python
def lathe(name, profile, steps=64):     # round objects
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0.0, z)) for r, z in profile]
    es = [bm.edges.new(p) for p in zip(vs, vs[1:])]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0),
                   axis=(0, 0, 1), angle=2 * math.pi, steps=steps)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    return from_bmesh(name, bm)

def finish(obj, mat, bevel=0.0, subsurf=0):   # bevel, subdivide, apply
    ...modifiers.new("Bevel", "BEVEL"); .new("Sub", "SUBSURF")
    for mod in list(obj.modifiers): bpy.ops.object.modifier_apply(...)
    bpy.ops.object.shade_smooth()
```

Glass is a closed shell: outer wall up, lip, inner wall down, one
profile (`bottle.py: shell_profile`). The liquid is a second lathe
inside it. A slab is a rounded-rectangle outline, one face, extruded
(`phone.py: slab`). Round parts get cylinder UVs (u = angle, v =
height); the label gets its own arc UVs; the screen gets planar UVs
(`common.py`, `bottle.py`, `phone.py`).

Materials, as Principled sockets: glass `Transmission Weight` 1,
`IOR` 1.5, roughness 0.03; metal `Metallic` 1 with roughness 0.3 to
0.4; fabric `Sheen Weight` 0.6 plus a tangent-space normal map;
screen colour in `Emission Color`, base colour black.

## Tuned values

- Sizes in metres, real: bottle 0.22 high, lantern 0.19, phone
  0.1475 x 0.0715 x 0.0078. The viewer rescales; the poster render
  needs real scale for depth of field and light falloff.
- Bevel 0.0006 to 0.0008 m on metal and glass edges (3 segments,
  angle limit 40 degrees); 0.0003 on lens rims. The bevel is what
  catches the highlight line on the rim [judgment, not A/B tested].
- One subdivision level on lathes of 64 to 96 steps. Faces:
  bottle 13,554, lantern 10,808, phone 3,058.
- Label wraps 130 degrees, not 300: the first build wrapped 300 and
  the word mark was cut off at both edges of the visible 90 degrees.
- Fabric: weave tile 512 px, 48 cells, UV tiled 8 x 3 round the shade;
  normal strength 0.8; shade solidified 1.6 mm.
- Screen: a 585 x 1266 px texture reads sharply at hero size on the
  poster still and in the viewer [judgment].
- Emission: lantern core 7 (blinding in a web tone map), shade 2.4
  in Cycles. On the web pull the shade to `emissiveIntensity` 0.45
  after load (`viewer.js: TUNE`).

## Failure it prevents

Primitive "product" scenes: a cylinder with a label, a box with a
texture. Edges without bevels, glass without a wall thickness, and
screens that are a flat colour all read as placeholders next to
the references.

## Phone version and reduced motion

The same script feeds the poster path: a Cycles still of each product
at 2048 x 1280 is the poster for the `poster` tier (no WebGL, or
reduced motion), as on the Apple page [S39340]. Phones that do run
WebGL load the same compressed GLB; face counts are low enough
(3 to 14 thousand per product) to need no second model.

## Pitfalls

- `primitive_*_add(location=...)` stores the location on the object.
  Rotating the object about its own origin then moves the geometry
  somewhere else. Bake with `transform_apply(location=True)` first,
  rotate, then apply the rotation (this put a lens in the middle of
  the phone screen).
- Scaling a rotated torus scales its local axes: squash the ring on
  local Y, not Z.
- Emission is physical in Cycles; the same value washes out the web
  tone map. Tune per material after load, do not edit the GLB.
- A label wrapped by UV must set its seam yourself; `atan2` wraps at
  the back, so shift angles past the seam by one turn.
- Three's `MeshPhysicalMaterial` transmission shows no refraction
  detail of the liquid in a bottle; the poster render carries that.
- Fictional marks only: the label and screen use an invented name.

## Sources

[S39340] Apple Siri page. [S39341] Stripe Press. [S39342] bpy.
