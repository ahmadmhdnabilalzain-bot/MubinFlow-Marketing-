---
name: studio-catalogue
description: >-
  The product's own studio: how to write a composition (canvas, tracks,
  joins, camera, finish) and every component, join, camera move and
  finish step it offers, with properties and worked examples. Read when
  a piece is to be composed rather than animated from nothing.
---

# Studio catalogue

Generated from the families of `packages/studio` by `npm run gen`.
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
  `sequence`, `sound`), `path` (a sequence is numbered files, such
  as `frames/%05d.png`); footage and sequences may carry `fps` and
  `alpha` (keep transparency: a PNG sequence, or WebM or MOV with
  alpha, placed over or under type by the overlay component).
- `render` (optional): `blurSamples` (sub-frames averaged for motion
  blur, 1 is off), `shutter` (share of the frame interval, 0.05 to
  1) and `scale` (internal scale; 2 gave no visible gain on text).
- `tracks`: each `id`, `clips`, `depth` (camera depth, 0.25 to 20,
  default 1; larger is farther, so the camera moves it less) and
  `fixed` (default false; a fixed track is never moved by the
  camera: put text that must stay put there); a clip is `id`,
  `component`, `from` and `to` (first and last frame, inclusive),
  optional `layer` (higher is in front; default is the track's
  position), optional `preroll` (frames of the clip's own timeline
  already played at its first frame: `preroll` 20 makes a clip that
  starts settled, so the first frame of the piece, its thumbnail, is
  composed), and `props`.
- `joins`: transitions between two clips, each `id`, `kind`,
  `out` and `in` (clip ids), `at` (first frame), `frames` (the
  window is `at` to `at` + `frames` - 1) and `props`. Both clips must
  be alive across the whole window or the composition is refused with
  the clip to extend. A clip that enters is held at the join's first
  state before its window and a clip that leaves at its last state
  after it.
- `camera`: `{ "moves": [...] }`, each move `id`, `kind`, `from`,
  `to` (its own window) and `props`. A move acts only inside its
  window; overlapping moves add `x`, `y` and roll and multiply zoom.
  A clip on a track of depth `d` is shifted by `-x/d`, scaled by
  `1 + (zoom - 1)/d` and blurred by its distance from the focus, so
  tracks at different depths move at different speeds (parallax).
- `finish`: steps on every output frame after the blur average, in
  the order listed, each `id`, `kind`, optional `from` and `to`
  (frames) and `props`. They run on the finished picture in linear
  light, so a still frame from `capture` shows what the file shows.
- `cues`: sound, each `id`, `source`, `role` (`bed` or
  `effect`), `at` (frame), `to` (bed end), `gainDb`,
  `fadeInFrames`, `fadeOutFrames`.

Joins, camera moves and finish steps are listed with their families
below; each has a worked entry to copy.

Every piece of text is `{ "text": "...", "lang": "en" }` or
`"ar"`; `\n` breaks a line. Frame numbers inside a component's
own properties (`delay`, `from`, `to` of a caption word) count
from the first frame of its clip.

A composition is refused, with the clip, the property and what is
allowed, before anything renders. Render with `pnpm --filter
@payroll/marketing-studio render composition.json out.mp4`; sound is
mixed from the cues to -14 LUFS with a true peak under -1 dBTP.

## Where things sit, and when

- A component's `y` is a fraction of the safe zone's height (0 top, 1
  bottom). The picture's `zone` is a band of the whole frame's
  height. Text components do not know about each other: keep their
  `y` values apart, allowing a line's height as its size times 1.1
  (Arabic 1.3, and Arabic sizes are multiplied by the font scale).
- Frame numbers in properties count from the clip's first frame, plus
  its `preroll`. Type arrives from invisible at the start of its own
  timeline: give the first clip a `preroll` at least as long as its
  build if the first frame of the piece must already be composed.
- Text over a picture: no plate is laid behind words. Place the block
  where the picture is calm, give it weight and size, and set `panel:
  solid` for a flat designed panel (radius, padding from the type
  size, one soft shadow) where the picture cannot be calmed. Put text
  clips on a higher layer than the picture they sit on.
- Clearance: two text clips on screen together must have 48 px (2.5 per
  cent of the height) between their text, or the composition is
  refused with the pair named; move one with `y`.
- Changing text (a count, a caption word) changes on whole frames and
  is never blurred by averaging values; motion blur applies to
  position, scale and opacity only.
- Reading time: about 0.3 s plus 0.25 s a word in English and 0.3 s a
  word in Arabic, plus 0.5 s when both languages share a frame
  (end-cards.md has the arithmetic). Moving text must be at rest
  before that time starts.
- A photograph or footage wider than 9:16 is cropped; `focusX` and
  `focusY` of the picture choose which part stays.

## Fonts

Tested pair: IBM Plex Sans and IBM Plex Sans Arabic (SIL Open Font Licence
1.1). Use scale 1.17 on the Arabic entries, the value measured for this pair.
Entries, with paths relative to the studio package:

- id `plex`, en, weight 400:
  `assets/fonts/IBMPlexSans-Regular.woff2`
- id `plex`, en, weight 700:
  `assets/fonts/IBMPlexSans-Bold.woff2`
- id `plex-ar`, ar, weight 400:
  `assets/fonts/IBMPlexSansArabic-Regular.woff2`
- id `plex-ar`, ar, weight 700:
  `assets/fonts/IBMPlexSansArabic-Bold.woff2`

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
- Every character must have a glyph in the fonts of its language,
  or the composition is refused (no silent fallback font).
- A scene needs real or generated picture material; there is no
  component that draws a product or a scene.
- A component may return SVG nodes (`svg`, `g`, `path`, `rect`,
  `circle`, `line`, `defs`, gradients, `mask`, `clipPath`) with an
  `attrs` record; the page builds them in the SVG namespace.

## Families

Components, joins (transitions between two clips), camera moves and finish
steps, by family. Open the file of the family you need.

### Type in motion

- [headline](type-in-motion.md#headline): The hook or hero line of a beat,
  built by line, by word or (Latin only) by letter, at rest before it is read.
- [kinetic-line](type-in-motion.md#kinetic-line): One line that tracks open
  and scales into place with a small eased overshoot; the line that carries a
  beat.
- [highlight](type-in-motion.md#highlight): A line with one word marked by a
  growing bar, an underline or a colour wipe, from the reading start.
- [counter](type-in-motion.md#counter): A figure that counts from one value to
  another in digits of fixed width, so nothing shifts while it runs.
- [bilingual-pair](type-in-motion-2.md#bilingual-pair): The same line in
  English and Arabic stacked in one frame, one box and one size, the leader
  first and the second 6 frames later.
- [caption](type-in-motion-2.md#caption): A caption line timed to word
  timings: a page of words, the spoken word lit and nudged, the rest dimmed
  until said.
- [fact-list](type-in-motion-2.md#fact-list): A short stack of facts, one per
  line, each arriving after the one before with a dot or a rule at its reading
  start: the three facts of a listing, the three benefits of an offer.
- [text-mask](type-in-motion-2.md#text-mask): Giant letters filled with the
  picture: footage or a photograph shows through the words. No plate is laid
  on the picture.
- [line-rise](type-in-motion-3.md#line-rise): Lines of a hero claim or price
  slide up out of a clipped slot, one after another, with no fade: the line
  looks cut from the page by its edge.
- [word-cascade](type-in-motion-3.md#word-cascade): A speech-led line or value
  proposition whose words arrive one after another, each starting before the
  last has settled, so the line reads as one gesture.
- [phrase-stack](type-in-motion-3.md#phrase-stack): Two to five short lines
  set as one justified poster block: every line is sized to the same width and
  arrives from its own slot in rhythm. Hooks and one-line offers.
- [active-caption](type-in-motion-3.md#active-caption): Speech-led captions
  for 9:16 viewed on mute: two to four words stand on screen, the spoken word
  takes the accent and a pill slides from word to word.
- [text-range](type-in-motion-4.md#text-range): One animator behind many
  looks: a window travels over the lines, words or letters and pushes each
  unit it covers away from rest by an offset, scale, turn, opacity or blur.
  The default shape sweeps the window off the end so units settle in order,
  softly.

### Transitions and joins

- [dissolve](joins.md#dissolve-join): An eased cross-fade from one clip to the
  next: the quiet join for a change of scene or of thought, with no motion of
  its own.
- [whip-blur-push](joins.md#whip-blur-push-join): A fast push: the old picture
  is dragged out of the frame on a directional blur and the next arrives on
  the same blur, settles, and comes to rest slightly larger than it finishes.
- [shape-wipe](joins.md#shape-wipe-join): A geometric edge sweeps the frame
  and the next picture arrives behind it: a circle opening from a point, an
  iris closing on one, a rectangle, a clock sweep, a diagonal or slices. Set
  the origin on the product or the mark so the wipe has a reason.
- [zoom-through](joins.md#zoom-through-join): The camera dives into the frame:
  the old picture scales up into a point, softens and goes to light, and the
  next appears at that point, a little large, and settles.
- [cover-reveal-slide](joins.md#cover-reveal-slide-join): Panels that slide:
  the new picture slides over the old (cover), the old slides off the new
  (reveal), or both move together with the old a little slower (push), with a
  soft shadow on the edge that moves.
- [flash-and-leak](joins.md#flash-and-leak-join): A pass of light over a cut:
  the old picture is replaced by the new on the brightest frame and the light
  falls away. A flash fills the frame; a leak is a warm band that sweeps
  across it. The timing of the piece does not change.
- [luma-matte-wipe](joins-2.md#luma-matte-wipe-join): A texture decides where
  the next picture arrives: it shows first where the matte is dark and last
  where it is light, through a threshold that rises across the window. The
  mattes are made here from a seed (cloud, grain, streaks), so no stock matte
  and no licence is involved.
- [shape-match](joins-2.md#shape-match-join): A match cut with an assist: a
  shape in the old picture (a lid, a ring, a door, a screen) and a similar one
  in the new are lined up on the cut, so the cut is invisible, and the new
  picture then settles to its own place over the window, which hides the small
  mismatch. The cut falls on the second frame of the window.

### Camera and depth

- [push](camera.md#push-camera-move): A slow push in (or out) with an optional
  drift, from the camera at rest to the end state on a curve, then held.
  Tracks at different depths move by different amounts, which gives parallax;
  set focus and aperture for depth of field.
- [shot](camera.md#shot-camera-move): One named camera move over a whole shot:
  push in, pull out, truck left or right, pedestal up or down, or a slight
  roll. Planes at other depths move by their own share, so a layered shot has
  parallax. Slow, ends at rest, and the zoom needed to keep the picture
  covering the frame is worked out for you (trucks, pedestals and rolls start
  already framed in). Give the move the window of the whole shot: outside its
  window the camera is neutral.
- [parallax](camera.md#parallax-camera-move): A slow push with a sideways
  truck for a layered shot. Each track is moved by its own depth, so the
  foreground travels furthest, the hero less, the ground least: the planes
  slide against each other and the picture gains depth. Depths to use:
  foreground 0.7, hero 1, mid 1.6, far 3.3 (PLANE_DEPTHS). The covering zoom
  is worked for the nearest plane so no plate shows its edge.
- [dolly-zoom](camera.md#dolly-zoom-camera-move): The dolly zoom: the subject
  holds its size while the world behind it swells (the camera backs away and
  the lens zooms in) or collapses. Built for a layered shot: put the subject
  on a fixed track, which the camera never moves, and the backdrop on a track
  of depth "plane"; the backdrop is moved by the exact dolly-zoom law for that
  depth.
- [handheld](camera.md#handheld-camera-move): A camera that is never quite
  still: slow drift and breath, a hair of roll, as if held by hand, and
  optionally one hit that shakes and settles. Seeded, so the same numbers give
  the same shot. It fades in and out at the ends of its window, and the
  covering zoom is worked for the movement. Keep type on a fixed track.
- [focus-pull](camera.md#focus-pull-camera-move): A rack focus: one plane
  sharp, the others softly blurred by their distance from it, and focus moves
  from one plane to another in a short pull, holding before and after. The
  blur is by depth (a plane twice as far from the focus is twice as soft), not
  one flat blur. Does not move the picture.

### Picture

- [picture](picture.md#picture): A photograph or a footage clip cover-fitted
  under the type, with a slow eased push or drift and a simple grade. Text
  clips carry their own soft plate measured from this picture.
- [overlay](picture.md#overlay): A picture placed over or under the rest: a
  numbered image sequence or a video with alpha (a 3D render, a particle pass,
  a product cut-out) or a still, positioned, scaled and blended. Transparent
  pixels show what is behind.
- [glow](picture.md#glow): A soft pool of light drawn on a canvas, screened
  over the picture: warms a corner, lifts a product, or breathes slowly behind
  type. Also the reference for plugging a canvas drawing in as a component.
- [mask-reveal](picture.md#mask-reveal): A shape opens to show the picture: a
  rounded box, a circle or a slit grows from a point, a line or the
  reading-start edge, and the picture inside settles from a slightly larger
  scale. An optional line traces the edge as it opens.
- [split-grid](picture-2.md#split-grid): Two, three, four or six pictures in a
  grid that fills the frame, revealed tile by tile in reading order; one tile
  can then expand to the full frame. For ranges, before and after, and walls
  of customer pictures.
- [speed-ramp](picture-2.md#speed-ramp): Footage that changes speed inside one
  clip: it runs at its own pace, eases down into a slow hero moment (with a
  slight push-in) and eases back out. Rates move on smooth ramps; the frame
  shown is the exact integral of the rate, so nothing repeats or skips outside
  the ramp.
- [text-matte](picture-2.md#text-matte): A heavy word as a window onto the
  picture: footage or a photograph, slowly drifting and growing, shows only
  through the letters; around them is a solid panel colour that belongs to the
  layout. Lines open from the reading-start side, one after the other; Arabic
  is set whole by the renderer, never split.
- [cutout-in-scene](picture-2.md#cutout-in-scene): A product cut-out (a
  transparent image the host supplies) set on a plate photograph so it sits
  there: a soft contact shadow under its base, a longer cast shadow, a faint
  fading reflection, a thin rim light and a brightness and saturation match to
  the plate. It rises into place as it arrives.

### Finish

- [vignette](finish.md#vignette-finish): Darkens the corners in linear light,
  smoothly, to hold the eye on the middle of the frame.
- [grade](finish.md#grade-finish): One colour decision for the whole piece:
  lift, gamma, gain, a gentle S-curve, saturation, warmth and a tint in the
  shadows and highlights. Can protect one brand colour.
- [grain](finish.md#grain-finish): Fine film grain, new on every frame and
  made from the frame number: it removes the smooth digital look and hides
  banding in gradients.
- [bloom](finish.md#bloom-finish): Bright areas spread a soft light into their
  surroundings: a screen, glass or a metal edge feels lit.
- [halation](finish.md#halation-finish): A soft red-orange halo around bright
  points and edges, as light does inside film: a warm, nostalgic, expensive
  edge.
- [optics](finish.md#optics-finish): A lensed picture: the edges split a
  little in colour (red out, blue in) and the frame bends slightly, centre
  untouched.
- [light-sweep](finish.md#light-sweep-finish): One soft band of light crosses
  the picture and lights what is bright in it (a product, metal, glass, a logo
  plate), then is gone before the hold.
- [glitch](finish-2.md#glitch-finish): A short digital break of 3 to 6 frames:
  bands of the picture slip sideways, red and blue part, then it is clean.

### Graphics and data

- [gfx-stroke](graphics.md#gfx-stroke): A line, outline or path drawn from
  nothing along its length, or a segment that travels along it, with echoes
  that follow at an offset. Arabic lines draw from the right.
- [gfx-chart](graphics.md#gfx-chart): Bars, a line or a donut that build mark
  by mark on a solid designed panel: zero baseline, one scale, no overshoot,
  the value of each mark in after it settles. Arabic reads right to left;
  portrait gets rows, not squeezed columns.
- [gfx-callout](graphics.md#gfx-callout): A mark drawn round or to the thing
  it points at (a circle, underline, box, bracket, highlight or cross), with a
  leader line to one short label on a solid pill.
- [gfx-badge](graphics-2.md#gfx-badge): A circle, burst, ribbon or tag with a
  price or percentage that pops into place beside the product and then holds
  still.
- [gfx-counter](graphics-2.md#gfx-counter): A figure that rolls to its value,
  odometer style, on a solid panel with a label, then holds exactly on the
  final figure. Digits keep one width, so nothing shifts.

### Brand

- [lower-third](brand.md#lower-third): A name and role card that wipes in from
  the reading start and out again, mirrored for Arabic.
- [end-card](brand.md#end-card): The last card: brand mark, one action line,
  an address in a pill, then terms; laid out by rule and at rest in 24 frames,
  with the ground there at frame 0.

### Recipes

- [recipe-hook-rise](recipes.md#recipe-hook-rise): Recipe H1: the hook in two
  short lines that rise in turn, 12 frames each, 3 apart, on the expo-out
  curve; at rest by frame 18.
- [recipe-hook-cascade](recipes.md#recipe-hook-cascade): Recipe H2: one
  question or promise whose words land from the reading start, 3 frames apart,
  10 frames each; at rest by frame 40.
- [recipe-price-count](recipes.md#recipe-price-count): Recipe P3: a price that
  counts up to its true figure in 30 frames with the currency before it;
  static for the rest.
- [recipe-offer-badge](recipes.md#recipe-offer-badge): Recipe O1: an offer in
  a burst that pops in 9 frames and then stays still, three per cent
  overshoot.
- [recipe-list-reveal](recipes.md#recipe-list-reveal): Recipe L1: up to four
  facts, each 14 frames, 8 apart, from the reading start with a short rule as
  the marker.
- [recipe-proof-figure](recipes.md#recipe-proof-figure): Recipe R1: one true
  figure rolled in 36 frames on a panel with its label; the label is what is
  counted.
- [recipe-key-word](recipes.md#recipe-key-word): Recipe H4: one word in a line
  is underlined 14 frames after the line is at rest, from the reading start.
- [recipe-close-card](recipes-2.md#recipe-close-card): Recipe E1: the last
  card, mark then action then address then terms, laid out by the end-card
  rule; at rest in 24 frames and held.
- [recipe-name-strap](recipes-2.md#recipe-name-strap): Recipe P5: a name and
  role plate that wipes in 14 frames and out 10, mirrored for Arabic.
- [recipe-bilingual-line](recipes-2.md#recipe-bilingual-line): Recipe A1: the
  same line in English and Arabic, the leader first and the second 6 frames
  later, one size.

### Write-on

- [write-on](write-on.md#write-on): One word or short line is written on: its
  edge is drawn shape after shape from the side it is read from (left for
  English, right for Arabic), then filled; the last frame is the plain word.

### Path and shape morph

- [path-morph](path-morph.md#path-morph): One closed outline turns into
  another, such as a logo mark into a circle and back. Both are resampled to
  the same number of points and matched at the start, so the in-between shapes
  stay clean.

### Data race

- [data-bar-race](data-race.md#data-bar-race): A ranking that changes over
  steps: rows grow and overtake one another on a single fixed scale, each row
  in its own slot (no two bars overlap), the step title above. Arabic reads
  right to left, bars growing from the right.

### Warped type

- [text-warp](text-warp.md#text-warp): A hero line bent along an arc, a
  travelling wave, a flag pinned where reading starts, or a bulge. The line is
  drawn whole and then moved, so Arabic stays joined; it eases in from flat.

### Stylise

- [halftone](stylise.md#halftone-finish): Prints the frame as a screen of
  round dots on paper, bigger where the picture is darker: a newsprint or
  poster look that holds on moving footage.
- [dither](stylise.md#dither-finish): Cuts the frame to a few tones and breaks
  the steps up with a Bayer screen or Atkinson error spread: a chunky,
  early-screen look, in two inks or in colour.
- [posterise](stylise.md#posterise-finish): Cuts the frame to a few flat
  tones: a screen-print or cel look with the colours kept, or in tone only.
- [ink-edge](stylise.md#ink-edge-finish): Draws ink outlines along the edges
  of the picture, and can flatten the tones under them: a cel or comic-panel
  look.

### Map route and globe arcs

- [geo-route](geo.md#geo-route): A route drawn from one UAE city to another on
  a flat map, with a dot at its head and both city names in English or Arabic.
- [geo-globe](geo.md#geo-globe): A globe over the UAE with arcs drawn between
  its cities, each arc ending on its city, the globe turning slowly.

### Particles

- [particles](particles.md#particles): Confetti that bursts and falls, dust
  that drifts and glints, or sparks that fly and die, drawn on one canvas over
  the picture. Seeded: the same seed is the same frames. The count never
  passes the cap; clamp keeps every particle inside the safe zone.

### Filter-built transitions

- [ripple](joins-fx.md#ripple-join): The picture ripples like water seen
  through a surface: both clips are bent by the same seeded noise, the bend
  swells to a peak mid-window and settles, and the new clip fades in behind
  it. Good for a pool, a fountain, a sea view or a reflection leading to the
  next place.
- [liquid](joins-fx.md#liquid-join): The next picture spills over the frame
  through a soft liquid edge, like paint or water running in, while both
  pictures bend slightly. A luxury, hospitality or beauty change of scene that
  wants softness with motion.
- [slices](joins-fx.md#slices-join): The next picture is drawn in through bars
  that open in turn, one from each side, like blinds: a quick, graphic change
  that suits a list, a menu, a set of units or a run of products. Hard edges,
  no blur.
- [iris](joins-fx.md#iris-join): A camera-lens aperture: the next picture
  opens through a many-bladed shape on a point you choose (the product, the
  door, the logo), or the old picture closes into it. It may turn as it goes.
  A classic, clean change of scene.
- [checker](joins-fx.md#checker-join): The next picture grows in as a grid of
  squares, each opening from its own centre: in a wave across the frame, or as
  a checkerboard that fills one colour of squares and then the other. A crisp,
  playful change for retail, tech and product moments.

### Layered 2D character rig

- [puppet](puppet.md#puppet): A flat character made of layers on joints: a
  hand waves, a head nods, a cloth tail swings and settles. The rig is JSON
  (joints with pivots and limits, layers hung on joints); the layers may be
  drawn shapes or pictures from the composition.

### Baked 2D physics

- [physics2d](physics2d.md#physics2d): Icons drop from above the frame, land,
  bounce and stack on the floor of the canvas. The fall is worked out once,
  frame by frame, and played back, so every render matches.

### Flow diagram

- [flow-diagram](diagram.md#flow-diagram): The steps of a process as boxes
  shown one after another, each joined to the next by a line that draws and
  then carries moving dots. Boxes sit on a snake grid so a line is always one
  short run through a gap and never crosses a label. Arabic mirrors the grid
  and reads right to left.

### Track pin

- [track-pin](track-pin.md#track-pin): A label that rides a stored track over
  footage, such as a place name on a moving car or a price tag on a product in
  the hand. It follows the track frame by frame and hides where the track was
  lost.

### Layers made for the order

- [liquid-flow](made.md#liquid-flow): Moving liquid behind or over the
  picture: a pool of liquid metal, a film of oil, a lava lamp or ink drifting
  in water. The order draws the liquid with a real shader before the film is
  rendered and this plays it; it loops without a seam.
- [scene-3d](made.md#scene-3d): A lit 3D object over the picture, filmed by a
  moving camera: a model (bottle, sculpture or block) or a line of extruded
  type, with the camera orbiting, pushing in or flying a curved path through
  keys. The order renders the shot with the 3D engine and this plays the
  frames with their alpha.
- [pinned-label](made.md#pinned-label): A label pinned to a point of the
  picture while the camera moves over it: the order makes a short clip of the
  plate with the camera drifting, follows your point through that clip with
  the tracker, and the label rides the track. Where the tracker loses the
  point the label is hidden, never held.
- [puppet-figure](made.md#puppet-figure): A flat character built from five
  layers on joints (body, head, arm, forearm and a cloth tail) painted in
  colours you choose: it waves, nods, and the tail swings and settles. The
  order builds the rig; you give colours and the motion.

### Story films

- [story-backdrop](story.md#story-backdrop): The moving ground a story film's
  beats stand on: a drifting grid and two soft lights that travel at each
  beat.
- [story-words](story.md#story-words): The words of one beat of a story film,
  set large and tight, rising line by line with one word lit in the accent.
- [story-chat](story.md#story-chat): A message thread arriving on a phone in
  the scene, the moment a story film opens or turns on.
- [story-alerts](story.md#story-alerts): Phone notifications landing on one
  another, for a day that piles up or a system that answers.
- [story-record](story.md#story-record): One record on a card, its rows
  arriving and the decisive one lit: the answer a story film turns to.
- [story-pile](story-2.md#story-pile): Files, sheets and notes landing askew
  under a search, for the moment an answer cannot be found.
- [story-clock](story-2.md#story-clock): A time of day set very large with its
  day: the moment a story happens in.
- [story-end](story-2.md#story-end): The last card of a story film: the
  client's wordmark, one accent rule and the product's name.
- [story-systems](story-2.md#story-systems): Separate systems hanging apart
  with broken links, or flying together into one system with a row for each
  part.
- [story-app](story-2.md#story-app): A customer's own app on a phone in the
  scene: its name and what it does, tile by tile.

### Motion art

- [story-art](art.md#story-art): A whole story drawn as one motion piece from
  a direction: a cast, a carrier, a lock, type that acts and one camera.
- [story-room](art.md#story-room): Large dim shapes of the cast’s colours, far
  behind it.

### Reel summary

- [reel-summary](reel-summary.md): reel and story pieces of the pools.
