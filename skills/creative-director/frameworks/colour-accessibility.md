# Colour systems and accessible contrast

Verified: 2026-12-06

## When to use it

Use it when defining a palette, choosing text and background pairs or
signing off assets for legibility. Skip it for the logo itself: logotype
text is exempt from the contrast rule, though legibility still
matters [S1].

## Palette structure

1. **Core colour(s):** one or two brand colours that carry
   recognition. Done when each has HEX, RGB, CMYK and a Pantone
   reference.
2. **Neutrals:** a light, a dark and two greys, for text and surfaces.
3. **Accent:** one colour for calls to action; used rarely so it
   stays loud.
4. **Functional:** success, warning, error for product use only.
5. **Proportion:** state the ratio, for example 60 neutral, 30 core,
   10 accent [judgment].

Limit a palette to 5 or 6 named colours for a small business; more
is theatre.

## Contrast rules (WCAG 2.2)

- Normal text needs at least 4.5:1 against its background; large text
  at least 3:1 [S1].
- Large means 18 point regular or 14 point bold, about 24 and 18.5
  pixels [S1].
- Ratios are not rounded: 4.499:1 fails [S1].
- Interface components and graphics needed to understand content need
  at least 3:1 against neighbours [S2].
- The enhanced level (AAA) asks for 7:1 for normal text and 4.5:1 for
  large [S37]; aim for it on small body text [judgment].
- Apply these to every text-on-image placement too: test against the
  lightest and darkest part of the photo under the text.
- WCAG 3 has not settled its contrast method [S39]. Use the WCAG 2.2
  ratios as the checkable standard and make no compliance claim.

## Fix inside the palette first

When the palette is fixed, a failing pair is solved with what the
palette holds.

1. **Compute every allowed pair** with
   `node skills/creative-director/scripts/contrast.mjs <hex> <hex> ...`.
   Done when the matrix shows each pair and its grade.
2. **Prefer the one-ink reversal** (knock-out) from the existing
   palette. A second gold or a new green is not an option when the
   palette is fixed.
3. **If no pair passes,** raise the size or the weight (large text
   needs 3:1), or open a palette change as a separate, signed decision.
4. **Ask the printer about fringing** for fine reversed Arabic: thin
   joins can fill in on press.

Worked case (invented, Najm Pools): palette teal 1F5C5B, sand E8DCC8,
gold B8923A. Gold on teal gives 2.63:1: it fails even for large text.
Sand on teal gives 5.65:1: passes 4.5:1. The small line on the dark
teal block is reversed in sand, inside the palette; gold stays off
that block. Question to the printer: will fine reversed Arabic fringe?

## Colour vision

About 1 in 12 men have a colour vision deficiency, most often
red-green [S9]. Never carry meaning by red against green alone; add
an icon, label or pattern.

## Checking

1. Pull every text and background pair the guidelines allow into a
   matrix; compute each ratio.
2. Mark pairs below 4.5:1 as "large text only" or "banned".
3. View the palette in greyscale; if two colours merge, the pair
   fails for colour-blind viewers.
4. Test on a phone at low brightness; most feeds are seen that way.

## Gulf and cultural colour notes

- Green, gold and black carry strong national and luxury readings in
  the Gulf; the national flag colours are red, green, white and black,
  so a palette using all four in flag order reads as a flag
  ([cultural sensitivity](cultural-sensitivity.md)).
- Do not assign meaning from a colour-symbolism listicle. Test with the
  attested-usage check on the audience wording.

## Worked mini-example (Sahaab Skin Clinic)

Core: deep teal 1F5C5B; neutral: warm white F7F3EE; accent: clay
C8683F. Computed pair ratios: teal on warm white 6.9:1, which passes
the 4.5:1 body rule but not the 7:1 enhanced level, so body text on
dark teal grounds needs a darker teal. White on clay is 3.8:1, so
large text only; the CTA label is set at 24 px bold to qualify.
Record the ratios in the guidelines.

## Failure modes

- Pastel text on photographs. Detect: ratio test against the lightest
  patch under the words.
- A brand colour that prints differently. Detect: proof a CMYK swatch
  before signing off packaging or print.
