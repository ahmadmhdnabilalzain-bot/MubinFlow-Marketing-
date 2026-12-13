# Arabic web typography: families, licences, set-up

Verified: 2026-12-10

Read when choosing or setting an Arabic typeface for a site, email,
landing page or app, and when a client asks "may we use this font?".
Licence first: a font that looks right and cannot be embedded is a
failed choice.

## Free families with a published licence

- Cairo, Tajawal, Almarai, Noto Sans Arabic, IBM Plex Sans Arabic and
  Readex Pro each carry the licence value OFL in the Google Fonts
  repository [S91]. OFL is the SIL Open Font License 1.1.
- OFL lets anyone use, study, copy, embed, modify and redistribute the
  font, and sell modified or unmodified copies bundled with software,
  provided each copy carries the copyright notice and licence, and the
  font itself is not sold on its own [S90]. Use in a client's paid ads,
  logo lockups or product packaging is not barred by the licence text
  [S90]; a trade mark in the font's name is a separate matter. [judgment]
- Modified versions may not use a reserved font name if the author
  declared one [S90]. Check the family's own licence file before a
  rename. [judgment]
- Other open families exist (Amiri, El Messiri, Noto Kufi Arabic,
  Noto Naskh Arabic). Their licences were not read here; open each
  family's licence file before use [unverified].

## What is not free to embed

- System fonts: Tahoma, Segoe UI, Arial and Apple's SF Arabic ship with
  an operating system. Their end-user licence covers display on that
  system, not embedding on the web. List them only as fallbacks in a
  font stack. [judgment]
- Commercial Arabic families used in many brands (geometric and
  Kufic-style faces from foundries): a web licence is separate from the
  print or desktop licence and is usually priced by monthly page views.
  Ask the foundry in writing before use; keep the licence in the
  licence record (see the licence-record file in the compliance pack).
  [judgment]
- A font in a Canva, Figma or Adobe plan is licensed for that tool and
  plan. Exporting an HTML page that embeds it needs a separate check.
  [judgment]

## Set-up rules [judgment]

1. Self-host WOFF2 files for speed and control, with the licence file
   alongside. Done when the licence text is in the repository.
2. Load only the weights used (usually 400 and 700), and set
   `font-display: swap`. Arabic files are heavy; test on a mid-range
   phone on mobile data.
3. Use `unicode-range` or list the Latin face first in the font stack,
   so Latin text keeps the brand's Latin face and Arabic takes the
   Arabic one.
4. Line height 1.6 to 1.8 for body Arabic; diacritics and tall letters
   clip below that. Test with fully pointed (vowelled) sample text.
5. No letter-spacing on Arabic: it breaks the joined script. No
   all-capitals styling (it has no effect) and no faux italic.
6. Numerals: Western (0 to 9) or Arabic-Indic (٠ to ٩): one
   choice per product, set in the brand sheet. Prices and phone numbers
   in Western digits are the common default in UAE commerce. [judgment]
   Digit forms and bidi checks: [digits and bidi](digits-and-bidi.md).
7. Set `lang="ar"` and `dir="rtl"` on Arabic blocks; confirm in a real
   Arabic browser that mirrored icons and punctuation sit correctly.
8. Test the fallback stack with fonts turned off; the page must stay
   legible in a system Arabic font.

## Review checks

- The licence is on file for every family in use. Done when each
  family has a licence name and a link in the licence record.
- Weights and sizes meet the contrast and size needs of the
  accessibility file in the compliance pack.
- Joining, spacing and mixed numerals checked on a screenshot, with Gemini's
  read of it on the sheet of the gulf-reader's attested-usage check
  (`../gulf-reader/frameworks/attested-usage.md`).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
