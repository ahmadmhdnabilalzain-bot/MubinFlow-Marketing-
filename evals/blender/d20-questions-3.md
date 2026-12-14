# Questions: depth wave D20, part three

Additions of 2026-12-14 to the Blender pack (continues part two).
Types: expert (E), selection (S), factual (F).

### E61
(E) What failed when FFMPEG was set on an image media type?

Expected answer: `TypeError` enum not found; set `media_type` to VIDEO first.
File: `render-output-settings.md`

### E62
(S) A machine with no GPU context?

Expected answer: `compositor_device = 'CPU'`; the default GPU aborted (134).
File: `render-output-settings.md`

### E63
(E) Names checked?

Expected answer: 124, none unknown.
File: `render-output-settings.md`

### E64
(E) Which `cycles-settings.md` enums print unreliably?

Expected answer: `denoiser`, `preview_denoiser`, `sampling_pattern`: read from
a scene.
File: `cycles-settings.md`

### E65
(S) A viewport draft?

Expected answer: Low samples with the preview denoiser; never final settings.
File: `cycles-settings-measured.md`

### E66
(E) Why view a 100% crop of the real frame?

Expected answer: Noise scales with the image; a 480 px proof hides it.
File: `cycles-settings-measured.md`

### E67
(S) A product that exists with a model?

Expected answer: Build from the client's model; not the picture route.
File: `playbook-3d-routes.md`

### E68
(E) A different stone count in the brief?

Expected answer: Change the brief with the client; never the render.
File: `playbook-3d-routes.md`

### E69
(S) Glass or a skyline?

Expected answer: Cycles; not EEVEE.
File: `playbook-3d-routes.md`

### E70
(S) Creator punch-in beyond 110% on 1080p?

Expected answer: Shoot again at 4K; not a bigger zoom.
File: `playbook-creator.md`

### E71
(E) A loop for replay?

Expected answer: End matches the first frame; not a fade.
File: `playbook-creator.md`

### E72
(S) Trend sound?

Expected answer: The client's licence first; not an uncleared library track.
File: `playbook-creator.md`

### E73
(S) Flicker in approved generated clips?

Expected answer: Shorter shot, dissolve over the worst frames or regenerate;
not blur.
File: `playbook-generated.md`

### E74
(E) A real person's face in a generated clip?

Expected answer: Consent and record first; a look-alike of a real person is
refused.
File: `playbook-generated.md`

### E75
(S) Before-and-after claims?

Expected answer: Not generated at all.
File: `playbook-generated.md`

### E76
(S) A noisy low-light plate?

Expected answer: Reshoot; else denoise; never add grain over it.
File: `playbook-live-action.md`

### E77
(E) Handheld shake?

Expected answer: Keep if the idea; otherwise stabilise at a 5 to 8% zoom cost.
File: `playbook-live-action.md`

### E78
(S) A two-camera interview?

Expected answer: Reframe the 4K close; switch on a thought, not a timer.
File: `playbook-live-action.md`

### E79
(S) A bilingual motion film?

Expected answer: Two timelines of one structure, the Arabic mirrored.
File: `playbook-motion-led.md`

### E80
(E) A motion spec at 25 fps?

Expected answer: Stays 25 fps through the finish; no retime.
File: `playbook-motion-led.md`

### E81
(S) Charts?

Expected answer: Motion that does not mislead; not decoration.
File: `playbook-motion-led.md`

### E82
(S) Glass product and matte product?

Expected answer: Cycles hero frames; EEVEE for matte and previews.
File: `playbook-product.md`

### E83
(E) Film colour against the packshot?

Expected answer: Grade the film to the packshot.
File: `playbook-product.md`

### E84
(E) A product flaw that changes what the buyer gets?

Expected answer: Do not hide it.
File: `playbook-product.md`

### E85
(S) A calm pour and a deadline under a day?

Expected answer: A fluid bake for the calm pour; steam, a drip or a stylised
swirl when the deadline is short; not a splash.
File: `b4-playbook-liquid.md`

### E86
(E) A tight macro of a hero liquid?

Expected answer: More voxels and a longer bake on a many-core machine; not
a coarse bake smoothed after.
File: `b4-playbook-liquid.md`

### E87
(S) A background drink?

Expected answer: A cheaper solver or a shader; not a full bake.
File: `b4-playbook-liquid.md`

### E88
(S) A flat brand mark and Arabic in it?

Expected answer: Extrude the client's vector with an overlap check; shaped
outlines for Arabic; not a re-drawn copy or a raw text object.
File: `b4-playbook-logo.md`

### E89
(E) A sting for editors?

Expected answer: PNG sequence or ProRes 4444 with alpha.
File: `b4-playbook-logo.md`

### E90
(S) A flat title card?

Expected answer: Motion design tools; Blender's gain is light and depth.
File: `b4-playbook-logo.md`

### E91
(E) Why do loops hitch at the seam?

Expected answer: Bezier ease or an extra frame; use integer-cycle periodic
motion and frames 1 to N.
File: `b4-playbook-loop.md`

### E92
(S) A beat-locked loop?

Expected answer: N frames per whole bars at the BPM; not a length chosen first.
File: `b4-playbook-loop.md`

### E93
(S) Many loops a week?

Expected answer: The daily line with a fixed palette.
File: `b4-playbook-loop.md`

### E94
(S) A glossy and a matte product?

Expected answer: Cycles for gloss; EEVEE on a GPU machine for matte.
File: `b4-playbook-product.md`

### E95
(E) Why does a label shimmer?

Expected answer: Texture too small for a macro; use 4K.
File: `b4-playbook-product.md`

### E96
(E) A grey white backdrop?

Expected answer: Expose to the brand white; not a hard light.
File: `b4-playbook-product.md`

### E97
(S) Arabic lettering for a film?

Expected answer: Shaped outlines or a design-tool layer; not Blender's text
object.
File: `arabic-and-uae.md`

### E98
(E) A right-to-left film?

Expected answer: Mirror direction and movement in the structure.
File: `arabic-and-uae.md`

### E99
(S) Captions?

Expected answer: Burned from an ASS file in FFmpeg; not a Blender text strip.
File: `arabic-and-uae.md`

### E100
(S) A sound note after the picture is final?

Expected answer: Swap the audio into the file; never re-render the picture.
File: `sound-in-blender.md`

### E101
(E) Where is loudness proved?

Expected answer: With FFmpeg on the delivered file, not Blender's meters.
File: `sound-in-blender.md`

### E102
(S) A dialogue-heavy film?

Expected answer: A DAW and a sound designer; Blender is not a mixing console.
File: `sound-in-blender.md`

### E103
(S) A cut of a few clips and a long multicam interview?

Expected answer: The sequencer in a script; Resolve for the long interview.
File: `vse-cutting.md`

### E104
(E) What to retime?

Expected answer: Silent B-roll only; not clips whose sound matters.
File: `vse-cutting.md`

### E105
(S) A plain join with no grade?

Expected answer: FFmpeg concat or xfade.
File: `vse-cutting.md`

### E106
(E) Proxies in a headless render?

Expected answer: Off; confirm strips read the originals: a proxy gives a soft
final.
File: `vse-proxies-sync-framerates.md`

### E107
(S) Mixed frame rates?

Expected answer: Convert each clip to the project rate first; not a mixed
timeline.
File: `vse-proxies-sync-framerates.md`

### E108
(E) Sound drift?

Expected answer: Fix at ingest by constant-rate conversion; not by nudging.
File: `vse-proxies-sync-framerates.md`

### E109
(S) Before a long paid render?

Expected answer: The free checks: one frame, three test frames, a draft.
File: `judging-a-finish.md`

### E110
(E) What can the agent not judge?

Expected answer: Taste; a person decides the look; the agent has cheap tells
and the area table.
File: `judging-a-finish.md`

### E111
(S) A rendering regression?

Expected answer: A metric pass; not for a creative choice.
File: `judging-a-finish.md`

### E112
(S) Depth of field for a hero frame and for a layer shot?

Expected answer: In the camera for a hero frame; in the compositor for a layer
shot or a draft.
File: `lens-and-finish-effects.md`

### E113
(E) What test does an effect pass?

Expected answer: It separates, connects, unifies or hides; "cinematic" is a
cheap tell.
File: `lens-and-finish-effects.md`

### E114
(E) Grain on a noisy plate?

Expected answer: Never; one pass at the end for unity.
File: `lens-and-finish-effects.md`
