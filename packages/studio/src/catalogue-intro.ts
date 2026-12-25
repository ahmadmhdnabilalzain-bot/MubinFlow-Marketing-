// The opening of the generated skill: front matter, how to write a
// composition. The router of the family files follows it.
export const skillIntro = (fonts: string): string => `---
name: studio-catalogue
description: >-
  The product's own studio: how to write a composition (canvas, tracks,
  joins, camera, finish) and every component, join, camera move and
  finish step it offers, with properties and worked examples. Read when
  a piece is to be composed rather than animated from nothing.
---

# Studio catalogue

Generated from the families of \`packages/studio\` by \`npm run gen\`.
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

- \`canvas\`: \`width\`, \`height\`, \`fps\`, \`frames\` (the length).
- \`safe\`: \`top\`, \`bottom\`, \`left\`, \`right\` in pixels, the
  destination's safe zone (platform-specs). Components keep text
  inside it.
- \`fonts\`: entries \`id\`, \`lang\` (\`en\` or \`ar\`), \`weight\`,
  \`file\`, and \`scale\`: the size multiplier of that script measured
  against its partner (1 when unmeasured).
- \`sources\`: \`id\`, \`kind\` (\`footage\`, \`photograph\`, \`image\`,
  \`sequence\`, \`sound\`), \`path\` (a sequence is numbered files, such
  as \`frames/%05d.png\`); footage and sequences may carry \`fps\` and
  \`alpha\` (keep transparency: a PNG sequence, or WebM or MOV with
  alpha, placed over or under type by the overlay component).
- \`render\` (optional): \`blurSamples\` (sub-frames averaged for motion
  blur, 1 is off), \`shutter\` (share of the frame interval, 0.05 to
  1) and \`scale\` (internal scale; 2 gave no visible gain on text).
- \`tracks\`: each \`id\`, \`clips\`, \`depth\` (camera depth, 0.25 to 20,
  default 1; larger is farther, so the camera moves it less) and
  \`fixed\` (default false; a fixed track is never moved by the
  camera: put text that must stay put there); a clip is \`id\`,
  \`component\`, \`from\` and \`to\` (first and last frame, inclusive),
  optional \`layer\` (higher is in front; default is the track's
  position), optional \`preroll\` (frames of the clip's own timeline
  already played at its first frame: \`preroll\` 20 makes a clip that
  starts settled, so the first frame of the piece, its thumbnail, is
  composed), and \`props\`.
- \`joins\`: transitions between two clips, each \`id\`, \`kind\`,
  \`out\` and \`in\` (clip ids), \`at\` (first frame), \`frames\` (the
  window is \`at\` to \`at\` + \`frames\` - 1) and \`props\`. Both clips must
  be alive across the whole window or the composition is refused with
  the clip to extend. A clip that enters is held at the join's first
  state before its window and a clip that leaves at its last state
  after it.
- \`camera\`: \`{ "moves": [...] }\`, each move \`id\`, \`kind\`, \`from\`,
  \`to\` (its own window) and \`props\`. A move acts only inside its
  window; overlapping moves add \`x\`, \`y\` and roll and multiply zoom.
  A clip on a track of depth \`d\` is shifted by \`-x/d\`, scaled by
  \`1 + (zoom - 1)/d\` and blurred by its distance from the focus, so
  tracks at different depths move at different speeds (parallax).
- \`finish\`: steps on every output frame after the blur average, in
  the order listed, each \`id\`, \`kind\`, optional \`from\` and \`to\`
  (frames) and \`props\`. They run on the finished picture in linear
  light, so a still frame from \`capture\` shows what the file shows.
- \`cues\`: sound, each \`id\`, \`source\`, \`role\` (\`bed\` or
  \`effect\`), \`at\` (frame), \`to\` (bed end), \`gainDb\`,
  \`fadeInFrames\`, \`fadeOutFrames\`.

Joins, camera moves and finish steps are listed with their families
below; each has a worked entry to copy.

Every piece of text is \`{ "text": "...", "lang": "en" }\` or
\`"ar"\`; \`\\n\` breaks a line. Frame numbers inside a component's
own properties (\`delay\`, \`from\`, \`to\` of a caption word) count
from the first frame of its clip.

A composition is refused, with the clip, the property and what is
allowed, before anything renders. Render with \`pnpm --filter
@payroll/marketing-studio render composition.json out.mp4\`; sound is
mixed from the cues to -14 LUFS with a true peak under -1 dBTP.

## Where things sit, and when

- A component's \`y\` is a fraction of the safe zone's height (0 top, 1
  bottom). The picture's \`zone\` is a band of the whole frame's
  height. Text components do not know about each other: keep their
  \`y\` values apart, allowing a line's height as its size times 1.1
  (Arabic 1.3, and Arabic sizes are multiplied by the font scale).
- Frame numbers in properties count from the clip's first frame, plus
  its \`preroll\`. Type arrives from invisible at the start of its own
  timeline: give the first clip a \`preroll\` at least as long as its
  build if the first frame of the piece must already be composed.
- Text over a picture: no plate is laid behind words. Place the block
  where the picture is calm, give it weight and size, and set \`panel:
  solid\` for a flat designed panel (radius, padding from the type
  size, one soft shadow) where the picture cannot be calmed. Put text
  clips on a higher layer than the picture they sit on.
- Clearance: two text clips on screen together must have 48 px (2.5 per
  cent of the height) between their text, or the composition is
  refused with the pair named; move one with \`y\`.
- Changing text (a count, a caption word) changes on whole frames and
  is never blurred by averaging values; motion blur applies to
  position, scale and opacity only.
- Reading time: about 0.3 s plus 0.25 s a word in English and 0.3 s a
  word in Arabic, plus 0.5 s when both languages share a frame
  (end-cards.md has the arithmetic). Moving text must be at rest
  before that time starts.
- A photograph or footage wider than 9:16 is cropped; \`focusX\` and
  \`focusY\` of the picture choose which part stays.

## Fonts

${fonts}

## Easing names

\`linear\`, \`standard\`, \`decelerate\`, \`accelerate\`, \`emphasised\`,
\`emphasisedOut\`, \`expoOut\`, \`backOut\` (overshoot: playful only). The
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
- Every character must have a glyph in the fonts of its language,
  or the composition is refused (no silent fallback font).
- A scene needs real or generated picture material; there is no
  component that draws a product or a scene.
- Liquid and smoke are never drawn by code, and no object or scene is:
  a liquid or 3D component takes a supplied model, a Blender render or a
  generated plate, or it is refused.
- A component may return SVG nodes (\`svg\`, \`g\`, \`path\`, \`rect\`,
  \`circle\`, \`line\`, \`defs\`, gradients, \`mask\`, \`clipPath\`) with an
  \`attrs\` record; the page builds them in the SVG namespace.

`;
