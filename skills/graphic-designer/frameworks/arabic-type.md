# Arabic typography

Verified: 2026-12-06

## When to use

Use whenever Arabic text appears: Arabic-only, bilingual or mixed in one
line. For the layout of a whole bilingual asset read the bilingual
playbook; this file is about letters, lines and numbers.

## Choosing faces

The aim is the same brand feeling in both scripts: matching
personality, similar stroke contrast, similar weights, and a similar
x-height impression at the sizes you set.

1. Match by role, not by name: geometric Latin sans with a geometric
   Kufi-style Arabic sans; humanist Latin with a Naskh-style text face;
   a serif Latin with a Naskh or Amiri-style Arabic [judgment].
2. Open-licence shortlist on Google Fonts, all under the SIL Open Font
   Licence [S25]:
   - Noto Kufi Arabic: geometric, 9 weights 100 to 900.
   - Noto Naskh Arabic: text and long copy, weights 400 to 700.
   - Cairo: geometric sans, weights 200 to 1000.
   - Tajawal: clean sans, 7 static weights 200 to 900.
   - IBM Plex Sans Arabic: neutral corporate sans, 7 weights 100 to 700.
   - Almarai: light UI sans, weights 300, 400, 700, 800.
   - Readex Pro: variable, weights 160 to 700.
   - El Messiri: display with character, weights 400 to 700.
   - Amiri: classical Naskh, regular and bold with italics.
   Weights come from the font project files, not the specimen pages;
   confirm before you promise a weight.
3. A UAE government design system uses Noto Kufi Arabic as primary
   and Alexandria as secondary Arabic faces, with Roboto and Inter for
   English [S29]: a good neutral choice when the client has no brand
   face and wants a federal-feeling register, only for a government
   client that requires that system. Our default with no brand face
   is Inter and IBM Plex Sans Arabic [judgment].
4. Brand-supplied Arabic faces win. If the brand has none, propose an
   Arabic companion to the Latin face and record it for sign-off.

## Setting rules

- Size: Arabic needs more size than Latin to match visually. Match by
  measured letter heights and take the value the client's brand
  guidelines give; the method is in the Creative Director's Arabic and
  Latin typography framework, its one home.
- Line height: Arabic ascenders and descenders reach further than
  Latin [S20]. Use the line height the brand guidelines give; the
  method is in the same framework.
- No letter-spacing. Tracking breaks the joins between letters. Use
  weight, size and word space for emphasis.
- Emphasis: use weight, not italic or underline. Italic Arabic is
  rarely natural [judgment].
- Justification: Arabic justifies by stretching word and sub-word
  connections, with kashida and tatweel lengthening joins [S20]. Excess
  kashida gives uneven colour [S20]. Default to ragged-left (right
  aligned) and avoid justified columns under 40 characters. If the
  client needs justified text, use a layout engine with proper
  kashida (InDesign's Middle Eastern edition, or CSS
  `text-justify: inter-word` with a good face) and review line by line
  [judgment].
- Do not insert tatweel by hand to stretch headlines; it is a fixed
  width and a poor substitute for kashida [S20]. Use a ZWJ to force
  joining when needed [S20].
- Diacritics (tashkeel): leave out in marketing copy unless needed for
  meaning or a religious quotation; if included, check mark positioning
  in the face. OpenType features `rlig`, `calt`, `mark` and `mkmk`
  matter and should stay on [S27].
- Ligatures and joining: keep default features on [S27]; a tool that
  breaks joined letters (letters appear isolated) is not set up for
  Arabic: stop and change the tool settings.

## Numerals

**Short answer for "the price jumps to the wrong end":** digits are
class EN or AN (weak numbers), the plus is ES and currency or percent
signs are ET; only a strong letter fixes its own side. Name the
class, wrap the number in its own left-to-right isolate, give the
phone number an explicit `tel:` link. Detail in "Why a number run
behaves differently" below.

- Three digit sets exist: European 0 to 9, Arabic-Indic ٠ to ٩ and
  Eastern Arabic-Indic ۰ to ۹ (Iran) [S20].
- A UAE Government Media Office guideline page says to use Western
  (keyboard English) digits in both languages [unverified]. Default to Western
  digits for prices, phone numbers and dates; use
  Arabic-Indic digits only where the client's own Arabic style uses
  them, and be consistent within an asset [judgment].
- Name the weak number classes in the hand-off note: European digits
  and Eastern Arabic-Indic digits are EN, Arabic-Indic digits are AN;
  both are weak, so neither fixes its own side. Say which set the
  asset uses and why, and set each price or phone number as one
  isolate (`<bdi dir="ltr">` or the tool's left-to-right isolate)
  [S118]. Worked case: `../examples/arabic-price-poster.md`.
- Never reverse the digit order within a number [S24]. A phone number
  in an Arabic sentence stays left-to-right as a unit.
- Percent, currency and degree signs move with the language: in
  Arabic-Indic numbers the percent and currency sign sit left of the
  number and the degree sign right [S20]; in Latin digits inside
  Arabic text, check each case on screen.
- Currency: write "AED 290" or "٢٩٠ د.إ"; choose one form and keep to
  it; the Arabic text usually follows the number "290 د.إ" [judgment].

### Why a number run behaves differently [S118] [S119]

Unicode gives every character a bidirectional class. Checked with
`unicodedata.bidirectional()` and the annex (UAX #9):

| Characters | Class | Meaning |
|---|---|---|
| European digits 0 to 9 | EN | weak number |
| Arabic-Indic digits ٠ to ٩ | AN | weak number |
| Eastern Arabic-Indic digits ۰ to ۹ | EN | weak number |
| plus and minus signs | ES | separator |
| percent and currency signs | ET | terminator |
| Arabic letters | AL | strong right-to-left |
| Latin letters | L | strong left-to-right |

A letter run is strong: it fixes its own direction. A digit run is
weak: it keeps its own digits in left-to-right order, but anything
beside it that is not a letter takes its side from the neighbours or
the paragraph, which is right-to-left in an Arabic line. So the digits
hold their order while a plus, a percent sign, a currency code or a
Latin name next to them jumps to the far end. The fix is to give the
number its own run: wrap it in a left-to-right isolate (`<bdi>` or
`dir="ltr"` on the web; U+2066 and U+2069 in a design tool) or add
a left-to-right mark beside the sign. A phone number also gets an
explicit link, `tel:+9714...` (digits only, no spaces), so the
dialler never reads the display. Check each case on screen [judgment].

Worked case (fictional): a line for "Wadi Bakery", price and phone.
Typed as one flat string, "للحجز اتصل على +971 4 000 0000 بسعر AED 75",
the plus (ES) has no number on its left, so it takes the line's
right-to-left direction and lands at the far end of the number, and
the Latin "AED" and the figure swap sides, so the price shows as
"75 AED". Fixed: the phone and the price are each a left-to-right
isolate, "للحجز اتصل على <bdi>+971 4 000 0000</bdi>
بسعر <bdi>AED 75</bdi>", and the link reads `tel:+97140000000`.
Done when the screen shows the sign first and the digits in order.

## Mixing scripts in one line

1. Prefer separate lines per language. Mixing is a last resort for
   names and brand terms.
2. When mixed, the line takes the direction of the base language of the
   sentence. Latin inside Arabic reads left to right within its own
   run, and neutral characters (spaces, punctuation) between runs
   resolve by the algorithm and can land on the wrong side [S21].
3. For web text use `dir="rtl"` on the container and wrap Latin brand
   names or numbers in `<bdi>` or `dir="ltr"` spans so they cannot
   disturb neighbours [S21] [S22]. `dir="auto"` uses the first strong
   letter and is not foolproof [S22].
4. In design tools, check mixed lines in the final export; tool
   previews often get brackets and punctuation wrong. Brackets mirror
   in right-to-left text; ornate parentheses ﴾ ﴿ do not [S21].
5. Size and weight balance: match the two runs by measured letter
   heights, by the method in the Creative Director's Arabic and Latin
   typography framework, with the brand guidelines' value.

## Worked mini-example

Headline Arabic "قهوة طازجة في ٧ أيام" is wrong for this client who
uses Western digits; correct is "قهوة طازجة خلال 7 أيام" (Fresh coffee
within 7 days). Face Noto Kufi Arabic Bold, size and line height as the brand
guidelines give. English line "Roasted fresh, delivered in 7 days" Inter
Bold, sized to match. The digit "7"
renders left to right as a single run.

## Failure modes

- Reversed or mixed-up punctuation in exports.
- Kashida stretched headlines with uneven black patches.
- Latin face fallback for Arabic glyphs showing boxes.
- Arabic text tracked out with letter-spacing.
- A shaped-looking Arabic that is actually isolated letters pasted
  from a tool without joining.

## If results are bad, check first

Take a Claude Opus read-back of the export (the transcript must match the
approved
text letter by letter); any mismatch points at joins, order or numerals.

## Numbers that match the Latin (worked ratios)

Measure, do not guess. Set the Latin line, then the Arabic line, and
compare in the layout tool at the same point size.
1. Set both lines at the same point size and measure the Latin cap
   height and the Arabic alef height on the page, in millimetres.
2. Scale the Arabic until the heights and the visual weight agree.
   Match the alef to the Latin cap height first; where the two
   languages are equal, add 5 to 10 per cent [judgment]: Latin
   40 pt, Arabic 42 to 44 pt. Confirm by
   eye at final size, then record the ratio in the spec.
3. Leading: Arabic paragraphs 1.5 to 1.8 of the point size, because
   marks above and below the line need room; display lines 1.1 to 1.2
   [judgment]. Test with the real paragraph (for example 62 words),
   not placeholder text. Body at 11 pt gives 16.5 to 19.8 pt leading.
4. Pair by stroke: a geometric Latin sans pairs with Noto Kufi Arabic
   or Cairo [S25]. Check the stroke weight at the same weight name,
   then adjust one weight step if the Arabic looks lighter. Never
   build "Arabic" by bending the Latin face: no Latin face draws
   joins, and a synthesised Arabic is a fault.
5. Paragraphs are ragged-left (right aligned). No hand kashida. A
   short kashida on the title only, if the face has the glyph, looked
   at by eye. Tracking is declined because it breaks the joins; offer
   weight, size and word space for emphasis instead.

## Digit set, chosen once

Choose Western or Eastern digits once per piece, write the reason,
and apply it everywhere, the phone number included. The pack defaults
to Western digits. If the client asks for Eastern digits "because
they look nicer", answer with the choice and its reason (consistency
with the phone and price lines, and what the audience reads); change
only on the client's written confirmation, then change every number.

## String table for a mixed line

Every supplied string is handled and checked. Example (poster for an
invented souq festival):

- "12-14 March": Western digits; its own left-to-right run. Prevents
  the range reading 14-12.
- Arabic date range: Western digits; each number in an isolated run
  (directional isolates, or `<bdi>`); write "من 12 إلى 14 مارس" so no
  dash has to sit between runs. Prevents the numbers swapping.
- "75 درهم": Western digits; the number as one run, then the word; or
  "AED 75" in the Latin line. Prevents the sign landing on the
  wrong side.
- "800-SOUQ": one left-to-right unit inside the Arabic line; add a
  digit-only form for dialling. Prevents letters and digits splitting
  or reversing.
- "#ليالي_السوق": in its own frame, tested. Prevents the underscore
  joining the words or the tag breaking.
  Hashtag rule: one tag, one run, no spaces; Arabic words joined by
  the underscore, never a hyphen or a space; look at the render to see
  that the hash lands at the start of the tag and the words are in
  order; keep Arabic and Latin words out of one tag; no tracking; type it in
  the Arabic face at the paragraph size, and say the exact string back
  from the export.

How to isolate a run: use directional isolates (U+2066 to U+2069) in
design tools that take them, `<bdi>` or `dir="ltr"` on the web [S21]
[S22]. Check every line in the final export, not the preview. The W3C
Arabic layout requirements are the reference for joining, numerals and
justification [S115].

## Which language leads

If seven in ten readers read Arabic, Arabic goes first on the poster,
on the same grid as the English. It is composed, not mirrored. Check
the Arabic by automated OCR read-back and a shaping check; say
"checked by automated readers", never a certification.
