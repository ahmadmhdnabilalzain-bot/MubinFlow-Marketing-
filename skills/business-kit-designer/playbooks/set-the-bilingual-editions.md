# Playbook: set the bilingual editions

## Trigger

Any item that shows text in Arabic and English. Decide the edition type
before layout; changing it later rebuilds every file.

## Inputs

The kit list, the client's audience, the printer's binding options,
`arabic-brand-sheet`, the grid from the profile.

## Steps

1. Ask who reads which language and where: tender offices and public
   clients often read the Arabic first [judgment]. Done when each item
   has its first language recorded.
2. Choose the edition type with the
   [bilingual options](../frameworks/bilingual-options.md). Default: two
   editions, one per language, each complete. Done when the choice and
   the reason are on the job note.
3. Build the Arabic beside the English from the same grid and tokens,
   never as a mirror at the end. Done when both exist in one working file
   before either is polished.
4. Set what mirrors and what does not: layout order, alignment, page
   numbers and page turn mirror; numbers, logos, charts, clocks and
   media controls do not. Done when a list of exceptions is in the file
   notes.
5. Set the type: registered Arabic font at the weight tested at size,
   not the Latin weight carried over; check joins, dots and vowel marks
   in the exported PDF. Done when a read-back shows every dot and join.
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
10. Run the attested-usage check on every Arabic line: two blind reads by
    different model families, a back-translation, and each dialect word,
    idiom or slogan found in real Gulf use or replaced (ledger 4cx).
    Mark each line `[AU pending]` until it passes. Done when the sheet of
    results is attached and nothing tells the client a native speaker
    checked the work.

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
each language's direction; the read-back and the usage check are on file.

## Output

Edition decision and exception list in the job note; the editions
themselves in `design-deliverable`.

## Failure modes

- Mirrored layout with Latin proportions and a squeezed Arabic line.
- Arabic outlined before the text is final; an outlined mistake cannot
  be edited, so keep a live copy.
- A foil or emboss finish on thin Arabic strokes under 8 pt loses dots
  and joins [judgment].

## Effort

Setting up: half a day; each page then costs a second layout.
