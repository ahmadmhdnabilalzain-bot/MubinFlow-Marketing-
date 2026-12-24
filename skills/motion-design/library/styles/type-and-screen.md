# Styles: type, screens and eras

Read when words, an interface or a period look lead the piece.
[Which style](index.md) says which to pick.

Code draws lettering only: a figure, drawing, object or texture named
here is made by a picture model or supplied, and code only moves it. Plain
colour fields, gradients, wipes and bars of real figures may be code.

## Reaction captions

- Fits: cafe, pet, family or food moments on real footage. Not for:
  health, finance, property or anything solemn. [judgment]
- Recognised by: fat rounded words with a thick light outline and a
  coloured outer line, popping beside what happens, small drawn marks.
  [S50001]
- Build: `active-caption` or `phrase-stack` over footage, with a
  `gfx-badge` or a callout for the drawn mark; keep clear of faces.
  [judgment]
- Timing: scale 0 to 1.15 to 1.0 in about 8 frames, letters 2 frames
  apart in Latin only; appear 2 to 3 frames after the moment. [S50001]
- Faults: a caption every second; captions on the mouth. [judgment]
- Arabic: pop the whole word, never letter by letter; a rounded or
  soft Arabic face with the same double outline. [judgment]

## Sticker explainer

- Fits: facts about a product or a trade, compared by numbers.
  Not for: a mood film. [judgment]
- Recognised by: photographs cut out with a thick white edge, flat
  icons and exact charts on one large canvas, long camera moves, a new
  element with every sentence. [S50001]
- Build: one oversized canvas with a camera transform; cutouts with a
  white edge of 8 to 12 px; `gfx-chart` and `gfx-counter` for numbers
  that must be true. [S50001][judgment]
- Timing: two or three colours and one accent; each camera move eases
  long, 20 to 30 frames; each chart grows with its spoken line.
  [S50001][judgment]
- Faults: a chart not to scale; a figure with no source. [judgment]
- Arabic: lay the canvas so the path runs right to left and Arabic
  labels sit at the right end of their leader lines. [judgment]

## Retro neon

**Study only: a neon look is banned (4sd) and is never offered.** Take the
timing and the finish; the lettering is lit quietly, with no tube glow.

- Fits: a gaming lounge, a car wash, a nostalgia night, a fitness
  class. Not for: banking, health or family services. [judgment]
- Recognised by: a grid running to the horizon, a striped sun, chrome
  or neon-tube lettering, tape noise and scan lines. [S50001]
- Build: a generated or supplied grid and sun, moved by frame number;
  on the lettering two glows, one
  tight of about 4 px and one wide of about 30 px; `glitch` and
  `light-sweep` for the finish. [S50001]
- Timing: one title slam near two thirds of the piece; a tape stumble,
  at most twice, drawn as jitter on new frames at 30 a second, never
  held frames (5ai). [S50001]
- Faults: flashing above three a second; glow that eats the letters.
  [judgment]
- Arabic: neon-tube stroke along the whole shaped word; keep the chrome
  fill off thin joins. [judgment]

## Pixel art

- Fits: a games shop, a youth event, a nostalgic offer. Not for:
  anything that must look precise or premium. [judgment]
- Recognised by: large hard pixels, a small palette, stepped sprite
  frames, layered scrolling, no smoothing. [S50001]
- Build: draw at 320 by 180 (or 180 by 320) and scale up by whole
  numbers with nearest-neighbour; move by whole pixels. [S50001]
- Timing: walk cycles move and redraw at 30 new frames a second
  (5ai); steps instead of eased curves. [S50001]
- Faults: a blurred upscale; sub-pixel drift; new designs that look
  like a known game's characters. [judgment]
- Arabic: use a true Arabic pixel face that joins, or set Arabic
  smooth above the pixel art. [judgment]

## Interface overlay

- Fits: a tech product, smart-home, fleet or analytics story, drawn as
  an invented screen. Not for: any piece that could read as security,
  police or surveillance work. [judgment]
- Recognised by: thin cyan or one-colour linework, rings, brackets that
  snap onto a subject, numbers that roll and settle. [S50001]
- Build: stroke draw-on in layers, seeded data, a bracket scaling 1.4
  to 1.0 with a fast out; label every figure as illustration unless
  real. [S50001][judgment]
- Timing: digits roll 3 to 5 frames before settling; one alert colour
  change at the peak. [S50001]
- Faults: tiny text nobody can read on a phone; a fake map of real
  places. [judgment]
- Arabic: keep figures in one digit system per version; mirror the
  panel order, not the rings. [judgment]

## Dark keynote

- Fits: a launch of a device, app or premium service, one claim a
  screen. Not for: a busy menu of offers. [judgment]
- Recognised by: near black, one product lit from the side, one huge
  short line or number, a long hold with a slow push. [S50003]
- Build: `phrase-stack` or `gfx-counter` on a dark ground, one
  `light-sweep` across the product; no particles. [judgment]
- Timing: a line rises in 12 to 18 frames and stays 1.8 s or more;
  three lines in ten seconds at most. [judgment]
- Faults: crushed blacks that hide the product on a dim phone; thin
  white type. [judgment]
- Arabic: one line, larger than the Latin, centred or set from the
  right; no tracking added. [judgment]

## Swiss type grid

- Fits: a consultancy, an exhibition, a results or dates announcement.
  Not for: a playful or family offer. [judgment]
- Recognised by: a visible column grid, one sans family in two weights,
  flush setting, one accent colour, type that moves along the grid.
  [S50003]
- Build: `type-in-motion` kinds with rules drawn by `underline`; every
  block starts on a column line. [judgment]
- Timing: moves of 10 to 14 frames, ease in and out, stagger 3 frames;
  the final poster holds with a slow push
  from 1.00 to 1.03. [judgment]
- Faults: centred blocks that ignore the grid; more than two weights.
  [judgment]
- Arabic: build the grid from the right and check the Arabic face's
  optical size against the Latin. [judgment]
