# Playbook: motion-led film

Verified: 2026-12-10.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: films carried by graphics, type and diagrams rather than
footage: explainers, announcements, offers, data stories. The
craft numbers are in [motion-design](../motion-design/SKILL.md).
Example client: Tharwa Advisory, a 30-second film on a VAT filing
deadline reminder in English and Arabic.

Fits: films carried by graphics, type and diagrams rather than footage:
explainers, announcements, offers and data stories.

Not for: the craft numbers, which are in motion-design.

## Trigger

Approved script, brand sheet, facts and dates verified, and the
motion specification.

## Engine today

- Supported: film layers with alpha from a code renderer, picture
  layers, clips, `push`, `slide`, `wipe`, `luma`, a global grade, sound
  with ducking, export.
- Not yet: nothing special; the graphics are made outside the engine
  and Blender assembles. Blender text objects are avoided for Arabic
  (arabic-and-uae.md).

## Steps

1. **Receive layers.** Each graphic as an alpha film or PNG sequence
   at the final frame rate and size, named by scene. Done when each
   file decodes, has alpha and matches the specification.
2. **Build the timeline** from the spoken script: voice first, then
   picture beats on the words that matter; each beat 1 to 3 s.
3. **Joins**: `push` or `slide` where the motion specification
   asks; otherwise a cut on a stressed word. A join must carry
   meaning.
4. **3D inside** (a logo turn, a product): a scene strip of a
   separate Blender scene, or a rendered film layer.
5. **Grade**: usually none beyond a consistent view (Standard),
   because the brand colours are exact; test that gradients do not
   band (colour-ocio-aces.md).
6. **Finish**: light grain on large gradients to stop banding;
   motion blur on fast moves from the graphics renderer; no bloom on
   flat colour.
7. **Sound**: voice, a bed, hits on the major beats; duck music
   under voice.
8. **Facts**: every figure, date and claim on screen matched
   against the claims log (compliance); on-screen text equals the
   approved script as strings.
9. **Deliver** with an end card layer.

## Decision points

- **Bilingual**: two language versions share a timeline structure;
  the Arabic version mirrors direction, not just text.
- **Data motion**: the chart must not mislead; see motion-design
  `animated-data.md`.
- **Speed**: motion graphics are built at 30 to 60 fps (24 for
  cinematic only, 5ai) and keep that rate through the finish; no retime.

## Quality gate

On-screen text equals the script by string comparison; brand colours
sampled within tolerance; no banding on three gradient frames;
sound loudness within target; the Arabic version passed by the
Arabic gate (4me). Motion quality (weight, easing, rhythm) is
`viewer-or-check`.

## Output

Master and exports in each language.

## Failure modes

- Text one frame late against speech: align on the waveform.
- Banding in a gradient background: 8-bit; grain and 10-bit.
- Type blurred at final size: layer scaled in Blender; render the
  layer at final size.
- A deadline date stated wrongly: a claims-log failure.

## Effort

A 30-second film from ready layers: 2 to 3 hours of agent time.
[judgment]

## Choosing

Deepened 2026-12-14.

- Type-led or data-led motion at a fixed rate: build in Blender or
  the motion packs and keep the rate through the finish; not a
  retime at the end.
- A bilingual film: two timelines of one structure, the Arabic one
  mirrored in direction (arabic-and-uae.md); not one timeline with
  text swapped.
- Charts: motion that does not mislead (the motion-design pack);
  not a decorative growth curve.
- Near alternative: HyperFrames for programmatic, many-
  version motion; use Blender when the look is 3D.
