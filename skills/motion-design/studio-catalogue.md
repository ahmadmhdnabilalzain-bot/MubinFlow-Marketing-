# Studio catalogue

Generated from the components of `packages/studio` by `npm run gen`.
Do not edit by hand. Read when a piece is to be composed from the
product's own studio rather than animated from nothing.

## What the studio is

A video is described as data, a composition, and rendered to the same
frames every time. Each component is a pure function of its properties
and the frame number, and is tested by rendered frames. Pictures are
real or generated elsewhere; the studio letters, dresses and assembles
them.

## The composition

A JSON file with these parts:

- `canvas`: `width`, `height`, `fps`, `frames` (the length).
- `safe`: `top`, `bottom`, `left`, `right` in pixels, the
  destination's safe zone (platform-specs). Components keep text
  inside it.
- `fonts`: entries `id`, `lang` (`en` or `ar`), `weight`,
  `file`, and `scale`: the size multiplier of that script measured
  against its partner (1 when unmeasured).
- `sources`: `id`, `kind` (`footage`, `photograph`, `image`,
  `sound`), `path`; footage may carry `fps`.
- `tracks`: each `id` and `clips`; a clip is `id`,
  `component`, `from` and `to` (first and last frame, inclusive),
  optional `layer` (higher is in front; default is the track's
  position), and `props`.
- `cues`: sound, each `id`, `source`, `role` (`bed` or
  `effect`), `at` (frame), `to` (bed end), `gainDb`,
  `fadeInFrames`, `fadeOutFrames`.

Every piece of text is `{ "text": "...", "lang": "en" }` or
`"ar"`; `\n` breaks a line. Frame numbers inside a component's
own properties (`delay`, `from`, `to` of a caption word) count
from the first frame of its clip.

A composition is refused, with the clip, the property and what is
allowed, before anything renders. Render with `pnpm --filter
@payroll/marketing-studio render composition.json out.mp4`; sound is
mixed from the cues to -14 LUFS with a true peak under -1 dBTP.

## Easing names

`linear`, `standard`, `decelerate`, `accelerate`, `emphasised`,
`emphasisedOut`, `expoOut`, `backOut` (overshoot: playful only). The
curves are those of easing-and-springs.md.

## Rules the studio enforces, and rules it leaves to you

- Arabic is built by word or line, never by letter, and is never
  spaced; its direction is right to left and it enters from the
  right.
- A caption, counter or end card is refused when it cannot be at rest
  or read in the clip's length.
- The studio keeps text inside the safe zone and sizes it down to
  fit; it does not choose what to say, which sizes make a hierarchy
  (type-led-pieces.md), or whether the piece is good.
- A scene needs real or generated picture material; there is no
  component that draws a product or a scene.

## Components

### Type in motion

- [headline](studio-catalogue-type-in-motion.md#headline): The hook or hero
  line of a beat, built by line, by word or (Latin only) by letter, at rest
  before it is read.
- [kinetic-line](studio-catalogue-type-in-motion.md#kinetic-line): One line
  that tracks open and scales into place with a small eased overshoot; the
  line that carries a beat.
- [highlight](studio-catalogue-type-in-motion.md#highlight): A line with one
  word marked by a growing bar, an underline or a colour wipe, from the
  reading start.
- [counter](studio-catalogue-type-in-motion.md#counter): A figure that counts
  from one value to another in digits of fixed width, so nothing shifts while
  it runs.
- [bilingual-pair](studio-catalogue-type-in-motion.md#bilingual-pair): The
  same line in English and Arabic stacked in one frame, one box and one size,
  the leader first and the second 6 frames later.
- [caption](studio-catalogue-type-in-motion-2.md#caption): A caption line
  timed to word timings: a page of words, the spoken word lit and nudged, the
  rest dimmed until said.
- [text-mask](studio-catalogue-type-in-motion-2.md#text-mask): Giant letters
  filled with the picture: footage or a photograph shows through the words,
  over a dimming plate.

### Brand

- [lower-third](studio-catalogue-brand.md#lower-third): A name and role plate
  that wipes in from the reading start and out again, mirrored for Arabic.
- [end-card](studio-catalogue-brand.md#end-card): The last card: brand mark,
  one action line, an address in a pill, then terms; laid out by rule and at
  rest in 24 frames, with the ground there at frame 0.

### Picture

- [picture](studio-catalogue-picture.md#picture): A photograph or a footage
  clip cover-fitted under the type, with a slow push or drift, a simple grade
  and a scrim computed from the picture so measured contrast holds.
