# Materials and shader nodes: PBR, glass, metal, labels

Verified: 2026-12-10 (bpy 5.3.1, run headless; Cycles on the CPU, and
EEVEE on a software rasteriser).

Read for: building the surfaces of a product shot in a script: the
Principled BSDF inputs on 5.3.1, recipes for plastic, glass, metal
and a printed label, and a check that the render still shows the
brand colour. Shapes are in three-d-modelling.md; light in
three-d-lighting-camera.md; colour management in colour-ocio-aces.md.

Fits: building the surfaces of a product shot in a script: Principled BSDF
inputs, plastic, glass, metal and a printed label.

Not for: shapes (three-d-modelling.md) or light, which have their own files.

## The Principled BSDF on 5.3.1

Input names, read from a new material [S40]: Base Color, Metallic,
Roughness, IOR, Alpha, Thin Wall, Normal, Weight, Diffuse Roughness,
Subsurface Weight, Subsurface Radius, Subsurface Scale, Subsurface
IOR, Subsurface Anisotropy, Specular IOR Level, Specular Tint,
Anisotropic, Anisotropic Rotation, Tangent, Transmission Weight,
Transmission Dispersion Scale, Transmission Dispersion Abbe Number,
Coat Weight, Coat Roughness, Coat IOR, Coat Tint, Coat Normal, Sheen
Weight, Sheen Roughness, Sheen Tint, Emission Color, Emission
Strength, Thin Film Thickness, Thin Film IOR.

- Distribution choices: GGX and MULTI_GGX; subsurface methods:
  BURLEY, RANDOM_WALK, RANDOM_WALK_SKIN, RANDOM_WALK_LEGACY [S40].
- Dispersion (Scale and Abbe Number) is Cycles only [S42]. A
  film that must show it renders in Cycles (render-engines-and-cost.md).
- The manual describes the stack: base layers (diffuse, metal,
  transmission, specular), an optional thin film above them, a coat
  above that, then sheen; emission sits under coat and sheen [S42].
- `Material.use_nodes` still works but warns that it is removed in 6.0
  [S40]. Access the node tree through `material.node_tree` after it.
- EEVEE material properties on 5.3.1: `surface_render_method`,
  `use_raytrace_refraction`, `use_screen_refraction`,
  `refraction_depth`, `use_transparent_shadow`,
  `use_thickness_from_shadow` [S40].
- A new world is grey (colour 0.05), not white; set the Background
  colour explicitly in any test that measures a colour [S40].

## Recipes

Values are starting points; set each from the reference photo and the
brand sheet, not from taste. [judgment]

- **Matte plastic or card**: Metallic 0, Roughness 0.4 to 0.6,
  Specular IOR Level 0.5 (the default). Add a faint roughness
  variation from a noise texture to remove the plastic look.
- **Gloss plastic**: Roughness 0.1 to 0.2 and a Coat Weight of 1 with
  Coat Roughness 0.03 for lacquered packaging.
- **Glass**: Transmission Weight 1, Roughness 0.0 to 0.05, IOR 1.5
  for glass (crown glass 1.50 to 1.54, water 1.333, read 2026-12-14
  [S13931]). The wall must have
  thickness (a solidify modifier, three-d-modelling.md). Cycles
  handles it; EEVEE models one refraction event only [S25].
- **Metal**: Metallic 1, Base Color set to the metal's colour (gold
  about 0.95, 0.75, 0.30 in linear terms as used in the script),
  Roughness 0.1 for polish and 0.25 to 0.4 for brushed or satin. For
  brushed metal use Anisotropic 0.5 to 0.8 [S40][judgment].
- **Printed label**: an image texture into Base Color, Roughness
  0.4 to 0.6, Specular IOR Level lower than the body. Use a 2048 px
  map for a label read at 100%; set the image colour space to sRGB for
  artwork and Non-Color for roughness or bump maps. [judgment]
- **Liquid in a clear bottle**: the liquid part of the supplied or
  generated model (never built by script, 5bd) sits a hair inside the
  glass with its own IOR (1.33 for water-like) and no gap, so rays
  pass glass to liquid to glass. A gap draws a bright air line.
  [judgment]

## Script: the swatch, and a brand-colour check

Result when run: with the label's specular left on, the render of a
(200, 30, 40) label read (202, 65, 70); with specular set to 0 it read
exactly (200, 30, 40) [S40]. EEVEE on a software rasteriser read
(202, 62, 67) and (199, 29, 39): within 3 steps of Cycles [S40]. The
lift on the green and blue channels is the white surroundings
reflecting off the lacquer, not an error.

```python
import bpy, bmesh, os, sys, struct, zlib
out = sys.argv[-1]
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine, sc.cycles.device = 'CYCLES', 'CPU'
sc.cycles.samples, sc.cycles.use_denoising = 32, False
sc.render.resolution_x, sc.render.resolution_y = 400, 400
sc.render.use_compositing = False
sc.view_settings.view_transform = 'Standard'    # so pixels = sRGB values

def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
BRAND = (200, 30, 40)                            # from the brand sheet
lin = [srgb_to_lin(v / 255) for v in BRAND] + [1.0]

def mat(name, **inputs):
    m = bpy.data.materials.new(name)
    m.use_nodes = True                           # deprecated, works in 5.3
    p = m.node_tree.nodes['Principled BSDF']
    for k, v in inputs.items():
        p.inputs[k].default_value = v
    return m

def cylinder(name, r, h, z, material):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=64,
                          radius1=r, radius2=r, depth=h)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    ob.location.z = z
    sc.collection.objects.link(ob)
    return ob

glass = mat('glass', **{'Transmission Weight': 1, 'Roughness': .02,
                        'IOR': 1.5, 'Base Color': (.8, 1, .9, 1)})
metal = mat('gold', Metallic=1, Roughness=.25,
            **{'Base Color': (.95, .75, .3, 1)})
label = mat('label', Roughness=.5, **{'Base Color': lin})
cylinder('body', .035, .16, .08, glass)
cylinder('label', .0355, .06, .08, label)
cylinder('cap', .015, .03, .175, metal)

w = bpy.data.worlds.new('w')                     # white, even world light
w.use_nodes = True
sc.world = w
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (1, 1, 1, 1)   # new worlds are grey
bg.inputs['Strength'].default_value = 1
cd = bpy.data.cameras.new('cam')
cd.lens = 100
cam = bpy.data.objects.new('cam', cd)
cam.location, cam.rotation_euler = (0, -1.2, .1), (1.5708, 0, 0)
sc.collection.objects.link(cam)
sc.camera = cam

def label_pixel(tag):
    sc.render.filepath = os.path.join(out, tag + '.png')
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(sc.render.filepath)
    img.colorspace_settings.name = 'Non-Color'   # read encoded values
    w_, h_ = img.size
    i = (int(h_ * .45) * w_ + w_ // 2) * 4       # middle of the label
    return tuple(round(img.pixels[i + k] * 255) for k in range(3))

def report(tag, got):
    print(tag, 'brand', BRAND, 'render', got,
          'max delta', max(abs(a - b) for a, b in zip(BRAND, got)))

report('as built  ', label_pixel('swatch'))
lp = label.node_tree.nodes['Principled BSDF']
lp.inputs['Specular IOR Level'].default_value = 0    # colour check only
report('spec off  ', label_pixel('swatch_check'))
```

What to copy from it:
- Measure colour with the Standard view transform and a pixel read
  back as Non-Color, so the number is the sRGB value in the file.
- Judge the **albedo** with specular off, and judge the finished frame
  with it on; a dark brand colour looks washed out under gloss, and
  that is physics, so tell the client rather than raising Base Color.
- Convert the sheet's sRGB number to linear before setting Base
  Color; entering 200/255 as a linear value makes it too bright
  [S40].
- Final looks use Khronos PBR Neutral for brand colour fidelity
  (colour-ocio-aces.md, three-d-marketing.md).

## Failure modes

- **Render is far darker than the sheet**: the world is still the
  default grey, or the view transform is not Standard in the test.
- **Glass looks like a pale flat tube**: a plain white world gives
  it nothing to refract or reflect (the swatch above does this);
  add a gradient, dark cards and a rim light. For true refraction
  render in Cycles; EEVEE models one refraction event [S25][S40].
- **A bright line round a liquid**: a gap between glass and liquid.
- **Label blurry**: a small map or no filtering; use 2048 px and cubic
  interpolation. [judgment]
- **Metal looks dull**: there is nothing to reflect; metal shows
  its surroundings, so give it a world or a light card
  (three-d-lighting-camera.md).
- **Orange peel or banding on a gradient**: 8-bit label art; use 16-bit
  or add grain after (lens-and-finish-effects.md).

## Checks the agent can run

- Colour delta: albedo render against the sheet, per channel, 3 steps
  or less in the check render [judgment].
- Every material has a named reference (photo or sheet).
- No material still named Material or at default grey.
- Whether the surface reads as real is `viewer-or-check`.

## Choosing

Deepened 2026-12-14.

- A matte pack, card or rubber: Principled with Metallic 0 and
  Roughness 0.4 to 0.6; not a glossy base with a coat.
- Glass, gems and clear liquid: Cycles with real thickness and
  Transmission Weight 1; not EEVEE refraction, which models one
  event only.
- A brand colour that must be exact: Base Color from the brand
  sheet under the Standard view transform, checked with the swatch
  script; not a graded look that moves the hue.
- A label: an image texture at 2048 px for macros; not a small texture,
  which shimmers.
- Near alternative: a procedural shader we build (never a free library), when
  the surface is common (wood, concrete) and
  not the brand's own.
