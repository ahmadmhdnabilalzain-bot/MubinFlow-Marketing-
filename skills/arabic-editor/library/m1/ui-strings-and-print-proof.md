# UI strings, right-to-left screens and print proofs

Verified: 2026-12-14

Read when Arabic goes into an app or site as strings in a file, when a
screen must mirror, or when a PDF or print file is proofed. The site
audit playbook holds the page-level fix list; this file holds the
string-level and print-level methods it lacks. Not a design guide:
layout and fonts stay with the designer; marks are in the
[diacritics framework](../../frameworks/diacritics.md).

## Map

- Strings; plurals; direction and mirroring; length; print proof; what
  was run; Choosing.

## Strings

Rules for strings in a resource file (JSON, XML, .po, ARB, .strings):

1. One string per sentence. Never build a sentence from parts: Arabic
   reorders words and changes forms around a noun.
2. Name every placeholder: `{name}`, `{count}`. Positional `%1$s` is
   acceptable only where the platform requires it. The Arabic may place
   the placeholder anywhere; the review checks that each placeholder
   in the English is in the Arabic exactly once.
3. No grammatical gender or number is hard-coded around a placeholder.
   `مرحبًا {name}` is safe; `عزيزي {name}` is not when the name may be a
   woman's. Use a `select` message or a neutral phrase
   ([gender and address](../../frameworks/gender-and-address.md)).
4. Keep Latin product names, codes and emails out of the sentence as
   placeholders with their own isolate, so direction holds
   ([mixed lines](../../frameworks/mixed-direction-lines.md)).

Trap: translating a string without its context; `Open` is `افتح` as a
button and `مفتوح` as a status. Ask for the screen or the key's note.

## Plurals

Arabic has six cardinal categories: zero, one, two, few (3 to 10),
many (11 to 99), other [S5927]. Android lists the same six and says the
choice rests on grammatical necessity, not on whether the number sounds
like two [S10012]. ICU messages hold them as `plural` arguments with
`=0` and `=1` exact cases and `#` for the number [S10017]:

```
{count, plural,
  =0 {لا توجد رسائل}
  one {رسالة واحدة}
  two {رسالتان}
  few {# رسائل}
  many {# رسالة}
  other {# رسالة}}
```

Method: rule, every counted noun needs all six forms the engine
requests; starting point, the table in the technology terms file
([counts inside strings](../g4/terms-technology.md)); depart when the
engine supplies fewer categories; trap, one `{count} رسائل` string,
which is wrong for 1, 2 and 11 and up.

## Direction and mirroring

- Document direction: `lang="ar" dir="rtl"` on the `html` element;
  below it, `dir` only on structures that differ [S10014]. Where
  markup sets the direction (`dir`), remove a CSS `direction` rule
  that repeats it: two sources can drift apart, and the attribute
  is the one that holds without the stylesheet. Keep CSS
  `direction` only where no attribute can be set. Finding: "duplicate
  direction", fix: delete the CSS line.
  W3C, read 2026-12-14 [S10014]: "Never use CSS to apply the base
  direction." and "you want the directional information to be
  available even when the CSS is not."
- Layout: use logical properties (`margin-inline-start`,
  `padding-inline`, `inset-inline-start`) so one rule serves both
  directions [S10016]; physical `left` and `right` are a review flag.
- Mirror: layout order, back and forward arrows, progress bars,
  list bullets and sliders [judgment].
- Do not mirror: media controls (play, rewind), clocks, logos, phone
  and card numbers, Latin text and charts whose axis has no reading
  order [judgment].
- Numbers and embedded left-to-right text stay left to right inside an
  RTL line, and unmanaged mixing can come out unreadable [S10013].

Starting point: open the screen in Arabic at the longest string and at
a count of 0, 1, 2, 11. Depart for platform components that mirror by
themselves; test, do not assume. Trap: mirroring an icon with a
fixed meaning (a "reply" arrow is mirrored, a "download" arrow is not).

## Length

Arabic strings can be shorter or longer than English; do not assume.
Test the longest label and the narrowest button. Truncating with `...`
in the middle of an Arabic word cuts its joins; shorten the wording
([sentence length](sentence-order-and-readability.md)).

## Print proof

Proof the print file, not the draft. The checks, in this order:

1. **Fonts embedded.** `pdffonts file.pdf` lists each font and whether
   it is embedded and subset.
2. **Shaping.** Zoom to 400 percent on one line with marks and a
   lam-alef pair (`لا`, `لأ`); joins unbroken, marks on the right
   letter ([joining scan](../../scripts/joining-scan.mjs) for source).
3. **Line breaks.** Arabic wraps between words; the W3C requirements
   describe wrapping between words and give no word-splitting rule for
   Arabic [S2]. A word cut across two lines is a finding.
4. **Justification.** Methods are word spacing, letter spacing,
   alternate shapes and kashida. Heavy kashida makes uneven colour, and
   kashida stacked on adjacent lines looks unnatural [S2]. A justified
   column with wide gaps in a narrow measure is returned to the
   designer; right-aligned is the safe default.
5. **Mixed lines.** Codes, prices and URLs inside Arabic keep their
   order ([mixed lines](../../frameworks/mixed-direction-lines.md)).
6. **Digits.** The client's digit family everywhere
   ([numerals](../../frameworks/numerals-dates-currency.md)).

Press-ready layout in Adobe InDesign with its Middle Eastern text
engine needs the owner's licence and was not tested; the agency names
it and does not claim its behaviour.

## What was run

A page of Arabic with Latin codes was printed to PDF by Chromium with
DejaVu Sans, then read back with `pdftotext`. The file embedded and
subset the font, and the page looked right. The extracted text had
the lam-alef pairs reversed (`الأطراف` came out as `األطراف`, `لاختبار`
as `الختبار`), the tanwin on the wrong letter (`مرحبًا` as `مرحًبا`)
and direction controls inserted. One font and one extractor: the result
shows the method, not a verdict on Chromium or the font.

Consequence: never proof Arabic by copying text out of a PDF. Proof
the source and the rendered page; run the extract only to learn
whether search, copy and screen readers can read the file, and report
a bad extract as an accessibility finding.

## Choosing: how to check the file

- Strings file before build: placeholder and plural check on the
  file. Why not screenshots only: they miss counts you did not see.
- Screens: run the longest string and counts 0, 1, 2, 11. Why not
  the happy path: it hides the plural and length faults.
- Print PDF: render check first, extract check second. Why not the
  extract alone: it reorders correct Arabic.
- A designer's mock-up in an image: ask for the text file. Why not
  proof the picture: marks and joins cannot be searched or fixed.

Fits: apps, sites, brochures. Does not fit: a poster with display
lettering, which the titles playbook covers.
