# Typography: Arabic with Latin, and bilingual lockups

Verified: 2026-12-14

## When to use it

Use it when choosing brand typefaces, directing Arabic layouts, building
a bilingual logo lockup or reviewing any Arabic text. Skip it for
Latin-only internal documents.

## Arabic is joined: what that changes

- Never add letter-spacing to Arabic. Letters join, and spreading
  joined letters apart breaks the word; the proper tool is kashida
  (stretching a joining stroke), and too much gives uneven colour
  [S3].
- Do not track Latin and Arabic with one value; set each script on its
  own.
- Arabic ascenders and descenders reach further than Latin ones, so
  Arabic needs more line height than Latin at the same size [S3].
  No per-family values were found in a citable source, so measure per
  family: set a three-line paragraph in each script at its final size,
  raise the Arabic line height until the lowest descender clears the
  next line's highest ascender with a visible gap, and record the
  result per family in the brand guidelines.
- Mixed-script lines need the baselines and proportions aligned [S3].
- Italics and faux-bold distort Arabic; choose a family with real
  weights, and never slant Arabic to match Latin italic.
- Justify with care: Arabic justification stretches strokes, not
  spaces, and software without kashida support leaves rivers.

## What the layout standard says, read 14 Dec 2026

The W3C Arabic layout requirements [S13409]:
- Arabic lines are normally right aligned.
- Justification can use five of its mechanisms: word spaces,
  intra-word spaces, wider glyph forms, kashida and ligatures. They
  are combined, and the aim is even colour, not equal lines.
- To force joining use the zero-width joiner; the page marks the
  tatweel character as not recommended, because it has a visible
  width [S13409]. This is why the display role below bans it.
- Digit sets differ by region: choose once [S13409].

## Choosing

- One family designed for both scripts: fits a brand with much text
  in both languages. Does not fit a luxury wordmark that needs a
  custom hand; why not one family there, the identity wants the
  hand.
- Two matched families: fits a brand that already owns the Latin
  face. Why not unmatched pairs: measure letter heights first.
- Calligraphy for the logotype, a plain text face for reading: fits
  a long-lived name. Does not fit a short campaign.
- Justified Arabic: fits a narrow column with a font that supports
  kashida. Near alternative, ragged left: fits captions and
  software with no kashida; why not justify there, it leaves rivers.

## Styles, and when to use each

- Naskh: the default for text and body copy [S3].
- Kufic and its modern geometric descendants: angular; common for
  logos and headlines. "Kufi" is an umbrella for angular styles [S3].
- Thuluth: for large decorative use, not body text [S3].
- Diwani and Ruqah: handwriting-based; Ruqah reads as everyday
  handwriting [S3]. Both suit personality work, not long text.
- Calligraphy against modern type: a calligraphic style, drawn by
  code, suits a logotype that will live for years; use a modern text
  face for everything that must be read at small sizes.

## Pairing Arabic with Latin

1. Match the x-height and loop height across scripts [S4]. Done when
   Arabic and Latin lowercase look the same height side by side.
2. Match stroke contrast and weight; letter widths should look alike
   [S4].
3. Default pair: Inter with IBM Plex Sans Arabic; a client's own
   brand fonts are kept; two families at most. Prefer a pair designed
   for both scripts. Open alternatives: Noto Naskh Arabic (SIL OFL) [S6] and the
   IBM Plex family (SIL OFL) [S7]. Confirm the licence for any other font
   ([rights clearance](../playbooks/rights-clearance.md)).
4. Size by measurement, not by rule of thumb. This is the one home
   of the Arabic to Latin size method: set both scripts at the same
   nominal size and match them by measured letter heights for the
   pair of typefaces in use. A pair designed together (such as the
   Plex pair) needs little or no change; mixed families need more. The
   client's brand guidelines fix the value per brand, and every other
   file points here and to those guidelines. [judgment]
5. Weights map one to one: Regular with Regular, Bold with Bold.

The Dubai government typeface is a risk for client work: its end
user licence may limit use to the licensee's own purposes [unverified].
Read the full licence before client use; default to open fonts.

## Roles, weights and sizes (a worked set)

Name the roles once; give each a weight, a size and a line height.
Arabic is set larger than Latin at the same nominal size (matched by
measured letter heights) and gets a taller line. Example for a
museum using a custom display Arabic and a paired text family:

- **Display:** weight 700, Arabic 56 px on a 72 px line (1.29 for a
  one-line headline); Latin 48 px on 56 px. Tatweel is never used to
  fit a lock-up: redraw the join or change the lock-up.
- **Text:** weight 400, Arabic 18 px on 32 px (1.78); Latin 16 px on
  24 px (1.5). The measured ratio here is 18 / 16 = 1.125.
- **Caption:** weight 500, Arabic 14 px on 24 px (1.71); Latin 12 px
  on 18 px (1.5). Never below 12 px Latin or 14 px Arabic on screen.
- **Ticket (thermal, 203 dpi):** weight 700 only, strokes at least 3
  dots; Arabic at least 28 dots high and Latin 24 dots, on lines of
  36 and 30 dots [judgment]. 8 dots are 1 mm.
- **Digits:** chosen once for the whole system (Western by default
  for tickets and prices) and written in the guidelines; the same
  digit set in Arabic and Latin lines of one asset.

Check each role by setting a three-line paragraph at its final size
and confirming that no descender touches the next line's ascender.

## Digits

- Arabic text in the Gulf may use Western (0 to 9) or Eastern Arabic
  numerals; usage varies by country and even within one [S5]. Keep one
  system per asset and follow the client's existing material.
- Never reverse the digits inside a number such as a phone number [S5]. Phone
  numbers, prices and dates need the attested-usage check.
- Default to Western numerals in prices and phone numbers for a
  mixed-audience UAE brand [judgment].

## Mirroring and layout

- Mirror layout, reading order and directional icons; do not mirror
  numbers, untranslated text, charts, or icons with no direction [S8].
- Media controls and progress bars follow the media direction, not the
  reading direction [S8].
- Paragraphs of three or more lines align to their own language; one
  or two lines follow the layout direction [S5].
- On the web, set `dir="rtl"` on the document element, not with CSS
  alone; `lang` does not set direction [S38].
- Logos: do not mirror a Latin wordmark. Provide a separate Arabic
  lockup rather than flipping the layout [judgment].

## Bilingual logo lockups

1. Design both lockups, Arabic-first and Latin-first, as equals when
   the audience is mixed. State which leads where in the guidelines.
2. Align the scripts on a shared baseline or a shared optical centre;
   state which.
3. Scale Arabic to match Latin x-height or cap height; test at the
   minimum size, where Arabic dots and joins fill in first.
4. Keep clear space equal to the height of the tallest letter.
5. Provide separate files: Arabic only, Latin only, horizontal and
   stacked bilingual.

## Review checklist for Arabic text

- Joins unbroken; no letter-spacing; no mixed fonts inside a word.
- Diacritics only when needed for meaning (the attested-usage check).
- Line breaks do not split a word group awkwardly.
- Numbers, punctuation and brackets display in the right order.
- Copy was written in Arabic, not machine-translated.

## Worked mini-example (Rimal Roastery)

Wordmark: Latin in a geometric sans, Arabic as a custom Kufic-based
logotype with matching stroke weight. Body: IBM Plex Sans Arabic with
IBM Plex Sans [S7]. Arabic body sized after the letter heights of the pair were
matched, with the line height measured for the family, both recorded in
the guidelines, and no tracking on Arabic. Phone numbers set in
Western numerals in both versions.

## Failure modes

- Latin layout flipped by script without redesign. Detect: the
  headline hierarchy reads backwards.
- Arabic set in a font that lacks real bold. Detect: smeared strokes.
- Mixed digit systems in one asset. Detect: scan every number.
