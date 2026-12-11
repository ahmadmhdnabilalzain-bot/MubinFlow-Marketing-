# Recipe: pictures on Higgsfield

Verified: 2026-12-10

Use when a plan asks for a still. Facts:
`docs/benchmarks/higgsfield/image-main-models.md`,
`image-other-models.md`, `image-tools-and-studios.md` [S92]; samples
(4 per model): `samples-pictures*.md` [S89]. Words on a picture are
never asked of a model (house rule); Arabic is set by the designer.

## Structure that held in the best viewed stills

1. **Format and lens**: ratio, a lens in millimetres, distance, angle.
   "Extreme close-up, 8 mm fisheye, face very near the lens."
2. **Subject in visible parts**: who or what; for a person from a
   reference, "the same model, identical face" plus the parts that stay.
3. **Materials**: names and behaviour (matte wool with visible knit
   stitches; glossy lenses reflecting the window).
4. **Light and colour**: one key source tied to something in the scene
   (a practical lamp), a temperature split (warm inside, cold outside),
   exact hex codes where a colour must be exact.
5. **Space**: where things sit ("empty left third", "off-centre right",
   a footprint circle on the ground).
6. **Exclusions**: "no text, no signature, no frame, no watermark, no
   airbrushing". Check corners afterwards; one painting still showed a
   signature despite the line [S89].
7. **For edits**: "keep everything else exactly the same", then the one
   change, then what must not bleed in (a subject lock).

## By model

GPT Image 2.6 is the default; Seedream 5.5 and Nano Banana 3 are
candidates to prove for looks-led stills, not defaults [judgment].

- GPT Image 2.6 (`quality` high for delivery, `resolution` 2k or 4k):
  the default; products, edits, exact layouts, hex codes, material
  behaviour; the best-marked maker in the viewed set. Fault: shadows
  that do not match the light; slightly smooth film grain.
- Nano Banana 2.1 and Pro: cartoon or illustrated characters and
  surreal scenes with exact spatial placement ("on the safe rock, not
  the drop"); set the ratio tag in the field. Fault: weight and balance
  of objects; floating bags.
- Seedream 5.5 and 4.5: strict edits and character sheets; negative
  prompts that stop smoothing ("no airbrushing, no CGI look"); texture
  mapping; selective locks. Fault: smooth hands next to a detailed face.
- Seedream 5.0 Pro, Flash, Lite: ink, paper-diorama and graphic looks
  with one accent colour. Fault: the model adds a seal or a stamp when
  told not to; check.
- Soul 2.0: a new fashion or editorial person: name the editorial mood,
  fabrics, light temperature, wet hair, make-up. Soul Cinema: stills
  with a camera reference ("a medium-format feel"); collage looks
  (rough scissor edges). Fault: fingers merging; newsprint text is
  pseudo-script.
- FLUX.2: silver rim light, deep blacks, an old print process as a look.
- Cinema Studio Image: set camera, lens and focal length ids; name the
  era and leading lines; bottle shadows may not match the ground.
- Ideogram 4.5/4.6: layouts with type (Latin only); masks: black edits,
  white keeps.
- Recraft V4.1: vector, icons, brand colours; give hex values.

## Filled example: 4:5 still (fictional client)

> 4:5, 50 mm lens at waist height, shallow depth. A barista in her
> thirties (the same woman as image 1: keep the face, short dark hair
> and the indigo apron) hands a white cup across a wooden counter to the
> viewer; steam curls from the cup. Matte ceramic cup, polished copper
> machine behind her, burlap sack at the right. Window light from the
> left, warm; the street behind the glass is cold blue. Leave the top
> third of the frame empty for a headline. No text, no logo, no watermark.

Quality `high`, resolution 2k, then check hands and the corners.

## Common faults and fixes

- Hands and limbs (24 of 53 viewed stills): crop hands out or hold
  something simple; regenerate that picture, not the set.
- Slight digital smoothness over grain: add a film stock and "visible
  grain"; or add grain in the finish.
- A stamp, seal or signature appears: say "no seal, no stamp" and check.
- Shadow and bounce light wrong against a coloured ground: state the
  ground colour bouncing into the shadow.
- Label text unreadable: composite the real label.
