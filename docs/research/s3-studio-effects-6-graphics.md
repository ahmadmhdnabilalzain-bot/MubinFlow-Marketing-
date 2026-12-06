# Studio effects, family 6: graphics, data and brand elements

Part of `s3-studio-effects.md`. 30 fps. Legend and short addresses in
the index.

Shared rules for the family:

- Brand elements are used as supplied: a guarded logo is never squashed,
  skewed, recoloured or glowed; the reveal ends exactly on the artwork
  (pack logo-reveals checks).
- Data that moves must not mislead: axes start at zero for bars, one
  scale per chart, final values equal the data (pack animated-data).
- Arabic pieces: numerals follow the brand sheet (Western or Arabic-
  Indic), chart category order reads right to left, bar and line charts
  mirror their time axis only when the sheet says so.
- 9:16: lower thirds sit above the platform's bottom controls; charts
  are redrawn vertical, not squeezed.
- Test from frames: final frame vs a static render of the same data
  (difference 0); first frame blank or neutral; text contrast 4.5 to 1.

## G1 `gfx.stroke-draw`: lines draw on and trim

- Sees: a line, outline or path is drawn from nothing along its length,
  or a segment travels along it; copies repeat with offset.
- Params: path, stroke width 2 to 8 px at 1080, cap round or butt, trim
  start 0 to 100 per cent, trim end 0 to 100 per cent, offset 0 to 360
  degrees or path length, repeat count 1 to 12 with per-copy offset
  and opacity step, taper, gradient along the stroke.
- Time: draw 15 to 30 frames on (0.2, 0, 0, 1); travelling segment on
  linear; stagger between copies 2 to 4 frames.
- Use: underlines, routes, outlines of shapes, brand patterns. Misuse:
  traced raster logos (wobbly edges); trim on a fill with no stroke.
- AR: Arabic underlines draw from the right.
- Test: drawn length vs time follows the curve within 1 per cent of the
  path length; end frame equals the full path.
- Seen: shape layers with Trim Paths start, end, offset and Repeater
  are named features of professional tools [S AE]; the open format
  Lottie carries trim paths [K: lottie-web MIT, spec open]; SVG
  `stroke-dashoffset` [K].
- OSS: yes (SVG dash technique, lottie-web MIT) [V NPM].

## G2 `gfx.counter`: a number counts to its value

- Sees: a figure rolls or counts up to a final value, then holds.
- Params: from, to, decimals, format (grouping, unit, currency), style
  count (digits tick) or roll (odometer columns), duration 30 to 60
  frames, tabular figures on, direction of change, overshoot none.
- Time: count on (0.16, 1, 0.3, 1) [E]; the last digit settles within
  6 frames; hold at least 30 frames; no moving figure during the
  reading time of a claim.
- Use: statistics, results, prices dropping. Misuse: counting a claim
  or a legal figure (pack restraint: those stay still); proportional
  figures that jitter.
- AR: choose the numeral set by sheet; mixed text keeps number
  direction (digits left to right inside Arabic text); the unit sits
  at the language-correct side.
- Test: value at each frame is monotone; last frame equals the string
  exactly; digit width constant (tabular) so the box does not move.
- Seen: counters in infographic and promo templates [S MK]; the pack
  animated-data counter rules.
- OSS: yes.

## G3 `gfx.chart-grow`: bars, lines, donuts and maps that build

- Sees: bars rise from the baseline in sequence, a line draws, a donut
  sweeps, route lines grow over a map; labels appear after.
- Params: type (bar, line, donut, route), series data, stagger 2 to 4
  frames per bar, grow 12 to 18 frames, axis labels, value labels after
  growth, highlight series, map tile source (licensed) and projection.
- Time: bars on (0.2, 0, 0, 1) (grow on a standard curve), line draw on
  linear or standard; labels in 6 frames after the mark settles.
- Use: results, comparisons, growth. Misuse: truncated axes, 3D bars,
  pies with many slices, animated comparisons that change scale mid-way.
- AR: category order and labels right to left; map labels in Arabic
  need an Arabic-capable tile or our own labels.
- Test: bar heights at the end equal data scaled within 1 px; no frame
  where a bar exceeds its final value (no overshoot on data).
- Seen: animated charts in editors and template packs [S MK]; d3 as a
  general library [K: BSD-style, ISC for d3-shape; check].
- OSS: yes (d3 modules).

## G4 `gfx.callout`: a mark that points at the thing

- Sees: a circle, underline, box, bracket or arrow is drawn around or
  to an element; a leader line runs to a short label.
- Params: kind (circle, underline, box, bracket, highlight, crossed-
  off), roughness 0 to 2 (hand drawn) or 0 (clean), stroke 2 to 5 px,
  padding 6 to 16 px, label offset, leader line with elbow, colour.
- Time: draw 9 to 15 frames; label fades 6 frames after the line ends;
  hold 30; exit 6.
- Use: product features, screens, maps, before and after. Misuse: more
  than 3 per beat; callouts covering the thing they point at.
- AR: bracket and arrow direction mirrored; label right-aligned.
- Test: bounding box of the mark contains the target with padding in
  the range; label inside the safe zone.
- Seen: hand-drawn annotation effects [V NPM: rough-notation MIT];
  pack callouts-and-highlights.
- OSS: yes (rough-notation MIT) [V NPM].

## G5 `brand.lower-third`: name and role bar

- Sees: a bar or plate with a name and a role slides or wipes in at the
  lower part of the frame, holds, leaves.
- Params: layout (bar, plate, underline, none), name and role (up to 28
  and 40 characters), bilingual pair, accent block 6 to 16 px, margin
  from safe zone, hold 90 to 150 frames, enter 12, exit 9.
- Time: plate wipes on (0.2, 0, 0, 1) in 12; name rises with T1
  after 3 frames, role after 6; exit reverse in 9 [E, pack].
- Use: speakers, locations, products. Misuse: on top of captions;
  inside the platform controls.
- AR: block on the right edge, text right aligned, Arabic name first
  when Arabic leads; role on the second line.
- Test: plate within safe zone at all frames; no overlap with the
  caption zone.
- Seen: marketplace lower-third packs list animated bars, titles and
  MOGRT versions [S MK: Envato listings]; Wikipedia definition
  [V WP/Lower_third].
- OSS: yes.

## G6 `brand.logo-reveal`: the mark appears, five ways

- Sees: the mark resolves by fade-settle, mask wipe, stroke draw-on,
  one light sweep, or assembly of supplied parts, then holds.
- Params: recipe, supplied vector or raster at the target size,
  duration 15 to 24 frames, hit frame, hold 30 to 36 frames, optional
  sound hit on the hit frame, clear space, background plate.
- Time: fade 9 and scale 96 to 100 over 15; mask wipe 12 to 18; draw
  18 to 24 then fill 6; sweep 12; assemble 12 to 18 with stagger 2
  [P pack logo-reveals].
- Use: close and open of pieces. Misuse: distortion, squash, spin of a
  guarded mark; long reveals; a mark on busy picture without a plate.
- AR: wipe direction follows the lockup language; the Arabic wordmark
  is one part.
- Test: final frame difference to the artwork under 1 per cent on the
  box; last 6 frames identical; colours within 2 levels.
- Seen: logo-reveal packs are among the marketplace's top categories
  (particles, glass, liquid, 3D extrusions) [K, S MK]; the pack.
- OSS: yes for the five recipes; particle reveals use tsparticles
  (MIT) [V NPM].

## G7 `brand.end-card`: logo, line, contact, call to action

- Sees: the last 2 to 4 seconds: logo, one line, URL or handle, one
  call to action, in a calm composition on the brand background.
- Params: layout (centre, split), logo size, line, button shape (pill),
  contact lines (never moving), hold 60 to 120 frames, background
  (flat, picture with plate, gradient), QR option.
- Time: elements in series 6 frames apart, 9 frames each; hold at
  least 60 frames with no movement of contact text [E, pack end-cards].
- Use: every piece. Misuse: five calls to action; contact detail
  that animates; text inside platform interface zones.
- AR: layout mirrored; phone numbers keep their digit order; the handle
  keeps Latin direction inside Arabic lines.
- Test: final 60 frames pixel-identical; all text in the safe zone.
- Seen: end-screen and outro packs [S MK]; the pack end-cards.
- OSS: yes.

## G8 `gfx.offer-badge`: price, discount and sticker elements

- Sees: a circle, burst, ribbon or tag with a price or percentage pops
  into place beside the product and holds.
- Params: shape (circle, 12 to 24 point burst, ribbon, tag), fill from
  palette, text (price, off, new), rotation -12 to 12 degrees, entry
  scale 80 to 100 per cent with overshoot 0 to 5 per cent (level 3),
  tiny idle wobble none by default, shadow 20 to 30 per cent.
- Time: pop 9 frames on (0.34, 1.56, 0.64, 1) at level 3 or 4, else on
  (0, 0, 0, 1); hold; exit 6.
- Use: retail, food, real estate offers. Misuse: a figure that is not
  true or not legal in the market (price claims need sign-off); the
  price animating while read.
- AR: badge position mirrored; figure with currency in the correct
  order for Arabic copy; confirm by a native reader (viewer question).
- Test: figure text static after the entrance; contrast 4.5 to 1.
- Seen: product-promo packs include price tags and badges [S MK];
  sticker pops in short-video editors [K].
- OSS: yes.
