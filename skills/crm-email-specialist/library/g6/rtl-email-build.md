# Right-to-left email: Arabic layout that holds in every client

Verified: 2026-12-13

An Arabic email must read right to left, keep numbers and Latin
names in order, and survive clients that ignore direction rules. Copy
craft sits in the Arabic editor's pack; this file is the build.

## When to use, and when not

Use for any email with Arabic body text, and for bilingual sends.
Do not use it to judge Arabic wording: pass copy to the Arabic editor
first. For merge fields in Arabic names, see the pack's
`arabic-merge-fields` file when it lands (unit E3).

## What the build must set

- `lang="ar"` and `dir="rtl"` on `<html>` and on the outer wrapper;
  `dir` is supported in most clients and partly in Outlook for Windows
  [S6104], so also set `align` and `text-align:right` in each cell.
- An Arabic-capable font stack ending in a system font such as
  Tahoma or Arial; web fonts fail in Gmail and Outlook.
- Column order: the first column sits on the right. In MJML, set
  `direction="rtl"` on `mj-section`.

## Run here (a trap found)

Compiling `<mjml dir="rtl" lang="ar">` with MJML 5.4.1 set `dir="rtl"`
on the page and wrapper, but every section and column kept
`direction:ltr` and `text-align:left` and `center`. Text then sat on
the left of its cell, and two columns kept left-to-right order. Adding
`direction="rtl"` on `mj-section` and `align="right"` on `mj-text`
gave `direction:rtl` on the section and `text-align:right` on the
text. The column wrapper still printed `direction:ltr`: so check
the output, never the source [S6105].

## Rules: rule, start, depart, trap

1. **Direction is set three times:** page, wrapper, each cell. Start:
   the three above. Depart: none for Arabic. Trap: relying on the
   `dir` on `<html>`, which a webmail client strips.
2. **Isolate mixed runs.** A Latin name, a price or a code inside
   Arabic needs its own direction. Start: wrap it in `<span dir="ltr">`
   or `<bdi>`; for the client's own text, the Arabic editor's
   mixed-direction rule decides. Trap: a phone number that prints backwards.
3. **Buttons and bullets mirror.** The arrow in "tap to continue"
   points left in Arabic. Start: mirror the icon file. Trap: an
   English arrow image reused.
4. **Preheader and subject are Arabic too.** Start: a 40 to 90
   character preheader in Arabic. Trap: a preheader left in English
   because the template default was never changed.
5. **Bilingual sends are two blocks.** Start: the reader's language
   first, a divider, then the other block, each with its own `dir`.
   Depart: send two separate versions to segments by language
   preference. Trap: Arabic and English in one paragraph.
6. **Test with Arabic content, not Latin filler.** Latin filler text hides
   direction errors.

## Choosing

- **Separate Arabic and English sends** fit a list with a recorded
  language preference; not a list where the preference is unknown.
- **One bilingual email, two blocks** fits an unknown preference and
  short copy; not long copy, which doubles the length.
- **Arabic only** fits a local audience with a clear Arabic brief; not
  a mixed expatriate list.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

`lang`, `dir`, alignment checked in the compiled HTML; mixed runs
isolated; mirrored icons; Arabic preheader; tested with real Arabic
text in Gmail, Outlook and Apple Mail.
