# Recipe: pictures on Higgsfield

Verified: 2026-12-10

Use when a plan asks for a still. Facts:
`docs/benchmarks/higgsfield/image-main-models.md`,
`image-other-models.md`, `image-tools-and-studios.md` [S92]; samples
(4 per model): `samples-pictures*.md` [S89]. Words on a picture are
never asked of a model (house rule); Arabic is set by the designer.

Example details are not defaults.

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
- Recraft V4.1: vector, icons, brand colours; give hex values. Choose
  `model_type` by the job (host page, read 2026-12-10): `vector` for a
  logo, icon or typographic mark that must scale; `utility_vector` for
  flat, predictable vector product art; `utility` for flat raster
  product shots and mockups (type for utility use); `standard` for
  neither. Colour: a palette of up to 10 `#RRGGBB` values and one flat
  background colour, both fields, never prompt words. Output format:
  the host page does not state the file type of `vector`; the fal.ai
  route is named "text to vector" [not found: format]. Tell the client
  the file type before the job, open one result and record it; GPT
  Image 2.6 can output `svg` as the fall-back (`makers-picture-gpt.md`).
  No reference images. The client's real logo is pasted, never redrawn.

## The method at work: a 4:5 still (fictional client)

Intent: the viewer is handed a warm cup by someone who knows them.
Beat: a frozen moment, the cup just offered, steam mid-curl.

Layer 3, the spec (a still keeps lens, light, setting, subject, end
state, frame space and limits):

```
subject:  barista in her thirties = ref 1 | holds: face, short dark
          hair, indigo apron; matte white cup; copper machine
action:   hands the cup across the counter to the viewer
lens:     50 mm, waist height, shallow depth | frame: 4:5
light:    window, left, warm; street behind glass cold blue
setting:  wooden counter; burlap sack at right
end:      steam curling from the cup; top third empty
limits:   no text, logo or watermark; words are set later
```

Layer 4 orders the clauses: frame and lens, subject and what holds,
action, setting, light, empty space, exclusions (rules 4.1, 4.3, 4.4).
Layer 5, the GPT Image 2.6 dialect: `quality` high, `resolution` 2k,
ratio in the field, the reference tagged with its role. A Seedream or
Nano Banana dialect would change only fields and edit syntax, not the
spec. Layer 6: check hands and the four corners; hands fault means
change the shot (crop or a simpler grip), not the same words again.

## Common faults and fixes

- Hands and limbs (24 of 53 viewed stills): crop hands out or hold
  something simple; regenerate that picture, not the set.
- Slight digital smoothness over grain: add a film stock and "visible
  grain"; or add grain in the finish.
- A stamp, seal or signature appears: say "no seal, no stamp" and check.
- Shadow and bounce light wrong against a coloured ground: state the
  ground colour bouncing into the shadow.
- Label text unreadable: composite the real label.

## Choosing

Pick the picture model by the job:

- Words, a layout, a count, a brand colour: GPT Image 2.6 spec.
- A still set that must match: one style lock, one model for the
  whole set.
- A photographic scene with a real product: reference the product
  and check fidelity; composite if it fails.
- A 4:5 social still: the method at work section; check the crop at
  4:5 and 9:16.
- Near alternative: pick by look. Test one asset on the exact brief.

## Decision rule

Use the structure that held in the best viewed stills; depart from it
only when the brief demands a field the structure lacks.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
