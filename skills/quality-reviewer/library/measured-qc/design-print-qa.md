# Design and print QA: type, layout, preflight and the glance test

Read with the [design review checklist](../../checklists/design-review.md)
and [review a design deliverable](../../playbooks/review-design-deliverable.md).
Those judge the idea and the brand fit; this file gives the measurable
rows under them: typography, layout and spacing, print preflight and the
glance test. Verified: 2026-12-13. Tags: [S#] source; [judgment] pack
rule; [run here] executed on this host (ImageMagick 6.9, poppler's
`pdfinfo`, `pdffonts`, `pdfimages`, pypdf 6.17, Node 22).

## 1. Typography rows

Rule: each row has a measure or a named look; "the type looks off" is
not a finding. The eye pass names the fault, the measure confirms it.

- Contrast: text against its ground, WCAG ratio 4.5 to 1 for body, 3 to 1
  for large text [S1]. Compute it, never judge it: the grey 777777 on
  white reads 4.48 and fails; 767676 reads 4.54 and passes [run here]. A
  text over a photograph is measured on the lightest patch behind it, not
  the average.
- Size: body text on a phone at least 16 CSS px; below it, iOS zooms a
  form field on focus [judgment]. In print, body at 9 pt or more in
  every language (10 to 12 pt for long running text); Arabic needs more
  height than Latin for the same legibility [judgment].
- Line length: 45 to 75 characters for running text; 30 to 40 for a
  narrow column; over 90 loses the reader's return [judgment]. Count the
  longest line.
- Leading (line spacing): 1.3 to 1.6 times the type size for body; Arabic
  at the top of that range or above, because the marks above and below the
  line need room [judgment]. WCAG 2.2 requires that content survive line
  height 1.5, letter spacing 0.12 and word spacing 0.16 of the font size
  set by the user [S6825].
- Hierarchy: at most three sizes and two weights per layout in a card or
  post; the headline at least 1.5 times the body size and the step
  between levels visible at arm's length [judgment]. The squint test
  below shows it.
- Widows, orphans and rivers: a last line of one short word, a first
  line stranded at the page foot, a white channel through justified text.
  Fix by rewording or by a manual break, not by shrinking the tracking
  [judgment].
- Kerning and tracking: read the pairs that fail in any font (AV, To,
  Ty, 1 and 7, a full stop after a capital in a logotype) at 200 per cent.
  Tracking of large display text is tighter, of small caps looser
  [judgment].
- Quotes, dashes, numerals: typographic quotes, not straight marks; an
  en dash for ranges; one numeral system per piece. Arabic text takes
  either Arabic-Indic digits or Western digits as the client's guide says,
  never a mix in one price [judgment]
  ([Arabic edition rows](../../frameworks/arabic-edition-rows.md)).
- Arabic shaping: letters join and take position forms; a broken join,
  a letter in isolated form where it should join, a tashkeel (vowel mark)
  that collides with the line above, or a Latin full stop at the wrong
  end are faults caught by the reader panel and
  [Arabic letterforms](../../frameworks/arabic-letterforms.md).
- Mixed script: an English brand name inside Arabic text must sit on the
  same baseline with matching optical size; Arabic type looks smaller than
  Latin at the same point size, so the Latin is often set 10 per cent
  smaller [judgment].

## 2. Layout and spacing rows

Measure with a ruler tool or a script, not by eye:

- Margins: equal on opposite sides within 1 unit of the layout's base
  grid (a 4 or 8 px grid for screens, 3 mm for print) [judgment].
- Alignment: left edges (right edges for Arabic) share one value; read
  the bounding boxes in the browser (`getBoundingClientRect`) or in the
  design file and list the odd one out.
- Spacing scale: the gaps between blocks come from one scale (4, 8, 16,
  24, 40); a 13 px gap is a finding [judgment].
- Safe areas: nothing important inside the platform's overlay zones
  (the caption, button and profile overlays of a vertical feed); see
  [platform specs](../../../platform-specs/SKILL.md).
- Touch targets: anything tapped on a phone is 44 by 44 CSS px or more, 48
  for the main action; only a link inside a running sentence is exempt.
  WCAG's own AA figure is lower [S6824] and is not our pass line; 44 is its
  AAA figure [S18618].
- Image treatment: same crop ratio, same grade, same edge treatment
  across a set ([set consistency](../../checklists/set-consistency.md)).

## 3. The squint test and the grey test

Squint [run here, on two test images]: shrink the layout to 12 per cent, blur
it, and scale back, so only masses are left:

    convert design.png -resize 12% -blur 0x1 -resize 800% squint.png

Pass: the eye lands on the headline first and the offer second, and the
logo is findable. If three blocks have the same weight, the hierarchy has
failed. This is the same idea as the five-second test in
[glance reading](../../../out-of-home/glance-reading.md).

Grey: convert to greyscale and look again. A hierarchy carried by colour
alone fails for a colour-blind reader and in a one-colour print
([logo sheet](../../checklists/logo-sheet.md)). Colour alone as meaning is
also a WCAG failure
([accessibility rows](../../frameworks/accessibility-rows.md)).

## 4. Print preflight, run from a PDF

A preflight reads a file's technical facts before a printer does. A
supplier's own preflight is authoritative; this one is a first check so a
bad file never reaches them. Tools: `pdfinfo`, `pdffonts`, `pdfimages` and
pypdf, all free; veraPDF checks PDF/A and PDF/UA, not PDF/X [S6823], so
a PDF/X pass needs the printer's preflight or Acrobat's (a paid tool
we do not have needs the owner).

Commands, run on a one-page test PDF made by ImageMagick [run here]:

    pdfinfo -box card.pdf      page size and the five boxes
    pdffonts card.pdf          fonts and whether embedded
    pdfimages -list card.pdf   each image: size, colour, ppi, mask

What the run showed: media box 600 x 400 pt; no TrimBox and no BleedBox;
no output intent (pypdf: `/OutputIntents` absent); one RGB image at 72 ppi
with a soft mask; no fonts. Read as a finding list: a print file with no
trim and bleed boxes, in RGB, at 72 ppi, fails four rows at once.

Trap [run here]: a PDF exported from a raster tool looks perfect on
screen and fails those rows; open it with the three commands, never by
eye alone.

Rows and thresholds [judgment]; read the supplier's own sheet first:

- Size and boxes: trim size equals the order; bleed present on all four
  sides (UAE resellers commonly ask for 3 to 5 mm; the out-of-home pack
  records 5 mm from one supplier, so follow the supplier's sheet
  [out-of-home](../../../out-of-home/static-and-print-files.md)); TrimBox and
  BleedBox set.
- Fonts: every font embedded, or converted to outlines. A missing font
  substitutes and re-flows the text, which for Arabic breaks the shaping.
- Colour: CMYK for offset print with the printer's profile; spot colours
  named; no RGB images unless the printer converts them. Ask the printer which
  profile the press uses; when none is named, PSO Coated v3 (FOGRA51)
  for coated and PSO Uncoated v3 (FOGRA52) for uncoated (FOGRA39 is the
  older coated reference [S6827] [unverified: the page did not load]). A total
  ink limit near 300 per cent for coated stock is a common rule [judgment,
  recalled; confirm with the printer]; 280 for uncoated, 240 when the stock is
  unknown [judgment].
- Image resolution: 300 ppi at the final size for a card or a brochure;
  lower for a large-format board, as the viewing distance allows
  ([glance reading](../../../out-of-home/glance-reading.md)).
- Line weight: no printed rule under 0.25 pt, and a logo mark keeps
  1.5 pt at card size; text knocked out of
  a dark ground at 8 pt or more with no thin serifs [judgment].
- Rich black and small text: text in four-colour black mis-registers; use
  pure K for small type [judgment].
- Transparency and overprint: flattening on a PDF/X-1a file; PDF/X-4 keeps
  live transparency [judgment]. Name the target standard in the order.
- Safety: text at least 3 mm inside the trim, the sheet floor. On a
  business card keep text, icons and logo 6 to 8 mm inside the trim
  (card-bans 2).

Choosing: a digital print shop's business cards: boxes, fonts, CMYK and 300
ppi, and send the shop's own preflight result with the file. A large-format
banner or a wall: size, bleed, ppi at viewing distance, and the supplier's
template. A brochure for an offset press: the full list and a printed proof
(its cost comes out of the order's budget; past it, the owner decides). A file
only for screens: none of this, check the pixel size and colour space.

## Choosing

- Reel or post for a phone: the touch row does not apply to a picture;
  apply the safe-area row.
- A web page or app screen on a phone: 44 by 44 is the pass line, 48 for the
  main action [S18618].
- A print job: the printer's profile and bleed win over any figure here;
  with none named, use the profile in section 4; FOGRA39 is the older
  reference [S6827] [unverified: the page returned 404 on 2026-12-14].
- A set of pieces: compare the set, not each piece alone.

## Traps

- Passing a phone target under 44 by 44 because WCAG AA allows less: our
  line is 44.
- Judging contrast by eye; compute it ([S1]).
- Quoting the 300 per cent ink limit as a standard: it is recalled and
  held until the printer confirms [judgment].

## 5. The glance test as a reviewer's row

For any board, bus-side, lift screen or feed card: seven words or fewer,
one idea, the brand findable, letters tall enough for the distance
([glance reading](../../../out-of-home/glance-reading.md) holds the tables).
Method: grab the final at actual aspect ratio, shrink to the size it
appears from the nearest viewing distance, hold five seconds, and write
what a person new to it would recall. The reviewer does not claim that a
person did this; the row says "checked by the squint and brevity
method" and holds `held for reader panel` where a panel is required
([viewer](../../frameworks/reading-the-viewer.md)).

Choosing between the tests: squint for hierarchy of a card or a post;
brevity (words and seconds) for a board; the size sheet for a mark
([logo sheet](../../checklists/logo-sheet.md)); the grey test for any
piece going to a one-colour print.
