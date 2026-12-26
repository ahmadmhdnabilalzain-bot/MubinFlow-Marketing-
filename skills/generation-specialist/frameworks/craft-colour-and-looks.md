# Craft: colour words for makers, and looks for the grade

Verified: 2026-12-21

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read when a plan must ask models for footage that grades well, and
state the look the grade will give. The film editor's own numbers (looks
by sector, skin range, generated-footage faults) are in
`../../colour-grading/frameworks/looks-by-sector.md`,
`../../colour-grading/frameworks/skin-tone-range.md` and
`../../colour-grading/frameworks/generated-footage-faults.md`; this file
adds the maker's side and the matching of shots. Numbered lines:
[index](craft-camera-colour-index.md).

## Two jobs, two moments

Grading has two jobs: correct the picture so it is true, then give it
a look [S40217]. A look built on an uncorrected shot is wrong
everywhere. The maker's job is to give the grade a clean, true start;
the film editor's job is the look [judgment].

Rules of the lines (ids CAM-CL):

- CAM-CL-1. Ask for footage that grades well and matches across
  clips: a neutral, gradable base ("natural colour, true white
  balance, soft contrast, detail kept in highlights and shadows"),
  not a finished look baked into the pixels.
- CAM-CL-2. Name the look in the plan as numbers the film editor can
  use (white point, contrast, saturation, tone push), then use words
  in the prompt that point the same way, but lightly.
- CAM-CL-3. One look per film. Every shot of a film is graded into
  the same look, whatever model made it [S40217].
- CAM-CL-4. Brand colours are facts: a logo teal, a pack red, a gold
  jewel stay inside tolerance of the swatch; the look never moves
  them (see looks-by-sector).
- CAM-CL-5. Skin is on its line: no look pushes skin orange, green or
  grey; protect it before any tint.
- CAM-CL-6. Match across makers: Muse Video 2.0 clips (720p), Happy
  Wan clips (up to 1080p) and Nano Banana 3 stills differ in sharpness
  and contrast; scale to one size and grade them together [S31].
- CAM-CL-7. Order: correct, match shots, then look, then the final
  tidy (grain, soft glow) last; never the other way round.
- CAM-CL-8. Check on a phone in daylight and in a dark room: both are
  where the audience is.

## Looks by brief type (UAE, fictional clients)

Each line: the words for the maker, then the grade's intent. Numbers
are in looks-by-sector.

- Skin clinic (Sahaab): maker "clean daylight, neutral whites, even
  natural skin tone, soft contrast"; grade cool-neutral, no glow,
  nothing that suggests a result; a before and after pair shares one
  grade exactly.
- Roastery or café (Rimal): maker "warm window light, amber tones,
  natural colour"; grade warm, crema and roast true, saturation lifted
  on the product only.
- Property: maker "bright natural light, true whites, window views
  held"; grade bright, warm-neutral interiors, sky not blown.
- Fashion or jewellery: maker "true fabric colour, true metal tone";
  grade protects gold and silk, mood second.
- App or finance: maker "clean, even, cool-neutral light"; grade
  restrained, lower saturation, controlled blacks.
- Events and retail: maker "bright, vivid, high-key"; grade high key,
  brand accents saturated, legible in sun.

## Prompt patterns per model

Muse Video 2.0: one colour clause after the light: "natural colour,
true white balance, soft contrast". Avoid "teal and orange",
"cinematic grade" (they bake a look that fights the grade) [judgment].

Happy Wan: the colour clause once in the world block; per shot only
when it changes. With a first frame, the picture sets the colour; do
not restate it.

Nano Banana 3: for a still that will be a first frame or a reference,
ask for neutral colour and soft contrast; for a finished still,
name the look in plain words ("warm, soft, amber highlights") [S3].

## Matching shots, step by step

1. Pick three reference frames: a face, a product or place, a dark
   shot.
2. Correct each (white, exposure, contrast) so a neutral grey reads
   neutral.
3. Match each shot to the first by eye and by the scopes (average
   luma and the skin sample on the line).
4. Apply the one look to the whole film.
5. Check brand colours and skin against their tolerances.
6. View on a phone; then deliver.

## Checks a reviewer can apply

1. Do all shots belong to one look at a glance?
2. Are brand colours inside tolerance of the swatch?
3. Is skin on its line and the same in neighbouring shots?
4. Are blacks and whites not clipped; any banding in skies?
5. Do the model sources (720p, 1080p, stills) match in sharpness
   after scaling?
6. Does the look suit the brief type above?

## Failures and fixes

- One shot is greener or warmer: a different white balance came from
  the model. Correct it first, then match; do not tint the whole film.
- Skin turns orange under a warm look: protect skin before the tint.
- A gold item turns lemon: the tint hit the metal. Mask and hold.
- Banding in the sky: add fine grain, higher bit depth in the render.
- A "cinematic" shot is too contrasty to grade: ask again with soft
  contrast, or lift the shadows before the look.
- Clips of two models look like two films: grade together and match
  sharpness and grain.

## Choosing

A trust brand: neutral and clean. A food brand: warm and true. A
property: bright and honest. Near alternative: the same teal and
orange on everything. Right for nothing; it hides brand colours and
turns skin.

Sources: S40217 colour grading; S3 reference practice; S31 model
fields. Guidance for craft, not a guarantee of a model's output.
