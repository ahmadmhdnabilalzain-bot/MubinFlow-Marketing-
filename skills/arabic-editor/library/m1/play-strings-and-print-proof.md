# Playbook: check a strings file, a screen and a print file

Verified: 2026-12-14

Read when Arabic is delivered as a resource file, a screen build or a
PDF. Covers strings, plurals, direction, print proof and the search
keys that sit beside them.

## Trigger

A strings file (JSON, XML, .po, ARB), a staging link, a PDF or print
proof, or a product feed that must be searchable in Arabic.

## Brief

- The file or link; the source strings; the platform's plural
  categories; the digit rule; the font in the layout.
- For a feed: the fields a shopper searches.

## Steps

1. Placeholder check: each `{name}` in the English appears once in the
   Arabic ([strings](ui-strings-and-print-proof.md)).
2. Plural check: all six forms where a count is shown; the counts 0, 1,
   2, 11 and 100 on screen.
3. Direction: `lang`/`dir` on the root, logical properties, mirrored
   and unmirrored elements as listed. Once `dir` is set in markup,
   delete any CSS `direction` line that repeats it (finding
   "duplicate direction"): [rule and W3C excerpt](
   ui-strings-and-print-proof.md#direction-and-mirroring). Done when
   no stylesheet sets the base direction.
4. Longest string and narrowest button; no truncation inside a word.
5. Print: `pdffonts`, 400 percent zoom on shaping, line ends, kashida
   and gaps, mixed lines, digits.
6. Extract the text from the PDF only to test accessibility; never
   proof from it.
7. Feeds and site search: the check runs on your text
   (`scripts/search-key.mjs`, compact keys for names); list the
   variants yourself by the [search rules](arabic-search-rules.md).
8. Hand in: a fix list by file and key, with level and owner.

## Quality gate

- Every counted noun has all six forms or a stated engine limit.
- No string built by joining parts.
- Print file proofed from the rendered page, with the font check shown.
- Search keys never written back into display text.
- What was not run (a device, a font, a press) is named.

## Choosing

- A design file in an image: send back. Why not proof the image:
  text cannot be searched or fixed.
- A site with mixed Arabic and English: audit with the site-audit fix
  list too ([site audit](../../playbooks/site-audit-fix-list.md)). Why
  not this alone: it holds string and print only.
- A voice file: the speech playbooks. Why not this: audio is a
  separate check.

Fits: apps, sites, brochures, feeds. Does not fit: display lettering.
