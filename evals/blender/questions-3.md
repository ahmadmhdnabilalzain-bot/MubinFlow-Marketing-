# Questions, part 3

Factual questions on the 3D and motion files an agent must answer from
the pack.

### Q53
What removed `action.fcurves`, and where do the curves live on 5.3.1?

Expected answer: The legacy action API was removed in Blender 5.0. Curves live
in a channelbag:
action.layers[0].strips[0].channelbag(action.slots[0]).fcurves.
File: `three-d-animation-rigging.md`

### Q54
A camera follows a path and starts in the wrong place. Why?

Expected answer: Follow Path adds the path position to the object's own
location. Zero the camera's location (tested: location (3, -3, 2) put it at
(2.95, -7.0, 3.5) at frame 50).
File: `three-d-animation-rigging.md`

### Q55
How do you set a geometry nodes modifier input from a script on 5.3.1, and
what fails?

Expected answer: Set modifier.properties.inputs[socket_identifier]['value']
and call object.update_tag(). modifier['Socket_2'] raises a TypeError; a plain
float on properties.inputs is accepted but ignored.
File: `three-d-geometry-nodes.md`

### Q56
Why does indexing a Random Value node's inputs by position fail?

Expected answer: Its inputs change with data_type, so a guessed index can hit
the wrong socket (an int ID instead of a float Min). Look inputs up by name
among the enabled ones.
File: `three-d-geometry-nodes.md`

### Q57
What does a Blender text object do with Arabic on 5.3.1?

Expected answer: It draws isolated letters left to right: words read backwards
and nothing joins. No error is raised.
File: `three-d-arabic-text.md`

### Q58
Name the route for correct extruded Arabic and why the reshaper route is for
drafts only.

Expected answer: Shape with a shaping engine (HarfBuzz) and build Bezier
curves from the glyph outlines, then extrude. arabic-reshaper plus python-bidi
gives joined forms in a native text object, but its default deletes the marks
and, with deletion off, marks sit on the wrong letters.
File: `three-d-arabic-text.md`

### Q59
What is the default of arabic-reshaper's delete_harakat?

Expected answer: True: the marks (diacritics) are removed.
File: `three-d-arabic-text.md`

### Q60
The label colour on a render reads (202, 65, 70) for a (200, 30, 40) sheet. Is
the material wrong?

Expected answer: Not necessarily. Gloss reflects the white surroundings and
lifts the dark channels. Set the label's specular to 0 for the colour check:
it read exactly (200, 30, 40). Judge albedo with specular off and the finish
with it on.
File: `three-d-materials.md`

### Q61
What colour is a new world, and why does it matter for a colour test?

Expected answer: Grey (0.05). Set the Background colour to white explicitly,
or every measured colour reads far too dark.
File: `three-d-materials.md`

### Q62
Which Principled BSDF inputs are Cycles only?

Expected answer: Transmission dispersion (Scale and Abbe Number). A film that
shows dispersion renders in Cycles.
File: `three-d-materials.md`

### Q63
What does a bevel need to be visible, and what are the defaults of the bevel
modifier?

Expected answer: At least about one pixel at the render size. Defaults on
5.3.1: width 0.1 m, 1 segment, limit method Angle at 30 degrees.
File: `three-d-modelling.md`

### Q64
Why did a 70 mm lathed bottle measure 69.5 mm?

Expected answer: The subdivision modifier pulls corners inwards. Compare the
evaluated size to the sheet with a 1 mm tolerance.
File: `three-d-modelling.md`

### Q65
What is the spelling of the rectangular area light shape?

Expected answer: RECTANGLE. The choices are SQUARE, RECTANGLE, DISK, ELLIPSE;
RECT raises a TypeError.
File: `three-d-lighting-camera.md`

### Q66
What horizontal field of view does a 50 mm lens give on a 36 mm sensor width,
and what does a positive shift_x do?

Expected answer: About 39.6 degrees. A positive shift_x moves the picture's
contents to the left (x = 0.5 minus shift plus lens times X over depth times
sensor width).
File: `three-d-lighting-camera.md`

### Q67
How do cloth costs scale in the test?

Expected answer: Faster than vertex count: 3.9 times the vertices (1,681 to
6,561, self- collision on) cost about 12 times the time, and quality 12 cost
2.8 times quality 5. Time 20 frames at the final size before extrapolating.
File: `three-d-simulations.md`

### Q68
Does a rented graphics card speed a cloth or particle bake?

Expected answer: No. They ran with no card present and run on the processor;
the card matters for rendering. Check the vCPU count.
File: `three-d-simulations.md`

### Q69
What happened to a Mantaflow fluid bake in the pip bpy module?

Expected answer: bake_data returned FINISHED with no cache files, the embedded
scripts raised AttributeError and NameError, and the process aborted with exit
code 134. Count cache files after every bake; run fluids in the full
application (untested here).
File: `three-d-simulations.md`

### Q70
A grease pencil render shows nothing on frame 1. What is the likely cause?

Expected answer: A Build modifier at its defaults hides the strokes until they
are built. Set mode, time mode and length, or remove it.
File: `three-d-grease-pencil.md`

### Q71
How do you make a multi-layer EXR on 5.3.1, and how do you list its passes?

Expected answer: Set image_settings.media_type = 'MULTI_LAYER_IMAGE' (the
OPEN_EXR_MULTILAYER format appears after that). The bpy wheel has no OpenEXR
module; pip install OpenEXR and read File(path).parts (11 parts in the test).
File: `three-d-compositor-handoffs.md`

### Q72
What did the shadow-catcher composite prove in the test?

Expected answer: The far corner equalled the plate exactly (120, 160, 200) and
a shadow pixel read (55, 75, 96), about 46% of the plate: the product cast a
shadow on the plate without changing it elsewhere.
File: `three-d-compositor-handoffs.md`

### Q73
What is the mix node called in the 5.3.1 compositor?

Expected answer: ShaderNodeMix. CompositorNodeMixRGB does not exist; many
compositor nodes were replaced by shader-node twins in 5.0.
File: `three-d-compositor-handoffs.md`

### Q74
What does the Cycles shadow catcher do with the pass on and off?

Expected answer: With the Shadow Catcher pass enabled, all indirect light
interactions are captured; with it off a simple approximation is used.
File: `three-d-compositor-handoffs.md`

### Q75
How was EEVEE made to run headless in the container, and are its timings
representative?

Expected answer: Install the Mesa and Vulkan packages (libegl1, libgl1-mesa-
dri, libvulkan1, mesa-vulkan-drivers); EEVEE then rendered in software. The
timings (12 s for a first frame against 0.7 s for Cycles on the CPU) are not
representative of a card.
File: `headless-troubleshooting.md`

### Q76
How do you loop a 100-frame turntable without a doubled frame?

Expected answer: Key 360 degrees on frame 101 and render frames 1 to 100, so
the first frame is not shown twice.
File: `three-d-animation-rigging.md`

### Q77
Why should control bones be marked non-deforming before automatic weights?

Expected answer: Automatic weights also create a vertex group for an IK target
bone; with use_deform off the groups are only the deforming bones.
File: `three-d-animation-rigging.md`
