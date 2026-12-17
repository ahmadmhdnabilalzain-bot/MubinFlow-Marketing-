# Arabic lettering systems

Verified: 2026-12-10

## When to use

Use it to build or review an Arabic wordmark, a calligraphic or custom
headline, a bilingual lockup, or an identity that needs several Arabic
weights. Use `arabic-type.md` for setting running text in an existing
font, and `logo-identity.md` for the whole logo job. Do not use it to
invent a new brand style: the style is the Creative Director's call
(see its Arabic and Latin typography framework).

## Choose the route first

Three routes exist. Pick one before drawing anything.

1. Typeset: an existing Arabic face, set and adjusted. Fast, cheap,
   licensed once. Right when the Latin mark is a typeset face and the
   brand is functional (advisory, clinic, home services) [judgment].
2. Customised: an existing face with redrawn joins, dots or terminals,
   so the mark is ownable. Right when the client needs an Arabic mark
   that is not the same as every other mark in the face [judgment].
3. Custom or calligraphic: drawn from letters up, by the designer or a
   commissioned calligrapher. Right when the mark is the main brand
   asset and will be seen large (signage, packaging) [judgment].

Decision rule: take the lowest route that passes the 24 px test below.
Move up one route only when the typeset version is mistaken for
another brand in a blind test of five people [judgment].

## The styles and where each earns its place

Judgement for modern identity work; the names are conventions and the
boundaries blur [judgment].

- Naskh: the reading style. Choose it for descriptive lines and for
  marks that must feel trustworthy and calm. It survives small sizes.
- Kufic and modern Kufi: angular, geometric. The usual route for tech,
  finance and retail marks; it pairs easily with geometric Latin.
- Thuluth: large, layered, formal. Use for heritage, institutions and
  occasion marks. It fails below about 40 px letter height because the
  stacked strokes close up [judgment].
- Diwani: flowing, ornate, tightly stacked. Use for hospitality and
  gifting at display size only. Never for a line a customer must read.
- Ruqah: plain handwriting. Right for informal, creator and delivery
  brands; weak as a luxury signal.

A calligraphic style carries a register. A Diwani wordmark on an
advisory firm reads as a restaurant. Check the register against the
brand's positioning before showing options.

## Build steps for a custom or customised wordmark

1. Fix the text with the client and the Arabic editor: spelling, vowels (left
   out unless meaning needs them), and whether the Arabic is a translation, a
   transliteration or a separate name. Done when it is approved in writing and
   logged as a field of the deliverable.
2. Sketch three directions at skeleton level (strokes without
   contrast). Done when each reads as the right word at 10 mm.
3. Draw the joins first, then the dots. Keep the dot count and position the
   language requires: a moved or missing dot turns one letter into another (for
   example beh, teh and theh differ only by dots). Done when a Claude Opus
   read-back
   of the export (the transcript must match the approved text letter by letter)
   without context.
4. Digitise with as few nodes as the curve allows. Done when a heavy
   zoom shows no kinks at joins.
5. Test: 24 px letter height on screen, 8 mm on print, reversed out of
   a dark ground, and one colour. Done when the word reads in all four.
   If it fails at 24 px, make a small-size cut with opened counters
   and thicker joins [judgment].
6. Build the lockup with the Latin mark (next section).
7. Record the licence or ownership: who drew it, the transfer of
   rights and the source files. A calligrapher's signature or flourish
   stays out unless agreed. Done when the record is in the deliverable.

## Joining, shaping and kashida in a mark

- Letters in Arabic take a shape from their neighbours; a font chooses
  among isolated, final, medial and initial forms, then ligatures
  [S27]. A hand-drawn mark skips this, so you must draw every
  contextual form yourself.
- A mandatory lam-alef ligature exists in the script [S27]; do not
  draw lam and alef as two separate letters unless the style demands
  it and the reader can still read it.
- Stretching a join (kashida) lengthens the baseline stroke between
  letters; excess gives uneven colour and unnatural clusters [S20].
  In a wordmark use at most one stretch and place it where a trained
  calligrapher would [S20][judgment].
- Stretched Arabic in headings and signs is traditional and is not
  letter-spacing; it is not stretched evenly [S20].
- A designed mark is outlined. Never ship it as live text.

## Multi-weight and variable families

1. A variable font holds many weights in one file along named axes;
   the weight axis uses the registered tag `wght`, and an instance can
   be named or set by value [S71]. The faces vary continuously along
   the axis [S72]. A value outside the font's range is
   clamped to its minimum or maximum [S71]. Check the range before you
   promise a weight.
2. Arabic does not thicken like Latin. Heavy weights close dots and
   counters first, and joins thicken faster than letter bodies. Test
   each weight in the brand's real words, not a specimen line.
3. Do not interpolate a custom wordmark. Draw each master (light,
   regular, bold) and check the joins at each; interpolation of a
   hand-drawn mark mangles terminals [judgment].
4. A family that pairs with a Latin family should share weight
   names, steps and use rules. If the Arabic family has fewer weights,
   name the nearest match in the guideline and never fake bold.
5. Record which weight serves which job: headline, subhead, label,
   caption. Done when each job has one weight in each script.

## Pairing Latin and Arabic beyond x-height

X-height alone fails: Arabic has no capitals and its proportions run
from the baseline and the alef.

1. Match stroke character before size: contrast, stroke endings,
   curve tension and terminal shape. Typographic matchmaking projects
   paired Latin and Arabic fonts for the same look and feel, with like
   stem weight, colour, contrast and endings [S73].
2. Match weight by colour: set each script as a paragraph and squint.
   Equal darkness is the target, not equal stem width [judgment].
3. Align on the baseline of the line, then check the alef height
   against the Latin cap height. Adjust Arabic size until the
   body reads at the same rank, not the same number [judgment].
4. Arabic ascenders and descenders reach further than Latin ones, so
   line height and vertical space between scripts must be set per
   script [S20].
5. Lockup rule: write the clear space and the alignment rule as one
   sentence and attach both versions as separate files. A lockup is a
   drawing, not two text boxes.
6. Check numerals: Arabic text may use Arabic-Indic or European
   digits, with regional habits that differ [S20]. The client's
   guideline chooses; the Creative Director holds the rule.

## Worked mini-example

Rimal Roastery (fictional). The Latin mark is a warm geometric serif. Route:
customised. Arabic: رمل ("sand"), three letters with no dots, which makes dots a
non-issue and the joins everything. Draw the raa and lam as the strongest
strokes; keep the meem closed at 24 px by opening its counter 10 per cent in the
small cut. Lockup: align the Arabic baseline to the Latin baseline and set the
lam to the Latin cap height [judgment]. Record the licence line and the Claude
Opus
read-back.

Sahaab Skin Clinic: سحاب ("clouds") carries a single dot under the
beh. Dots at 8 mm print must stay at least as large as a pencil point
[judgment]; test it before sign-off.

## Failure modes

- A wordmark that reads correctly to the designer and as another word in Arabic.
  Detection: a Claude Opus read-back of the export (the transcript must match
  the
  approved text letter by letter), and the attested-usage check on the word.
- A heavy weight that closes dots. Detection: print at 8 mm.
- Latin and Arabic with equal size values that do not look equal.
- A variable axis set beyond range, silently clamped [S71].
- A calligraphy commission with no transfer of rights.

## If results are bad, check first

Spelling and dot position, then the 24 px test, then the lockup
alignment, then the weight pairing.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Fast and cheap, brand recognition not at stake: typeset an existing
  face, adjusted. Near alternative: a licensed commercial face; check
  the logo-use clause.
- A wordmark the brand will own: custom lettering by a native
  lettering artist, built on a grid. Not a font with a filter.
- A bilingual lockup: design Arabic and Latin in the same pass,
  matching weight and height. Not a Latin mark with Arabic beside it.
- Several weights: a system with a stated construction rule. Not
  separate one-off drawings.
- Calligraphic styles: pick by the brand's register, with a native
  reader's check.

## Traps

- Stretching Arabic letters to fit a Latin box.
- Dots and marks cut by an outline or stroke at small size.
- A wordmark proved only in one size; test at 16 px and on signage.
