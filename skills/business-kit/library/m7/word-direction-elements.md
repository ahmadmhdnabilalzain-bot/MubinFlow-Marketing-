# Word direction elements in the file format

Verified: 2026-12-14 (Microsoft Learn pages for the ISO/IEC 29500
elements read today; the grep commands were run on a small test file
made here; Word itself was not run).

Use when: you build or repair a `.docx` template, a generator writes
Word files for an Arabic client, text comes out left to right though
the paragraph looks right to left, or a table, page number or binding
gutter sits on the wrong side. Not for: what the buttons do in the
program (see [Arabic in Office tools](arabic-in-office-tools.md)); the
look of the type (see [Arabic setting](
../../frameworks/arabic-setting-and-kashida.md)).

Map: the five levels from "Which element, which level"; the
interaction from "How they combine"; the check from "Check a file";
the cases from "Traps".

## Which element, which level

Direction in WordprocessingML is set at five levels, each by its own
element. A file that sets one level and not the others is the usual
cause of a mixed result [S34411][S34412][S34413].
1. Paragraph: `<w:bidi/>` inside `<w:pPr>`. The paragraph is laid out
   right to left. It affects only four paragraph properties: `ind`
   (indents), `jc` (alignment), `tab` (tab stops) and `textDirection`
   [S34411]. So the first-line indent starts on the right, and the
   paragraph mark sits on the right.
2. Run: `<w:rtl/>` inside `<w:rPr>`. The run's characters take
   right-to-left characteristics: formatting comes from the
   complex-script values, and neutral and weak characters are forced
   to run right to left [S34412]. Spec rules: do not use it on
   strongly left-to-right text; do not turn it off on strong
   right-to-left text, the behaviour is unspecified [S34412].
3. Table: `<w:bidiVisual/>` inside `<w:tblPr>`. The cells are stored in
   logical order and shown right to left: the first cell in the file
   is the rightmost on the page, and a left border becomes a right
   border on screen [S34413].
4. Section: `<w:bidi/>` inside `<w:sectPr>` (the same name as the
   paragraph element, in another parent). The page is presented right
   to left: page numbers sit on the right of the text and columns fill
   right to left; it does not change how text lays out inside
   [S34411].
5. Binding gutter: `<w:rtlGutter/>` inside `<w:sectPr>`. The gutter is
   added on the right side; if the gutter is on top, this is ignored
   [S34414]. Needed for a bound Arabic booklet printed from Word: the
   spine is on the right [judgment].

Related: `<w:cs/>` on a run forces complex-script formatting whatever
the characters are, so `bCs` applies, not `b` [S34414]. `<w:rFonts
w:cs="..."/>` names the complex-script font, `szCs` the size, `iCs`
italic [S34412]. `<w:jc>` sets alignment [S34414]; `<w:textDirection>`
sets the flow of text (for example bottom to top) for a paragraph, a
cell or a section, and is separate from `bidi` [S34414].

## How they combine

1. `bidi` on the paragraph does not reorder the text inside it. Text
   order comes from the run level and from the Unicode algorithm
   [S34411]. A paragraph with `bidi` and a Latin first word can still
   show punctuation in the wrong place.
2. `rtl` on a run changes the formatting source: bold, italic, font
   and size come from the complex-script settings [S34412]. A run that
   has `rtl` but no `cs` font falls to the style's default for that
   script: set the Arabic font in the style's complex-script slot, or
   the run shows an unwanted face [judgment].
3. `jc` in a `bidi` paragraph is read with the direction: the spec
   says `bidi` affects how `jc` is applied [S34411]. Whether the value
   `left` then means the visual right edge is not stated on the pages
   read; do not guess. Write the alignment you need, render a test
   paragraph, and look [unverified].
4. Table direction and cell text are separate: a `bidiVisual` table
   with a left-to-right paragraph in a cell shows Arabic words aligned
   to the wrong side. Set `bidi` on each cell paragraph too.
5. Page numbers and headers are separate stories: a section `bidi`
   puts page numbers on the right [S34411]; the paragraph in the
   footer still needs its own `bidi`.
6. A style sets the default; direct formatting overrides it. Put `bidi`
   and `rtl` in the styles, so staff typing new text inherit them
   (see the choice "Direction set in the paragraph style" in the
   Arabic in Office tools file).

## Check a file

A `.docx` is a zip; the body is `word/document.xml`, and styles are in
`word/styles.xml`, headers and footers in `word/header*.xml` and
`word/footer*.xml`. Run on a copy:
- Count direction elements: `unzip -p f.docx word/document.xml | grep
  -o '<w:\(bidi\|rtl\|bidiVisual\|rtlGutter\|cs\)[ />]' | sort | uniq
  -c`. On the test file made here it gave `<w:bidi/` 2 (one in a
  paragraph, one in a section), `<w:bidiVisual/` 1, `<w:rtl/` 1 and
  `<w:rtlGutter/` 1.
- Count paragraphs against paragraphs with `bidi`, with these two
  commands on the unzipped body:
  `grep -o '<w:p[ >]' | wc -l`
  `grep -o '<w:pPr><w:bidi/>' | wc -l`
  Every Arabic
  paragraph needs the second. Done when the counts match for Arabic
  parts and no Arabic run lacks `rtl` where a style does not carry it.
- Look in `styles.xml` for `<w:bidi/>` in the paragraph styles the
  template uses, and for the complex-script font (`w:cs=`) in the
  defaults.
- Open the file in the client's tool and run the test paragraph (see
  the Arabic in Office tools file). The grep proves the file says
  right to left; only the render proves it looks right.

## Traps

- A generator that writes `jc="right"` and no `bidi` gives right-aligned
  text with left-to-right punctuation; direction first, then alignment
  [S34411].
- `rtl` on a Latin brand name or number run: unspecified, and not
  needed [S34412]. Keep such runs without `rtl`.
- A table copied from a left-to-right template keeps its direction;
  add `bidiVisual` to the table and `bidi` to each cell paragraph
  [S34413].
- A booklet with the gutter on the left in an Arabic book: the spine
  is on the right [judgment]; set `rtlGutter` for the section [S34414].
- The two `bidi` meanings share a name: search the parent element
  (`pPr` or `sectPr`) before you count.
- Word for the web, Google Docs and LibreOffice may read these
  elements differently; none was run here [unverified].

## Worked case (invented)

A law firm's bilingual contract template. The Arabic half has the
right alignment but every full stop sits at the start of the line and
the numbered clauses count from the left. The grep shows 3 `bidi`
elements against 40 Arabic paragraphs: the direction was set by hand
on three paragraphs only. Fix: `bidi` in the clause style and the body
style, `bidiVisual` on the party table, section `bidi` for the Arabic
half. The count now matches, and the test paragraph renders correctly
in the client's tool.
