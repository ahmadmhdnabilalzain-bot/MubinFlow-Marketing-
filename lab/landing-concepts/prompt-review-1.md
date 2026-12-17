# Prompt review 1: five landing hero prompts (Nano Banana 3)

Reviewer: Generation Specialist. Source: `CONCEPTS-draft.md`, the PROMPT
block of each concept. One call each, no redo, so every prompt is
checked as if it were the only attempt. Nothing was generated.

## Points that apply to all five

1. Ratio and size are fields, not prompt words. The pack says the
   prompt never states the ratio (`picture-prompt-anatomy.md`, rule 5;
   `before-submit.md`). Send `aspect_ratio` 16:9 and `image_size` 2K as
   fields; "16:9 landscape, 2K" is removed from every prompt below. Set
   `thinking_level` high (counts, lettering and tight layouts gain from
   it, `nano-banana.md`). Never send `max_output_tokens`.
2. Negative lists backfire. The draft ends each prompt with 15 or more
   "no" items. The pack says to describe what is wanted ("an empty
   street", not "no cars"; `makers-picture-nano-banana.md`). Words such
   as "no ribbons", "no domes", "no pans", "no star", "no glass" put the
   thing in the model's mind and can draw it. "No mention of AI" has no
   picture meaning and can render the letters "AI". Fix used here: say
   positively what the frame holds ("only stone, water and sunlight"),
   then one short closing sentence for the three real risks (people,
   hands, flags). Glass, ribbons, threads, glowing orbs, floating cards,
   grey placeholder bars, extra text and AI are excluded by omission and
   by the closed-world sentence, and no scene object invites them. The
   prompts also steer away from their causes (no fake labels, no
   unlabelled grey panels, no pans or chains).
3. Order. Each corrected prompt runs: medium and finish; subject and
   counts; light; headline room; palette; closed-world sentence. The
   draft buried the headline room mid-prompt and repeated it.
4. Counts (1 and 5) and lettering (2 and 4) are outside what the pack
   trusts the model to do (`makers-picture-nano-banana.md`: it "does
   not always give the number asked for"; `SKILL.md` principle 5 asks
   for no words in pictures). The brief for these concepts overrides it
   knowingly. Corrections make each count simple and each word short,
   but the risk stays, so the accept rows must check count and spelling
   by eye on the result. The sheet's honesty note already says this.
5. Length. Drafts run 150 to 175 words; corrected prompts run 190 to 230
   words, inside what the model holds, and shorter than the draft where
   the "no" list is cut.

---

## Concept 1: Source Stone

Points raised:

- Contradiction: "the slab fills the right 60 percent" but "the left 40
  percent is the same limestone". Two slabs, or a slab cropped at 60
  percent, may be drawn. Fixed: one slab fills the frame; all carving
  sits in the right 60 percent.
- Contradiction on water: eight channels, but water "fills exactly two".
  Fixed: water flows only to the two chosen basins; the other six
  channels and basins are dry.
- Which two are full was not placed. Fixed: the two in the top row
  nearest the trough, so the count of two is a position, not a hope.
- Light from the lower left with no direction for the shadows could
  stripe the empty zone. Fixed: shadows fall toward the upper right,
  away from the headline room.
- "Shallow depth of field" over eight basins may blur half of them.
  Fixed: it softens only the far corners.
- Negative traps: "no jugs", "no plants", "no ornament", "no glass",
  "no glowing lights". Replaced by the closed-world sentence.
- Finish words added: honed, crisp hand-cut edges, premium editorial
  finish, deep slate shadow set in the recesses.
- Spelling: no words in the picture; "bare of any lettering" is stated.

Corrected prompt:

```
A macro still-life photograph of one thick slab of warm cream limestone
seen from slightly above, with a shallow depth of field that softens
only the far corners, fine real stone grain, honed surfaces, crisp
hand-cut edges and a premium editorial finish. The slab fills the whole
frame edge to edge, and all the carving sits in the right 60 percent of
the frame. A narrow carved channel enters at the top right edge and
runs down into one main trough. From the trough, exactly eight small
carved channels lead to exactly eight rounded basins, laid out in two
tidy rows of four, each basin with its own channel. Clear spring water
tinted turquoise flows along the main channel and the trough and along
only two of the eight channels, the two that lead to the two basins in
the top row nearest the trough, filling those two basins to the brim
with small bright glints. The other six channels and six basins are
clean, dry and pale. Low raking morning sun from the lower left lays
long soft shadows across the carving toward the upper right. The left
40 percent of the frame is smooth uncarved limestone of one even tone,
calm and empty, with room for a headline. Palette: warm cream
limestone, sandstone beige, turquoise water, deep slate shadow in the
carved recesses. The stone is unmarked and bare of any lettering. Only
stone, water and sunlight appear in the frame, with no people, no hands
and no flags.
```

Accept checks for the result: eight basins; exactly two full, both in
the top row; left 40 percent clean and even; no ornament.

Concept 1: approved

---

## Concept 2: Desk Stamp

Points raised:

- Word and letters disagree: "bold upright capital letters" but spelt
  "A-p-p-r-o-v-e-d" in mixed case. The model must choose, and a wrong
  guess ruins the single word. Fixed: all capitals, APPROVED, spelt
  A-P-P-R-O-V-E-D, eight letters, the P doubled, stated once in quotes
  and once spaced. If the copy wants "Approved" in mixed case, change
  both forms together; do not mix them.
- Hidden second word: a stamp "laid on its side" can show its die face,
  and a rubber die is mirror-lettered, so a reversed APPROVED may
  appear. Fixed: the die is turned away, no face shows.
- Unclear impression: "a rectangular block with a thin outline" reads
  as a filled block. Fixed: a plain thin-lined rectangle holding only
  the word.
- No count: stamp, paper and impression are three things, easily
  doubled. Fixed: "exactly three things", each named, placed right of
  centre in the lower 55 percent.
- "Slightly uneven in ink" may cost legibility. Fixed: crisp and fully
  legible with a very slight natural unevenness.
- Negative traps: "not a seal, not round, no star, no border pattern,
  no date, no number, no signature, no cards floating in air, no cream
  or beige". Each puts the thing in mind; "no cards" can draw cards.
  Replaced by positive description (plain rectangle, holds only the
  word, pure white paper, cool tone) and the closed-world sentence.
- Mat: "self-healing cutting mat" suggests a printed grid, which the
  prompt then denied. Fixed: smooth, matte, uniform.
- Finish words added: matte, cool white highlights, small hard shadows
  under both objects. Contrast: vermilion on pure white paper reads
  well; the slate only frames it.
- Headline room: the top 45 percent, stated once, first among layout
  facts.

Corrected prompt:

```
A top-down product photograph taken from directly above a desk. A deep
slate-blue self-healing cutting mat, smooth, matte and uniform, with
fine real surface texture, fills the whole frame. The top 45 percent of
the frame is bare, evenly lit slate-blue mat, calm and empty, with room
for a headline. In the lower 55 percent, right of centre, lie exactly
three things: one handheld rubber stamp with a rounded pale ash-wood
handle, lying on its side with its die turned away so that no face of
it shows; to its right, one small plain pure-white rectangle of paper;
and on that paper, one fresh ink impression in vermilion red. The
impression is a plain thin-lined rectangle with the single word
"APPROVED" centred inside it, in bold upright capital sans-serif
letters, spelt A-P-P-R-O-V-E-D (eight letters, the P doubled), crisp
and fully legible with a very slight natural unevenness of real ink.
The rectangle holds only that word. Crisp cool overhead noon light,
small hard shadows directly under the stamp and the paper, cool white
highlights. Palette: deep slate-blue, vermilion, pale ash wood, pure
white, in a cool tone throughout. The word A-P-P-R-O-V-E-D is the only
lettering anywhere in the picture; the wooden handle and the mat are
unmarked. Nothing else is in the frame, with no people, no hands and no
flags.
```

Accept checks: spelling letter by letter; one impression only; no
mirrored second word; no seal look; top 45 percent clean.

Concept 2: approved

---

## Concept 3: Two Rooms

Points raised:

- Headline room unclear: "plain sage-green wall and pale sky" could be
  read as part of the building, and sage walls inside the rooms would
  merge with it. Fixed: the left 40 percent is a flat mid-sage field
  with a few ruled lines; the room walls are a lighter sage, so the
  cutaway stands out; the building is navy-lined.
- Negative traps: "no skyline, no domes" invites a Gulf skyline and
  domes; "no glass walls" invites glass; "no signs", "no silhouettes",
  "no faces" invite figures. Replaced by "flat-roofed office block",
  "unoccupied; only furniture is shown", and the closed-world sentence.
- Fake lettering risk: filing cabinet label holders, the card-index
  tabs and a pinboard of "plain unlettered pictures" can come out as
  grey bars or squiggle text. Fixed: plain drawer fronts with round
  pulls; blank cards; small abstract colour paintings on the pinboard.
- Counts are loose; the model may fill every wall. Fixed: each item
  named once with "one"; paper swatches limited to peach and rust.
- The concept sheet's repeat device (one window per room) was missing.
  Added as a flat pale shape with a navy frame (no glazing, no
  reflection).
- Style: "adult editorial poster" kept; "calm" and "flat" kept; no
  brush-glow words. Risk of a children's book is the sheet's own risk;
  the corrected prompt adds "flat-roofed office block" and restrained
  colour to push it adult.
- Spelling: none; "everything is plain and unlettered" is stated.

Corrected prompt:

```
A hand-drawn architectural cross-section illustration in the manner of
an adult editorial poster, made with fine navy ink line and flat
gouache colour with visible dry brush texture. A straight-on cutaway of
a two-storey, flat-roofed office block with its front wall removed
fills the right 60 percent of the frame: two rooms, one above the
other, each with one plain window opening in its back wall, drawn as a
flat pale shape with a navy frame. The upper room is a calm marketing
studio: one wide drawing table with a few paper swatches in peach and
rust, one desk lamp, one tall pinboard holding small abstract colour
paintings, and one potted plant. The lower room is a quiet insurance
broker's office: one tidy wooden desk with a lamp, one small
card-index box with a single drawer open holding plain blank cards, and
one tall wooden filing cabinet with plain drawer fronts and round
pulls. Both rooms are unoccupied; only furniture is shown. Flat even
midday light, with simple flat shadow shapes under the furniture.
Palette: light sage walls inside the rooms, bone white floors, navy ink
line, small touches of peach and brick rust. The left 40 percent of the
frame is a flat mid-sage-green field with a few faint ruled drawing
lines, calm and empty, with room for a headline. Everything in the
drawing is plain and unlettered. Nothing else appears, with no people,
no flags and no signs.
```

Accept checks: two rooms only; furniture sparse; no readable or
pseudo text anywhere; left 40 percent clean; adult hand, not a
picture-book look.

Concept 3: approved

---

## Concept 4: Poured Word

Points raised:

- The word may be cut: "cropped by the top and right edges" on a
  four-letter word puts the w, the thinnest letter, at the corner,
  where a crop can remove the stroke and break the spelling. Fixed: it
  bleeds off by a small amount only, all four letters stay whole.
- Spelling: "Flow" spelt F-l-o-w is right. Added: capital F, then
  lowercase l, o, w, and the l is a tall plain vertical stroke taller
  than the o, so it cannot be read as a capital I. Word stated in
  quotes once and spaced once; "only lettering" stated.
- The violet overprint had no place to happen. Fixed: the l and o
  overlap, and only there the inks overprint to violet. The F and l
  are cobalt, the o and w coral, as the draft says.
- Contradiction: "very heavy ... thinning" against "flat ink, no
  gradient, no texture". Fixed: the change is in the thickness of the
  strokes only; colour stays flat; a faint print grain is kept.
- Headline room unclear: "bottom-left 40 percent" with a "top edge"
  rule, while the word runs on a diagonal. Fixed: the region beneath
  the diagonal; the hairline is horizontal, in the empty space just
  below the F, across the left 40 percent of the width.
- Negative traps: "no cards", "no glass", "no ribbons", "no threads",
  "no glowing lights", "no objects". Replaced by the closed-world
  sentence; a flat poster invites none of them.
- Finish: "flat solid ink, crisp edges, even colour" gives a printed look
  rather than a vector clip-art look through the faint grain.

Corrected prompt:

```
A bold typographic poster made as a flat two-colour screen print, full
bleed to the edges of the frame, with no paper border. The single word
"Flow", spelt F-l-o-w (a capital F, then lowercase l, o, w), is set in
an enormous geometric sans-serif and climbs on a rising diagonal from
the middle of the left edge to the top right corner. The l is a tall
plain vertical stroke, taller than the o. The word bleeds off the top
and right edges by only a small amount, so all four letters stay whole
and readable. Stroke weight changes smoothly along the word, very heavy
at the F and thinning to a light stroke at the w, as if poured ink; the
change is in the thickness of the strokes only. The F and l are
electric cobalt blue, the o and w are hot coral, and where the l and o
overlap, the two inks overprint to deep violet. Flat solid ink with
crisp edges and even colour, with only a faint print grain. The
lower-left region beneath the diagonal, about 40 percent of the frame,
is plain ice white, calm and empty, with room for a headline; one thin
horizontal cobalt hairline rule lies in that white space just below the
F, across the left 40 percent of the frame width. Palette: electric
cobalt, hot coral, ice white, deep violet. The word F-l-o-w is the only
lettering in the picture. Nothing else appears, with no people, no
flags and no objects.
```

Accept checks: F-l-o-w spelt right and whole; one word only; weight
runs heavy to light; violet only at the l and o overlap; lower-left
white zone clean.

Concept 4: approved

---

## Concept 5: Level Line

Points raised:

- Physical contradiction: five blocks of different sizes sitting on
  level arms cannot have their tops on one line, and the arms "meet" a
  line in no stated way. Fixed: the arms' upper edges lie on one
  straight line across the row; blocks differ in size and rise above
  it.
- Arm layout unclear: five arms in a row, each on its own post, could
  be drawn collinear and overlapping. Fixed: five identical short beams
  side by side with narrow gaps, each centred on its own post. A
  counterweight disc on each right end explains why each is level.
- Colour set against the palette: "pale sage" and "warm sand" blocks
  are not in the sheet's palette (oxblood, blush, bone, steel,
  graphite). Fixed: the blocks are blush pink, bone white, graphite,
  bone white, blush pink, left to right, each a different size.
- Count: five beams, five posts, five blocks, five discs; stated as
  "exactly five" beams, repeated once with the blocks.
- Headline room: "plain oxblood backdrop" over an "oxblood base" can
  split into two tones. Fixed: one seamless oxblood surface continues
  up as the backdrop; the sculpture stays below the middle of the
  frame.
- Negative traps: "no pans, no chains, no pillar, no blindfold" is the
  exact list that draws scales of justice. Replaced by "a workshop
  instrument made only of posts, flat beams and blocks", and by calling
  the parts beams, not balance arms or scales. "No glass reflections"
  replaced by "non-glossy surfaces throughout". Orbs, floating cards
  and the rest are excluded by the closed-world sentence.
- Finish: matte ceramic, brushed steel, soft real shadows, hard warm
  key light kept; added crisp edges and a premium product-shot polish.

Corrected prompt:

```
A matte 3D studio render with a precise ceramic and machined-metal
finish, crisp edges, soft real shadows and a premium product-shot
polish. A wide, low mechanical sculpture sits along the bottom half of
the frame, centred, and never rises above the vertical middle of the
frame. It stands on a seamless oxblood-red studio surface that
continues up as the backdrop. The sculpture is a row of exactly five
identical slim brushed-steel beams, side by side with narrow gaps, each
beam centred on its own small graphite post. All five beams are
perfectly level, and their upper edges lie on one perfectly straight
horizontal line across the whole row. Each beam carries one heavy matte
ceramic block on its left end and one small steel counterweight disc on
its right end. The five blocks differ in size, no two alike, and in
colour, left to right: blush pink, bone white, graphite, bone white,
blush pink. It is a workshop instrument made only of posts, flat beams
and blocks. Hard warm key light from the upper left, with crisp shadow
edges falling to the lower right, and non-glossy surfaces throughout.
The top 45 percent of the frame is plain oxblood backdrop with a soft
even tone, calm and empty, with room for a headline. Palette: oxblood,
blush pink, bone white, brushed steel, graphite. The picture holds no
lettering of any kind. Nothing else appears, with no people, no hands
and no flags.
```

Accept checks: five beams, five blocks; arm tops on one level line;
no scale-of-justice look; top 45 percent clean; palette held.

Concept 5: approved

---

Opened for this task: `agents/generation-specialist/agent.md` (from
"Pack router" to the end), `skills/generation-specialist/SKILL.md`,
`skills/generation-specialist/playbooks/picture-prompt.md`,
`skills/generation-specialist/frameworks/picture-prompt-anatomy.md`,
`skills/generation-specialist/frameworks/makers-picture-nano-banana.md`,
`skills/generation-specialist/frameworks/picture-lessons.md` and
`fault-catalogue.md` (searched only),
`skills/generation-specialist/checklists/before-submit.md`,
`skills/gemini/nano-banana.md`, `skills/gemini/arabic-and-gulf.md`
(searched only), `lab/landing-concepts/CONCEPTS-draft.md`.
