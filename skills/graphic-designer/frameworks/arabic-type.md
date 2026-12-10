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
   face and wants a federal-feeling register [judgment].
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

- Three digit sets exist: European 0 to 9, Arabic-Indic ٠ to ٩ and
  Eastern Arabic-Indic ۰ to ۹ (Iran) [S20].
- A UAE Government Media Office guideline page says to use Western
  (keyboard English) digits in both languages [unverified]. Default to Western
  digits for prices, phone numbers and dates; use
  Arabic-Indic digits only where the client's own Arabic style uses
  them, and be consistent within an asset [judgment].
- Never reverse the digit order within a number [S24]. A phone number
  in an Arabic sentence stays left-to-right as a unit.
- Percent, currency and degree signs move with the language: in
  Arabic-Indic numbers the percent and currency sign sit left of the
  number and the degree sign right [S20]; in Latin digits inside
  Arabic text, check each case on screen.
- Currency: write "AED 290" or "٢٩٠ د.إ"; choose one form and keep to
  it; the Arabic text usually follows the number "290 د.إ" [judgment].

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

Take a Gemini read-back of the export (the transcript must match the approved
text letter by letter); any mismatch points at joins, order or numerals.
