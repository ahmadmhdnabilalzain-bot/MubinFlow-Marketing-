# Art-directed imagery: generated photographs, graded in the page

Verified: 2026-12-14. Starter: [cap-imagery-starter.md](cap-imagery-starter.md)
and [part 2](cap-imagery-starter-shader.md) (a Vite page, as
code blocks to copy). Stills of the starter with
test photographs are in `lab/cap-imagery/shots/` (lab is for the
lead; the agent works from the starter templates and this note).

## Technique

Two steps, no offline tooling:

1. **Make** the photographs with `media_make`, inside the signed
   generation plan, as editorial photography of real subjects.
2. **Grade** them in the page at runtime. One shader per image slot
   applies crop to a focal point, levels, a two-colour ramp, optional
   halftone, plate ghosting and grain. The page then looks like one
   print run whatever the raw images looked like.

Layout carries the rest: one dominant image, varied scale, offset
columns, one accent colour, big serif italic type, mono captions
with real facts (place, date), never technique labels.

## Evidence from the references

Stripe Press grounds a lit object on a graded painting; labels are
mono and factual [S39482][S39161]. Teenage Engineering lets one
material and one lighting set define the brand [S39482][S39151]. Both
keep the subject large on phone and crop the ground [S39482].
Lesson: the grade is shared, the subjects differ.

## Writing the media_make plan

The plan states, for every asset: the slot it fills, aspect ratio,
the prompt, references, seed, number of attempts and cost estimate.
Plan the page first, then the images:

- One image per beat, never filler. A hero, a full-bleed band, one
  portrait detail, one square: four to six assets cover a page.
- Aspect ratios follow the slots: 16:9 hero and band, 4:5 detail, 1:1
  plate. Ask for the frame the layout crops to, with empty space
  where headline or quote will sit (lower left, upper third).
- Seeds are recorded; a redo names the attempt it replaces and why.

### Prompts for photoreal editorial images

Write it like a photo brief, in this order: subject, place, light,
lens and film, mood, then exclusions.

- Subject and place concrete and local: "reclaimed teak boards
  stacked against a plastered wall in a Sharjah workshop", not
  "furniture".
- Light named: "low side light from a high window, late afternoon,
  soft shadow", "blue hour, no direct sun", "overcast, flat".
- Camera named: "35 mm, shallow depth of field, fine film grain,
  natural colour". Real lens words beat adjectives like stunning.
- Material detail: grain, dust, wear, oil sheen, weave.
- Exclusions in the same sentence: no people, no text, no logos, no
  signage, no hands, no watermark.
- Use images only as photographs of things, textures and places. Never
  as people, customers, product proof or interface.
- Palette-aware: ask for a restrained range (sand, ink navy, one
  warm accent) so the grade has little to fight.

Keep the same lens, light and film words across every prompt on a
page so the set reads as one shoot.

## Art direction in the page

Copy the two starter templates into a Vite project. Put the finished files in
`assets/generated/` and name each in `src/slots.json`:

```json
"hero": { "file": "hero.jpg", "look": "duotone",
  "focus": [0.5, 0.6], "alt": "Pale dunes under a heavy sky" }
```

- `look` picks a row of `src/looks.js`: `duotone` (ink to paper),
  `accent` (ink to accent), `riso` (two plates, ghosted, more grain),
  `halftone` (dot screen). Add a look by adding a row; values are
  shader uniforms (levels lo/hi, gamma, dot cell, grain, plate shift).
- `focus` is the point of the photo that must survive the crop, 0 to
  1. Set it per slot; phone crops are tighter than desktop.
- Use one or two looks per page. A second ground type reads as noise.
- Missing file: the slot hides itself. Nothing stands in for it.
- Slots create a GL context only near the viewport and release it
  after; the page never holds more than a few at once.
- No WebGL: CSS tones the photo (grey, multiply, lighten) so the
  page stays one palette.
- Reduced motion: no reveal or drift; the graded stills remain.
- Motion is transform and opacity only: staggered reveals, a slow
  drift (`data-par`), a hover that tilts and lifts, not a fade.

Tuned values: levels 0.03 to 0.97; duotone gamma 0.95; accent 1.1;
halftone cell 6 CSS px at 45 degrees, gamma 1.0; riso plate shift
2.5 px, grain 0.12; other grain 0.05 to 0.07.

## Checking the result

Run `site_check` at eight widths and read every frame: 320, 375,
430, 768, 1024, 1280, 1440, 1920. Look for: focal point cut by the
crop, headline on a busy area (add the gradient), a slot hidden
because its file is missing, images soft at the widest width (ask
for the 1536 px size or larger for full-bleed slots), halftone moire
at odd widths (cell must be a whole CSS pixel count).
Then compare the hero against the closest atlas page: would it sit
there? If the photograph looks generic, redo the prompt, not the
grade.

## Phone and low tier

Phone keeps the full-bleed hero and band, stacks the pair, and shows
the square plate offset to the right at 72% width. Low tier or
no WebGL gets the CSS look. Reduced motion gets stills.

## Pitfalls hit

- IntersectionObserver ignores clip-path: an element clipped to zero
  never reveals. Reveal with opacity and transform.
- The revealed class needs the same specificity as the hidden rule.
- A grid child stretches full width unless `justify-self: start`.
- Halftone on a dark photo goes solid: gamma 1.0 and levels first.
- Equirect previews warp near edges; real photographs do not.

## Honest limits

The stills use CC0 test photographs (Poly Haven, [S39480]), which
are 1600 px previews, so full-bleed areas are soft. No generated
image was available in the lab, so the real result depends on the
prompts above. No lit 3D object here; see `3d-product-screens.md`.

## Sources

[S39480] Poly Haven CC0, test photographs only. [S39481] sharp,
used in earlier lab work. [S39482] Stripe Press and Teenage
Engineering captures. [S39161] [S39151] page studies.
