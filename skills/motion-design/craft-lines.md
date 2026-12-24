# Motion graphics craft lines

Read when planning, animating or judging a reel, story or video that
has kinetic type (English or Arabic: unit, reveal, reading time), a logo
reveal or sting on an end card, a lower third or name card, a counter,
chart or figure, an interface or screen shot, a dissolve, wipe or other
transition, easing curves and durations for entrances and exits, or a
grid and safe zone. Each line has an id, so a plan can name the lines
it used (`motion.craft`) and a reviewer can check them one by one. The
numbers are the pack's own
([principles-as-numbers.md](principles-as-numbers.md),
[easing-and-springs.md](easing-and-springs.md),
[kinetic-type.md](kinetic-type.md)); this file adds the choice, the
studio piece that makes it and the check. Frames are at 30 fps.

Verified: 2026-12-21 against the studio catalogue and the pack.

Fits: a plan, a spec or a review of motion that the studio lays over a
plate or over client footage.

Not for: footage the film models make (their prompts are in
[craft-plates-by-model.md](craft-plates-by-model.md)), or title timing
to speech, which is at home in video-editing `motion-and-titles.md`.

## How a plan cites a line

A plan lists the ids it used, for example `craft: ["MG-K1", "MG-G2"]`.
An id that is not in this file is refused. A line cited must be
visible in the plan's numbers: citing MG-E2 and then using a 4-frame
entrance is a fault the reviewer marks.

## Kinetic type (K)

- **MG-K1 Unit follows script.** Move the word or the line; a Latin
  hero word of 12 characters or fewer may move by character, 1 frame a
  character, 12 frames at most. Arabic moves as a word or a line, never
  by letter and never with letter-spacing change, because the letters
  join. Made by `headline`, `kinetic-line`, `word-cascade`, `text-range`.
- **MG-K2 One reveal style a piece.** A hook and its support lines use
  the same reveal: fade and rise (6 and 9 frames), or line mask (12
  frames, 3 frame stagger). A second style needs a reason from the
  brief. [judgment]
- **MG-K3 Hold to be read.** A line stays at rest for its reading time
  (words divided by the reading speed in video-editing
  `rhythm-by-format.md`), at least 1 s. A line the viewer cannot read
  twice is too short.
- **MG-K4 One hero.** The hero word is the largest thing in the frame,
  64 to 96 px on a 1080 wide frame; support type is 44 px or more and at
  most two lines. Two equal heroes halve each other.
- **MG-K5 Land on the sound.** A word enters 0.1 to 0.2 s before its voice
word or on it, never after (at 30 fps, 3 to 6 frames early at most); on
music it lands on the beat. Made by `word-cascade` with the transcript times.
- **MG-K6 Rest frame.** The last frame of every type moment is a
  composed poster: the line at rest, inside the safe zone, on a ground
  of 4.5 to 1 contrast. Made by `preroll` on the clip.
- **MG-K7 Start from the reading edge.** Latin starts at the left,
  Arabic at the right: underline, mask wipe and highlight grow from that
  edge. Made by the studio when `lang` is `ar`.

## Logo and brand marks (L)

- **MG-L1 Sheet first.** Before any reveal, read the brand sheet: is
  distortion banned, what is the clear space and minimum size, which
  colour on which ground, are the parts supplied apart, is there a
  vector file. A mark with no vector file cannot be drawn on.
- **MG-L2 End as supplied.** The last frame equals the supplied mark:
  difference on its box at most 1 per cent, brand colours within 2
  levels, the last 6 frames identical. Allowed moves are position,
  opacity, uniform scale, a mask or a light band clipped to the mark.
- **MG-L3 Short in a piece.** In an advert a sting lasts 1 s: a
  12-frame reveal and an 18-frame hold. On an end card the hold is 30
  frames or more after the hit (the card at least 2 s); corner bug 15.
  [judgment]
- **MG-L4 Quiet is allowed.** When the sheet bans animation, or the
  client is a clinic, a bank, a law firm or a government service, cut
  the mark on or dissolve it in 9 frames. This is the senior answer.
- **MG-L5 Hit on the sound.** The frame where the mark reaches 99 per
  cent is the frame the sting sound lands on, within 1 frame.

## Lower thirds and name cards (T)

- **MG-T1 Two lines, eight words.** Name larger, role smaller, eight
  words or fewer in all. The role is the line that matters to this
  viewer: "Consultant dermatologist", not "Team member". Made by
  `lower-third`.
- **MG-T2 First speech, 3 to 4 s.** Show at the first time a person
  speaks, 3 to 4 s (4 to 5 s for a long or bilingual card); show again
  only after 60 s away. In 14 frames, out 10 (out is shorter).
- **MG-T3 Inside the zone, clear of captions.** The card sits in the
  safe zone and never on the caption line. On 9:16 the safe zone leaves
  269 px at the top, 672 px at the bottom, 65 px each side.
- **MG-T4 Mirror for Arabic.** An Arabic card wipes in from the right
  and the accent bar sits on the right. A bilingual card carries both
  names at equal weight, the language of the piece first.
- **MG-T5 No decoration in a regulated sector.** No emoji, no sparkle,
  no animated underline on a clinic, finance or legal card.

## Data and counters (D)

- **MG-D1 The numbers come from the approved copy.** A figure on screen
  is copied, never typed from memory, and checked word for word at the
  end. Source and period are on screen with the figure.
- **MG-D2 Zero baseline, fixed axis.** Bars start at zero; the axis
  holds its final range from the first frame; area, not radius, carries
  value. Made by `gfx-chart`, `data-bar-race`.
- **MG-D3 Counter from a real start.** Count from 0 only for a total;
  for a rate show the old value, then the new one. 24 to 36 frames, the
  last 6 slow. Made by `counter` (`from`, `to`), `gfx-counter`,
  `recipe-price-count`.
- **MG-D4 One figure, one beat.** A proof figure ("1,240 viewings in
  March") owns the frame for its reading time; a second figure waits.
- **MG-D5 Price and offer are still.** A price, a discount and a legal
  line do not animate on the way in beyond a 6 frame fade; they are
  held, exact and large enough. Made by `recipe-offer-badge`.

## Interface and device shots (U)

- **MG-U1 Show the state change.** An interface shot shows the one
  change the viewer needs (a booking confirmed, a balance updated); the
  rest of the screen is still.
- **MG-U2 Real screens only.** Screen content comes from a captured or
  supplied screen, plain or set into a pictured device; a model never draws the
  words on a screen. Made by `picture` and `overlay` over a capture.
- **MG-U3 Touch is small and quick.** A tap highlight is 6 frames, a
  panel 9, a sheet 12; no overshoot on an interface (0 per cent).
- **MG-U4 Cursor and tap have a path.** A pointer moves on an arc (5 to
  10 per cent off the line) and settles before the state changes.

## Joins and transitions (X)

- **MG-X1 Default to a cut.** A designed join is used only when it says
  what a cut cannot: time passing, a new chapter, a matched shape, high
  energy. If the answer is "it looks nice", cut.
- **MG-X2 One join family a piece.** One family of joins, at most one in
  every 3 s, none across text that stays on screen. Made by `dissolve`,
  `shape-wipe`, `whip-blur-push`, `cover-reveal-slide`.
- **MG-X3 Both sides alive.** A join needs both clips alive across its
  whole window; the studio refuses a join that does not, naming the clip
  to extend. A dissolve is 6 to 15 frames (9 to 12 typical).
- **MG-X4 Protect what carries meaning.** The product, the face or the
  price is outside the effect or comes through it sharp at the join's
  midpoint.
- **MG-X5 Match the sound.** The join's sound (a whoosh, a hit) starts 2
  to 4 frames before the picture moves and ends with it.

## Easing and timing (E)

- **MG-E1 Name the curve.** Every move names a curve from the library:
  `standard` between rests, `decelerate` in, `accelerate` out,
  `emphasised` for a hero, `sineInOut` for a drift. Linear only for a
  scroll, a conveyor or a progress bar.
- **MG-E2 Entrance 9 to 12 frames, exit 70 to 80 per cent of that.**
  Micro 3 to 4, small 6, medium 9, large 12, hero 15 to 24 frames.
- **MG-E3 Speed limit.** Without blur a thing moves 4 per cent of the
  frame width a frame at most (43 px on 1080); with blur 10 per cent.
  Check the biggest frame step of every move.
- **MG-E4 Overshoot by level.** None on interface, serious brands or
  type above 5 per cent; 5 per cent on a playful brand; a spring only
  for a playful object, never for a price.
- **MG-E5 One thing leads.** The loudest mover is the lead; support
  starts later and is smaller; ambient is one slow thing. Stagger 3
  frames a step, 18 frames a spread at most.

## Grids and layout (G)

- **MG-G1 Zone first.** Fit every reading element inside the
  destination's safe zone and, for a feed piece, inside the profile
  grid crop (the centre 1:1 square of a 9:16 frame).
- **MG-G2 Three bands.** On 9:16 the hook sits in the upper band, the
  subject in the middle, the action line in the lower band; they never
  share a band. See [craft-grid-and-timing.md](craft-grid-and-timing.md).
- **MG-G3 One left edge.** All Latin text in a piece aligns to one
  start edge (Arabic: one right edge); a block centred in one place
  and left aligned in another reads as two designs.
- **MG-G4 Eight pixel step.** Margins, gaps and sizes are multiples of
  8 px (4 px for fine gaps) so the layout rhymes across pieces. [judgment]
- **MG-G5 Type sizes in a ratio.** Hook, support and legal text in a
  1.5 ratio (96, 64, 44); the Arabic line sits at 1.17 times the Latin
  size beside it (the studio font scale).

## Plates and model pictures (P)

- **MG-P1 Words are never drawn by a model.** Film and picture models
  make plates, textures and objects; the studio lays every word, number
  and logo on afterwards.
- **MG-P2 Plate with a clean zone.** A picture meant to carry type is
  asked for with a named clean zone (where the type goes), calm and
  low in contrast there.
- **MG-P3 Locked-off under type.** A film plate under type has a
  locked-off or very slow camera; a handheld plate moves the ground
  under the words.
- **MG-P4 End on the empty frame.** A plate for a reveal ends on the
  state the mark lands on, with the zone empty in the last 6 frames.
- **MG-P5 Grade the plate down.** Light type over a plate needs the
  plate at about 60 per cent gain (the studio default), so the 4.5 to 1
  ground holds.
- **MG-P6 Few particles, short.** Dust, liquid and sparks flicker in
  Happy Wan: say fewer, or keep the shot short; code does not add them.

## Review (R)

- **MG-R1 Measure, then look.** Run the frame checks first (contrast,
  safe zone, speed, hold); judge feeling and fit after.
- **MG-R2 Check the last frame.** The rest frame is the poster: it must
  work as a still ([craft-faults-and-fixes.md](craft-faults-and-fixes.md)).
- **MG-R3 Check both languages.** A bilingual piece is checked in each
  language, right to left included, with the Arabic gate.
- **MG-R4 Reduced motion.** A piece for a page has a reduced-motion
  version: the final state with no movement beyond a fade
  ([reduced-motion-and-lottie-weight.md](reduced-motion-and-lottie-weight.md)).

Sources: W3C WCAG 2.2, success criteria 2.3.3 and 2.2.2 (motion and
animation the viewer cannot stop), read 2026-12-21; the numbers are the
pack's own, from the files named at the top.
