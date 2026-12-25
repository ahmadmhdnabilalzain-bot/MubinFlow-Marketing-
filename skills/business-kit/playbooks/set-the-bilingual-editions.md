# Playbook: set the bilingual editions

## Trigger

An item whose order chose Arabic and English (the client is asked
before work starts, 5bf; no language is added or dropped). Decide the edition
type before layout; changing it later rebuilds every file.

## Inputs

The kit list, the client's audience, the printer's binding options,
`arabic-brand-sheet`, the grid from the profile.

## Steps

1. Ask who reads which language and where: tender offices and public
   clients often read the Arabic first [judgment]. Done when each item
   has its first language recorded.
2. Choose the edition type with the
   [bilingual options](../frameworks/bilingual-options.md). Where both
   are chosen, start from two editions, one per language, each complete. Done
   when the choice and the reason are on the job note.
3. Build the Arabic beside the English from the same grid, device and
   tokens, as its own composition, never as a mirror at the end. Hold
   it against `punch-dar-al-takaful.md` and `punch-fanr.md` in the
   studied profiles: Arabic titles at the scale of the English, one
   device working in both directions. Done when both exist in one
   working file before either is polished.
4. Set what mirrors and what does not: layout order, alignment, page
   numbers and page turn mirror; numbers, logos, charts, clocks and
   media controls do not. Done when a list of exceptions is in the file
   notes.
5. Set the type with the HTML and CSS writer so it is shaped: the
   registered Arabic font at a weight tested at size, direction set on
   every block, no tracking, right-aligned by default and justified by
   kashida only under the rules in
   [Arabic setting and kashida](../frameworks/arabic-setting-and-kashida.md).
   Done when the `packages/arabic-check` read-back passes on the
   rendered file.
6. Photographs that carry text, a logo or a recognisable place are
   re-cropped, never flipped. Done when none is mirrored.
7. Digits: keep Western digits in phone numbers and figures in both
   languages unless the client says otherwise. Done when the style is on
   the sheet.
8. Names: copy the English and Arabic forms exactly from the licence;
   never retranslate or re-spell. Done when each name matches the sheet.
9. Dates: Gregorian first; add Hijri only when the client asks, and
   check the conversion with the client. Done when no unrequested Hijri
   date appears.
10. Send every Arabic line to the automated readers for wording
    (ledger 4er, 4me): blind reads, a back-translation, and each
    dialect word, idiom or slogan found in real UAE use or replaced.
    Arabic goes through the Arabic gate (4me). Done when the sheet
    of results is attached and the hand-off says "checked by automated
    readers", never that a person or a native speaker checked it.

## Decision points

- Back-to-back binding: the Arabic half binds on the right edge of its
  own reading direction; confirm the spine with the printer before layout.
- Parallel columns suit short profiles up to 12 pages; text length
  differs by block, so blocks must flex.
- Digital only: one PDF with a language switch on page one, or two PDFs;
  the web version holds the live copy.
- When the two reads disagree, the plainer Modern Standard line wins.

## Quality gate

Both languages complete where text shows; page order and numbers follow
each language's direction; the Arabic looks designed beside the studied
UAE profiles; the read-back and the usage check are on file.

## Output

Edition decision and exception list in the job note; the editions
themselves in `design-deliverable`.

## Failure modes

- Mirrored layout with Latin proportions and a squeezed Arabic line.
- A justified Arabic column filled by stretched spaces, or by tatweel
  typed into the text; the first leaves rivers, the second changes the
  words the data sheet holds.
- Arabic outlined before the text is final; an outlined mistake cannot
  be edited, so keep a live copy.
- A foil or emboss finish on thin Arabic strokes under 8 pt loses dots
  and joins [judgment].

## Effort

Setting up: half a day; each page then costs a second layout.

## Choosing

- Two complete editions: the usual pick, a profile or brochure read in one
  language. Misfit: a one-sheet item, where both fit on one face.
- Parallel columns: a short profile up to 12 pages. Misfit: long text,
  where the blocks differ in length and break the columns.
- Back-to-back binding: a printed book with both languages complete.
  Misfit: a digital piece, which takes one PDF per language.
- Mixed lines on one page: signs and cards. Misfit: running text,
  which reads badly in two directions.
