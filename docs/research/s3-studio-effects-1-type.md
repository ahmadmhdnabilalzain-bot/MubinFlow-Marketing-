# Studio effects, family 1: type in motion

Part of `s3-studio-effects.md` (read its legend first: evidence tags
V, S, K; number tags P, E; short address prefixes). 30 fps. Our names;
no product's name is used as one.

Shared rules for the family (they bind every item):

- Unit of motion: line, word or phrase. Character only for a Latin hero
  word of 12 letters or fewer. Never for Arabic.
- Arabic: shape with a real shaper before any animation, never change
  letter-spacing, never insert tatweel to stretch (W3C alreq says ZWJ
  is the right way to force a join and tatweel widens the letter) [V
  AR]. Reading starts at the right edge; mirror every offset and order.
- 9:16 (1080 x 1920): hero type inside the safe zone of the destination
  (platform-specs), at most 3 lines, line length 14 to 18 Latin
  characters or 3 to 4 Arabic words; type size by cap height, never
  below 3.2 per cent of frame height for a hero line [E].
- Test from frames: render the frame at rest and at 25, 50, 75 per cent
  of the entrance; compare the rest frame to a static render of the
  same text (difference score 0 on text pixels), and check the text box
  never leaves the safe zone in any frame.

## T1 `type.line-mask-rise`: lines rise out of a clipped slot

- Sees: each line slides up from under a hard invisible edge; no fade;
  the line seems cut from the page by the slot.
- Params: lineHeight box 1.25 to 1.4 x size; travel 100 per cent of
  box (range 80 to 110); stagger 2 to 4 frames per line; direction
  up/down; clip includes descenders and Arabic dots and marks.
- Time: 12 frames per line, stagger 3, hold >= reading time, exit 6 [E,
  pack kinetic-type]. Curve exponential out (0.16, 1, 0.3, 1) [E]
  or decelerate (0, 0, 0.3, 1) [P: Carbon expressive entrance].
- Use: headline, claim, price line. Misuse: more than 3 lines (the
  last line waits too long); mask box cutting diacritics.
- AR: per line, from right alignment; box height 1.5 x size so marks
  above and below survive. 9:16: lines stacked, stagger 4.
- Test: crop the slot at frame 3; no glyph pixel outside the box; the
  descender row is intact at rest (pixel equality with static render).
- Seen: text-animator "reveal from mask" family in editors [K]; SplitText
  `mask: "lines"` wraps each line in a clipping element [V GS/Plugins/
  SplitText]; marketplace title packs list "text reveals" [S MK].
- OSS: yes: splitting and masking is plain CSS clip plus transform;
  GSAP SplitText is free but its licence is not OSI [V NPM].

## T2 `type.word-cascade`: words arrive in overlapping order

- Sees: words of a phrase enter one after another, each starting before
  the last has settled, so the line reads as one gesture.
- Params: unit word; offset 2 to 6 frames per word (or total spread,
  `amount` 6 to 18 frames, as GSAP does); from first/last/centre/edges/
  random-seeded; per-word rise 16 to 32 px and opacity.
- Time: word entrance 9 frames; offset 3; overlap 6 [E]. Fade 6 frames
  linear, rise on decelerate (0, 0, 0, 1) [P Material].
- Use: speech-led lines, value propositions. Misuse: over 3 words per
  second revealed one by one flickers (group into phrases of 2 to 4).
- AR: order runs right to left; words keep joined forms; numerals keep
  their own direction inside the run (bidi).
  9:16: wrap at the safe-zone width first, then stagger per line.
- Test: frame where word n is at 50 per cent; word n+1 must be between
  0 and 60 per cent (overlap exists); last word at rest by the budget.
- Seen: stagger is a core feature: `stagger: 0.1`, `from`, `amount`,
  grid [V GS/Staggers]; CSS-free in motion.dev [S]; title packs [S MK].
- OSS: yes (anime.js MIT, motion MIT; GSAP free licence) [V NPM].

## T3 `type.range-animator`: one generic per-unit animator

- Sees: any property (position, scale, rotation, opacity, blur, colour,
  tracking for Latin) swept across a text by a moving window.
- Params (the parameter model of professional text animators [S AE]):
  unit (line, word, char); start 0 to 100 per cent; end 0 to 100;
  offset -100 to 100 (animated, makes the window travel); shape (square,
  ramp up, ramp down, triangle, round, smooth); ease high / ease low
  -100 to 100; smoothness 0 to 100; random order on/off with seed;
  properties list with from-values and amounts.
- Time: animate `offset` linear or on (0.2, 0, 0, 1) over 15 to 45
  frames; one unit fully in 9 frames. Shape smooth gives the soft wave.
- Use: the engine under T1, T2, T5, T6; one component, many looks.
  Misuse: random order on body text (reading order lost).
- AR: unit lines or words only; window travels right to left;
  `per-character` is refused by the schema when `lang` is Arabic.
- Test: unit tests on the pure function (window, unit index) to
  amount; at offset 0, 50, 100 the amounts match a stored table.
- Seen: documented as Range Selector start/end/offset/shape/ease/
  randomise [S AE: Adobe pages refused 403; tutorial listings only],
  and expression selectors in [V MS bounce article].
- OSS: no complete one known; GSAP SplitText covers splitting only.

## T4 `type.caption-active-word`: word-timed captions with a highlight

- Sees: a 2 to 4 word caption group; the spoken word takes the accent
  (colour, scale 100 to 108, or a pill behind it); neighbours stay.
- Params: group size 2 to 4 words; max chars per line; active style
  (colour, pill, underline, scale); pill radius 0.2 to 0.5 x size;
  lead 2 frames before the word starts; keep-after 3 frames.
- Time: swap 3 frames; pill slides between words 6 frames (0.2, 0, 0, 1);
  group changes in 4 frames with the line mask (T1).
- Use: speech video in 9:16, mute viewing. Misuse: highlight that jumps
  every 0.2 s; captions inside the platform's buttons zone.
- AR: group order right to left, active word highlight on the Arabic
  word as a whole; never recolour part of a word.
- Test: for each word timestamp, the pill box centre is within 1 frame
  of the word box; contrast of active word on pill >= 4.5 to 1.
- Seen: caption styles named Glow, Trending, Aesthetic, Monoline,
  Multiline, word-highlight on CapCut's own article [V CC]; caption
  template libraries in other editors [S].
- OSS: no complete one known; word timing from whisper-class tools.

## T5 `type.phrase-stack`: a phrase set as a fitted block

- Sees: 2 to 5 words stacked, each line sized to the same width (a
  justified poster block), arriving in rhythm with speech or beat.
- Params: words, weights per word (light/bold), fit width px,
  leading 0.85 to 1.0, per-line scale from measured width; entry T1.
- Time: each line 9 frames, offset 4; scale settle 3 per cent over
  6 frames on (0.34, 1.56, 0.64, 1) at level 4 only [E].
- Use: hooks, one-line offers. Misuse: fitting by font-size animation
  (re-wrap): animate transform scale on a fixed box.
- AR: fit per line using the shaped advance; no kashida stretching.
  9:16: block width 86 to 92 per cent of frame width.
- Test: measured line widths equal within 1 px after fonts load; no
  line wider than the safe zone.
- Seen: "kinetic typography" packs and the wider kinetic-typography
  tradition [V WP/Kinetic_typography, S MK].
- OSS: layout math only; harfbuzzjs (MIT) gives advances [V NPM].

## T6 `type.stroke-to-fill`: outline draws on, then fills

- Sees: the letter outline is drawn by a travelling stroke, then the
  solid fill rises in; at rest it is the plain word.
- Params: stroke width 2 to 6 px at 1080 wide; draw 18 to 24 frames;
  fill fade 6 frames; direction along the path; per-word, not per-letter.
- Time: draw on (0.2, 0, 0, 1); fill after 80 per cent of the draw
  (pack logo-reveals gives the same shape for marks) [E].
- Use: hero word, event title. Misuse: thin strokes on busy picture;
  Arabic outlines with overlapping joins show seams.
- AR: needs the glyph outlines as one merged shape per word (union),
  drawn right to left; if the union fails the item falls back to T1.
- Test: last frame equals static render; no stroke pixels remain.
- Seen: trim-path style line draw is a named shape-layer feature
  [S AE]; the motion.dev text effects list `svgEffect` [V M10 index].
- OSS: yes: path outlines from opentype.js (MIT) [V NPM].

## T7 `type.behind-subject`: words pass behind a cut-out subject

- Sees: a large word sits between background and subject; the subject
  overlaps its middle, giving depth; slow drift or scale-in on the word.
- Params: matte (alpha of subject, supplied by F4 cut-out); word
  scale 100 to 118 over the shot; offset drift 0.5 to 1 px per frame;
  word opacity 0.9 to 1; shadow of subject on word 0 to 25 per cent.
- Time: whole shot 60 to 150 frames, linear drift, ease at the ends.
- Use: product hero, portrait, car. Misuse: matte edge halo; word
  hidden so much it cannot be read (keep 70 per cent of its ink).
- AR: the word's reading order must survive the overlap; keep the
  first letter (right end) visible.
- Test: visible-ink share of the word per frame >= 70 per cent; matte
  edge band of 2 px has no word colour.
- Seen: a staple of social and poster work [K]; matte as a technique
  [V WP/Matte_(filmmaking)].
- OSS: matte from a segmentation model; composition is plain layers.

## T8 `type.bilingual-lockup`: Arabic and English in one choreography

- Sees: an Arabic line and its English line enter as a pair, mirrored
  in direction, sharing one grid, rhythm and curve.
- Params: primary language, gap 0.4 to 0.8 x size, size ratio (Arabic
  x-height matched to Latin x-height, Arabic usually 1.05 to 1.2 x
  Latin point size) [E], offset between the two 3 to 6 frames,
  alignment (centre, or start edge of each).
- Time: primary first, secondary 4 frames later, same curve and length.
- Use: UAE brand pieces. Misuse: translating the motion by flipping the
  picture; English leading when the brief is Arabic-first.
- AR: the layout engine decides, not the animator; the Arabic gate and
  editor check it (viewer question Q3).
- Test: both lines' baselines on the grid; entry order matches the
  primary-language flag; mirrored composition passes the safe zone.
- Seen: bilingual layout requirements [V AR]; the packs' own rules.
- OSS: no: layout rules are ours; shaping by HarfBuzz (MIT).
