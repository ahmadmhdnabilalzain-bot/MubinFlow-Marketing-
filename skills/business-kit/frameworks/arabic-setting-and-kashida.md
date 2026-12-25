# Framework: Arabic setting, shaping and kashida

Verified: 2026-12-11

## When to use it

Before any Arabic text is set in a profile, card, letterhead or
brochure built with the HTML and CSS writer in
`packages/business-kit` ([tools](../tools.md)); when deciding whether
an Arabic column is justified; and when reading the result of the
Arabic read-back. Which edition type to build is a different
question: see [bilingual options](bilingual-options.md). The wording
itself belongs to the Arabic Editor and the `gulf-reader`.

Do not use it to elongate a name or a heading for effect. Stretching
for display is a drawing decision that belongs to the signed identity
or to a calligrapher, not to a justification routine.

## Three things that must be true of every Arabic line

1. **It is shaped.** Arabic letters take a different form at the
   start, middle and end of a joined run, and that choice is made by
   a shaping engine reading the font, not by the text file [S71]. A
   renderer that does not shape prints isolated letters left to
   right: the commonest fault in machine-made Arabic print. The
   writer shapes on the way to PDF and PNG; your part is to supply
   the registered Arabic font so no fallback font breaks a join.
2. **Its direction is declared.** Set the direction on the block
   (`dir="rtl"` and the language) and let the bidirectional
   algorithm place Latin words, digits and punctuation inside it.
   A phone number, an email address, a licence pattern and a mixed
   "Latin name (Arabic name)" line are where order breaks; look at
   each one in the rendered file.
3. **It is read back.** `packages/arabic-check` renders the text in
   its real font, reads it by OCR and compares word by word, and
   checks shaping glyph by glyph (no missing glyph, joins right,
   direction right, digits as chosen). A line is finished when the
   read-back passes, not when it looks right in the source.

## Alignment: the default is not justified

Arabic lines are normally aligned to the right edge [S71]. Keep that
for cards, letterheads, captions, pull quotes, tables, headings and
any column narrower than about eight words a line [judgment]. Ragged
left is honest and even.

Justify an Arabic column only when all of these hold [judgment]:

- it is running body text in a profile or report, three lines or
  more;
- the measure is wide enough for about nine words or more a line;
- the facing English column is justified too, or the page design
  needs a hard left edge;
- the font draws a clean join on the baseline, so a stretched join
  looks like the font and not like a ruled line.

## How a justified Arabic line is filled

The W3C's Arabic layout notes list six ways to change a line's
width: the spaces between words, the small gaps inside words after
letters that do not join forward, wider alternate letter shapes,
ligatures, kashida, and the tatweel character [S71]. They are meant
to be combined, each within its limit [S71]. What that means on the
page:

- **Word spaces alone** are the Latin method. In Arabic they open
  "rivers" of white down the column and make the grey of the text
  uneven [S71]. A justified Arabic column filled only by spaces is
  the mark of a layout mirrored from English.
- **Kashida** lengthens the join between two connected letters. It
  can take any width, and it disturbs the evenness of the text less
  than spacing does [S71]. It is the craft move.
- **Letter-spacing is not on the list.** Adding tracking pulls
  joined letters apart or leaves hairline gaps in the joins. Never
  track Arabic, in body or in headings.

## Where a kashida may go

Not every join is a candidate, and typographers choose particular
joins instead of spreading the stretch across all of them [S71]. The
writer's kashida routine follows the method of an open library that
finds candidate points and gives each a priority from the text
alone, before any font is involved; the caller then decides how many
to use [S73]. The rules of the craft, which the shaping check and
OCR read-back test (`packages/arabic-check`):

- Only at a real connection: never after a letter that does not join
  forward (such as dal, reh and waw), and never across a zero-width
  non-joiner [S73].
- Candidates are ranked 0 to 9 and the best is used first; a
  connection can also be blocked outright; the library's own
  examples block the join from a seen to a final yeh, and any join
  after a lam [S73].
- The same join can rank high in a short joined run and lower in a
  long one, so a rule can prefer short runs for the stretch [S73].
- Avoid more than one kashida in a word [S71].
- Very long kashidas, and kashidas stacked close to each other on
  one line or on neighbouring lines, make the colour uneven [S71].
- Some typefaces need a curved kashida, which a straight extension
  cannot draw [S71]. With such a face, do not justify.

Our working limits, to be judged on the rendered page [judgment]:
at most one kashida in a word; none in a word of two letters; none
in the company's name, a person's name or any word of the mark;
what the bars cannot fill is left short, never forced by wide
spaces or tracking; a paragraph that needs forcing is set ragged.

## How our writer does it, and what that costs

The kashida routine in `packages/business-kit` (`justifyParagraph`)
wraps the paragraph, leaves the last line alone, and stretches each
other line by adding tatweel characters at ranked joins: after
seen-family letters first, then the join before a word's last
letter, then toothed letters, then the rest; never inside lam-alef;
every word gets one before any word gets a second. It returns, per
line, the text, the number of bars added and a `short` flag when the
allowed joins could not reach the measure. It does not fake the
rest.

The tatweel (U+0640) is a character of fixed width that sits in the
text between two joined letters [S71]. Using it has consequences:

- Stretch comes in steps of one bar, so a line can end slightly
  under the measure. A `short` line is honest; many of them in one
  column mean the measure is wrong for the text. Set it ragged.
- The routine does not know a name from any other word. If the
  rendered line shows a bar in the company's name, a person's name
  or a word of the mark, take that paragraph out of justification
  or re-break it so the name sits on the last line.
- It may give a word a second or third bar when a line is very
  loose. Two bars in one word is the sign: narrow the gap by
  re-breaking or set the paragraph ragged.
- The PDF's text now holds tatweel. Copying or searching a
  stretched word in the PDF can miss. Keep kashida out of any line
  a reader may copy: names, addresses, numbers, email.
- The data sheet and `copy-deliverable` hold clean text with no
  tatweel; stretch is added at layout time only, never typed into
  the source. A name whose licence spelling already contains a
  tatweel is kept exactly as the licence shows it, and the status
  notes it.
- The read-back strips tatweel before comparing, so a justified
  column still matches its source. A contact line is compared to
  the sheet character for character, tatweel included.

## Reading the result

Open the rendered PDF or PNG, never the HTML, at 100 per cent and
at thumbnail size.

- Squint at the column. An even grey passes; pale stripes are
  rivers (too much space), dark bars are kashidas stacked across
  lines. Either way, loosen the measure or set it ragged.
- Read the last line of each paragraph: it is never stretched to
  the measure [S71].
- Find every kashida in a heading or a name. There should be none
  that the identity did not draw.
- Read the routine's own result: the bars per line and each `short`
  flag. No word with two bars; no more than one line in four short
  [judgment].
- Check each mixed line (digits, Latin words, brackets, a
  percentage sign) for order.
- Read the `arabic-check` report. "Passed" means the words came
  back as written at the sizes tested. "Unsure" at small sizes on a
  card usually means the type is too small or too light: enlarge it
  or change weight before asking for another read. "Failed" from
  32 px upward means the text is not rendering as written: look for
  a fallback font or an unshaped run. Two failures on the same line
  go to the Creative Director.
- The read-back proves the letters are there and joined. It does
  not prove the wording is good; that is the Arabic gate (4me).
  Say "checked by automated readers" and nothing stronger.

## Worked mini-example

A four-line Arabic paragraph on page 3 of a clinic profile, 78 mm
measure, justified to face a justified English column. First render:
filled by spaces only, a river runs through lines two and three.
With kashida on, line two takes two short extensions in two words
and line three one; the spaces return to near normal. The clinic's
name on line one is untouched. The caption beneath, 42 mm wide,
stays right-aligned and ragged. The read-back passes at every size;
the source text holds no tatweel.

## When the standard move is wrong

- A business card or signature in Arabic: never justified, so no
  kashida for width, whatever the template offers.
- An editable DOCX or PPTX hand-over: the client's application will
  re-justify the text its own way. Deliver those with Arabic
  right-aligned and say so; keep justified Arabic for the PDF.
- A client who asks for "stretched" Arabic headings because a rival
  has them: that is a lettering job for the identity, routed to the
  Creative Director.
- Text set in a display or calligraphic face: do not justify it.

## Choosing

- Ragged left, aligned right, no justification: cards, letterheads, captions,
  quotes, tables, headings and any column under about eight words a line.
  Misfit: a wide report column facing a justified English column.
- Justify with kashida at chosen joins: running body text of three or
  more lines, nine words or more a line, a font with a clean baseline
  join. Misfit: names, titles and short columns, which are never
  stretched.
- Narrow the measure or go ragged: when the report shows more than one
  line in four short. Misfit: fixing line by line.
- Read-back by `packages/arabic-check`: every Arabic line. Misfit: none;
  a line that only looks right in the source is not finished.
