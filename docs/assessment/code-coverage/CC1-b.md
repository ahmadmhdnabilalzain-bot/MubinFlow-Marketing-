# CC1 tables, part B: motion, design, finishing

Unit CC1 (Production), read 2026-12-10 against `packages/`.
Status: **in** = in code with a proving test; **part** = some of
it; **text** = no code does it. Prefixes: MG `packages/media-gen/src`,
ED `packages/edit/src`, ST `packages/studio/src`, FN `packages/finish/src`,
VA `packages/viewer-av/src`, MS `packages/media-studio/src`, DP
`packages/delivery-profiles/src`, BK `packages/brand-kit/src`. A test
name is a file in that package's `tests/`. "None" means a search of
`packages/` found nothing.

## motion-design

| Capability | St | File or gap |
|---|---|---|
| Compose from the studio (type, | in | ST families, 56 kinds; |
| graphics, joins, camera, finish) |  | rendered.test, |
|  |  | kinds-rendered.test |
| Same frames every render | in | ST/render.ts; render-fixture, |
|  |  | rendered.test |
| Measure a render: cut, overlap, | in | ST/measure.ts; measure.test, |
| size, contrast |  | layout-check.test |
| Arabic and English kinetic type | in | ST/components/kinetic.ts; |
|  |  | glyphs.test |
| Animated data: counter, charts | in | ST/families/graphics; |
|  |  | families.test |
| End card | in | ST/components/endcard.ts; |
|  |  | families.test |
| Logo reveal | part | brand family exists; reveal of a |
|  |  | brand-kit mark not proved |
| Scene page with seek(t), stills, | in | ST/scenes; scene.test, |
| draft, final |  | scene-kinds.test |
| 3D shot: physics, light, camera | in | ST/three-d; sim.test, |
|  |  | render.test |
| Sound for the piece | in | ST/sound; cues.test, mix.test |
| Remotion, HyperFrames route | text | no code names either |
| Lottie or Rive file out | text | none; no export of a vector |
|  |  | animation |
| Device frame (phone, laptop) | text | no such kind in the catalogue |
| around a screen |  |  |
| Keying, roto, tracking, repair | text | ED/refuse.ts refuses cutout; no |
|  |  | tracker |
| Alpha delivery (WebM, ProRes | part | PNG sequence and matte pair |
| 4444) |  | only; no alpha movie out |
| Reduced-motion or light variant | text | none |
| Score of motion work 1 to 10 | text | judgement; measures only |

Counts: in 9, part 2, text 6.

## graphic-designer

| Capability | St | File or gap |
|---|---|---|
| Mark, wordmark, colours, type, | in | BK/kit.ts; kit.test |
| tokens from a decision |  |  |
| Arabic joined wordmark, outlined | in | BK/fonts.ts, shapes.ts; kit.test |
| Variants: colour, one-colour, | in | BK/lockups.ts; kit.test |
| reversed, black |  |  |
| Favicon and app icons, PNG, SVG, | in | BK/icons.ts, pdf.ts, raster.ts; |
| vector PDF |  | kit.test |
| Brand guide file | in | BK/guide.ts; kit.test |
| Colour and legibility checks of | in | BK/legible.ts, checks.ts; |
| the kit |  | kit.test |
| Export a master to each | in | FN/picture-export.ts; |
| placement |  | picture.test |
| Colour and text-edge check after | in | FN/picture-check.ts; |
| encode |  | picture.test |
| Layout per ratio from the plan | in | host-prod/picture-layout.ts; |
|  |  | picture-tool.test |
| Carousel slides in order | in | picture-export.ts; picture.test |
| Make the layout itself (post, | part | studio composition by hand; no |
| ad, banner) |  | layout generator |
| Variations for ad tests | part | no variant maker; one |
|  |  | composition each |
| Read a rival or client site | in | site_look; site-look/tests |
| Print: CMYK, bleed, crop marks, | text | none; vector PDF is RGB only |
| PDF/X |  |  |
| Editable source (Figma, PSD, | text | none; handover is files |
| Canva) |  |  |
| Image enlarge, cut-out, retouch | text | ED/refuse.ts; no model connected |
| Contrast and WCAG check on a | part | contrast.test for studio text; |
| layout |  | not for stills |
| Alt text and file naming rule | part | alt field in design-deliverable; |
|  |  | no namer |

Counts: in 11, part 4, text 3.

## compositing

| Capability | St | File or gap |
|---|---|---|
| Cut-out of a subject from | text | refused: ED/refuse.ts |
| footage |  |  |
| Put a real product into a | text | refused; no relight, shadow or |
| generated scene |  | matte |
| Relight | text | refused |
| Object removal, clean-up | text | refused |
| Enlargement, added frames | text | refused |
| Alpha from a pair of renders | in | edit/engines/blender/matte.py; |
|  |  | blender.test |
| Layers over film (still, | in | ED/layers-studio.ts; |
| sequence, alpha) |  | layers-check; blender.test |
| Steady and denoise (draft) | part | FFmpeg draft only; Blender |
|  |  | refuses fix |
| Colour match of one shot to | in | ED/grade.ts; colour.test |
| another |  |  |
| Track and attach a graphic | text | no tracker |
| Composite-pass document and gate | in | finish-gate.ts; ff-finish.test |
| Grain match, edge and shadow | text | measures of grain only; no edge |
| checks |  | check |
| Content Credentials kept or | text | none |
| signed |  |  |

Counts: in 4, part 1, text 8.

## colour-grading

| Capability | St | File or gap |
|---|---|---|
| Primary grade: CDL, contrast, | in | ED/grade.ts, cdl.ts; colour.test |
| saturation |  |  |
| Look as a .cube table, skin kept | in | ED/lut.ts; colour.test (draft |
|  |  | engine) |
| Match shot to shot, auto | in | ED/grade.ts; colour.test |
| exposure |  |  |
| Grade in a mask (sky, face) | part | draft engine only; Blender |
|  |  | refuses |
| Skin protection in a look on | text | refused by the engine |
| Blender |  |  |
| Blender grade nodes, OCIO view | in | edit/engines/blender/grade_nodes.py; |
|  |  | blender.test |
| Resolve finishing | part | ED/resolve.ts; stand-in proof |
|  |  | only |
| Scopes and measures of a shot | part | percentiles, balance, skin |
|  |  | share; no scope image |
| Round trip of a grade to other | in | ED/interchange.ts; |
| software |  | interchange.test |
| HDR or wide-gamut delivery | text | none; sRGB profile only |
| Grade-pass document and gate | in | finish-gate.ts; ff-finish.test |

Counts: in 6, part 3, text 2.

## sound-design

| Capability | St | File or gap |
|---|---|---|
| Seven cues made in code, seeded | in | ST/sound/cues.ts; cues.test |
| Place cues on events | in | ST/sound/place.ts; place.test |
| Beat finder and grid | in | ST/sound/finder.ts, grid.ts; |
|  |  | finder.test |
| Mix plan: duck, low cut, fades, | in | ST/sound/mix.ts; mix.test |
| limiter |  |  |
| Two-pass loudness to the | in | ED/loudnorm.ts; loudnorm.test |
| platform |  |  |
| Side-chain ducking | part | gain curve, not side-chain |
| Speech: English, Arabic voice | part | eleven-voice.ts; no settings, |
|  |  | mp3 |
| Music and sound effects | in | eleven-music.ts, |
| (ElevenLabs) |  | eleven-sound.ts; eleven.test |
| Voice isolation, noise removal | text | not called; no local filter |
| Voice changer, dubbing | text | not called |
| Transcription, alignment, | text | none |
| caption timing |  |  |
| Stem separation, music edit to | text | none |
| length |  |  |
| Mix in Blender; mix act of | in | blender sound.py; film_finish |
| film_finish |  | mix |
| Listening | text | nobody has heard the kit; viewer |
|  |  | hears |
| Sound-pass document and gate | in | finish-gate.ts; ff-finish.test |

Counts: in 8, part 2, text 5.

