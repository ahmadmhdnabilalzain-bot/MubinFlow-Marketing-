# Automated review: the checks that replace a person

Owner decision `LEDGER.md` 4er (2026-12-11): no person is in the
loop. Every check that once waited for a native reader or a stranger
is run by the system on every job. This file names each check, its
pass line and the honesty rule. Packs link here instead of repeating
the lines.

Verified: 2026-12-11

## The checks

- **Machine Arabic check** replaces a person reading the render.
  Pass: every word reads back at each size asked, no missing
  glyph, joins, direction and digits right.
- **Blind reader panel** replaces a native reader. Pass: the
  editor, Gulf and back-translation readers all pass, no drift.
- **Risk classes avoided** replaces a person releasing risky
  wording. Pass: no legal, religious, royal, national or health
  wording is published.
- **Machine stranger test** replaces a stranger shown the mark.
  Pass: name and sector read as set out below.
- **Blind guide task** replaces a person using the guide. Pass: 3
  of 3 placements correct.

### Machine Arabic check

- The real page or mark is rendered with its real fonts and read
  back by OCR at 16, 24, 32 and 64 px (more if asked). Tashkeel,
  tatweel, alef and yaa forms and digits are normalised, then both
  sides are compared word by word.
- Shaping is checked glyph by glyph: no `.notdef`, letters that
  should join do join, runs are right to left, digits are the set
  the brief chose and never mixed in one run, no Latin punctuation
  in an Arabic run where an Arabic form exists.
- Page signs: `lang="ar"` and `dir="rtl"` on Arabic blocks, Arabic
  as DOM text, the face loaded.
- Verdict `passed`, `failed` or `unsure`. A word that does not read
  back, or a shaping fault, is `failed`. Read-back below the set
  threshold is `unsure`, and `unsure` is not a pass.
- It checks letters and shaping, not meaning. The panel judges
  meaning.

### Blind reader panel

- Three model readers read every word apart from each other, each
  seeing only the piece, its audience and channel: the Arabic editor
  (spelling, grammar, brand sheet), the Gulf reader (register,
  dialect, address, sensitivity) and a back-translation reader that
  sees only the Arabic and writes the English meaning. A fourth call
  compares that English with the brief's intent and marks drift.
- The piece passes only when all three pass and there is no drift.
  Any `failed` or `unsure` goes back to the writer: at most 2
  rewrite rounds, then the piece is refused with the findings.
- An answer that does not parse is a failed reading, retried once.
- The readers are models. Say so; see the honesty rule.

### Risk classes avoided

- Legal, religious, royal, national and health wording is never
  passed by the panel. The result is `refused-risky` with the span.
  The system rewrites to avoid the claim, or leaves it out and tells
  the client what was left out and why. Nobody is asked to release
  it.

### Machine stranger test

- The mark is rasterised at 16, 24, 32 and 64 px and under a blur
  series; the silhouette must survive (perceptual hash against the
  256 px reference) and must not be confused with a plain generic
  mark in the comparison set.
- The name must read back by OCR at each size.
- N blind model viewers (default 5) each see the mark once, with no
  brief, and answer in a fixed shape: the name they read, the
  sector, three words for the feeling. Pass: the name read by at
  least 4 of 5 at full size and 3 of 5 at 32 px, and the sector
  placed by at least 3 of 5.

### Blind guide task

- A model given only the short guide page places the mark on three
  layouts (light, dark, photo) as position, size and colour version.
  A checker measures clear space, minimum size and colour rule from
  the guide's numbers. Pass: 3 of 3 correct.

## Honesty rule

- Never write or say that a person, a native speaker, a calligrapher
  or a stranger checked anything. The words are "checked by
  automated readers".
- Name what ran: the machine read-back, the shaping check, the
  panel, the viewers. Give the date and the result of each.
- A model reader is a model. It does not stand in for a person's
  ear, and nothing says it does.
- A passed check is not a claim of compliance, certification or
  regulator acceptance, and not a claim that a mark is unique or
  registrable.

## Where it applies

[Website standard](../../skills/quality-reviewer/frameworks/website-standard.md)
line 9, the
[logo sheet](../../skills/quality-reviewer/checklists/logo-sheet.md)
line 6, the gulf-reader and arabic-editor packs, the logo
designer's hand-over and the operations manager's
[sign-off gates](../../skills/operations-manager/playbooks/sign-off-gates.md).
