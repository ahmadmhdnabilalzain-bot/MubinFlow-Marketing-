# Playbook: review the Arabic of a website order

Verified: 2026-12-16

## Trigger

A website order reaches the Arabic review: the copy deck (every string in
each chosen language) from the copywriter, or a built staging site. The brand
sheet governs; this playbook is the order of work for a whole site, where
[written copy](review-written-copy.md) covers one piece. The process sits in
[website order](../../industry-playbooks/website-order.md).

## Map

- Inputs, line 19; the register: a newspaper's standard Arabic, 27.
- Steps, 62; elements beyond the page text, 102.
- Verdict and hand-off, 122; traps, 136.

## Inputs

- The copy deck: key, page, English, Arabic, character counts, state.
- The signed-off `arabic-brand-sheet` (names, register, digits, words not
  used). No sheet: say so, mark every name and term "check against the sheet",
  and do not pass the site.
- The term base for the client ([term base](../frameworks/term-base.md)).

## The register: a newspaper's standard Arabic

The owner's rule for every website is Modern Standard Arabic as an Arabic
newspaper writes it: no dialect, no accent (ledger 4ke). Dialect belongs to
each client's social media, decided per client. The UAE's own design guidance
for government sites says the same in practice: contemporary standard Arabic,
simple and close to the reader, which every Arabic speaker understands, with
the local dialect left to campaigns and social media [S40201].

Tests, run line by line:

1. **Marker test.** No dialect marker from the
   [registers](../frameworks/registers.md) table (`أبي`, `وايد`, `الحين`, `شو`,
   the `بـ` future). Also colloquial words the table lacks, judged by the
   newspaper test: `شي`, `نسوي`, `يلا`, `زباين`, `الشغلات`. A marker is
   a finding, whatever the English says.
2. **Over-ornate test.** A line that sounds like an old text or an exam, with
   rare words and stacked clauses, fails as surely as a dialect line. The
   guidance calls this over-elaborate standard Arabic, hard for a modern reader
   [S40201]. Prefer the plain word.
3. **Calque test.** A line that reads as English in Arabic letters goes to
   [machine Arabic](../frameworks/machine-and-translated-arabic.md).
4. **Loanword test.** No Arabic written in Latin letters and numbers, and no
   English word spelled in Arabic letters where a common Arabic word exists;
   where the English term is the common one, the sheet lists it [S40201].
5. **Acronym test.** First use spells out the name, then the acronym in
   brackets; an English acronym alone in an Arabic line fails [S40201].
6. **Courtesy test.** Instructions use `يرجى` plus the verbal noun, or a plain
   imperative, never a dry order or a threat [S40201]. See
   [address](../frameworks/gender-and-address.md) for the "you".

The government's own titles for people (for example `المتعامل` for a person
served by a government service) belong to government sites. A private business
uses its sheet's word for its customer [judgment].

## Steps

1. **Inventory.** Sort the deck into: navigation, headings, body, cards,
   buttons, form labels, errors, empty and success states, cookie and legal
   lines, titles, descriptions, alt text, link text, footer. Done when no
   string is unclassified.
2. **Read by class, not by page.** Navigation first: one level of formality
   across the whole menu [S40201], the same Arabic for the same English label
   on every page [judgment]. Then buttons and form strings, which are repeated
   most. Done when each class is passed.
3. **Names and numbers first** ([severity](../frameworks/severity-ranking.md)).
   Check every figure, price, phone number, hour and date against the English
   and the sheet. Digits: default to Western digits 0 to 9 on a website, a
   comma for thousands, one family on the page, unless the sheet says otherwise
   [S40201]. Dates: day, month name, year [S40201]. Money: `1,500 درهم` form
   per the [numerals](../frameworks/numerals-dates-currency.md) framework.
4. **Terms.** Check each product, service and trade word against the term base
   and [web and insurance terms](../frameworks/web-ui-and-insurance-terms.md).
   A term not in either goes to the term base as an open item with the English.
5. **Marks.** Arabic comma `،`, semicolon `؛`, question mark `؟`, and
   guillemets `« »` for quoted names of sections and services [S40201]; the
   full-stop placement per
   [punctuation](../frameworks/punctuation-and-marks.md). Vowel marks only
   where a word reads two ways [S40201]; see
   [diacritics](../frameworks/diacritics.md).
6. **Spelling.** Hamza, taa marbuta and alef maqsura first
   ([spelling](../frameworks/spelling-agreement-grammar.md)); they are the most
   common errors on a site and they hurt search too [S40201].
7. **Strings with parts.** Plurals and counts: Arabic has six plural
   categories, so a string that takes a number needs a rule per category, not a
   single "(s)" ([UI strings](../library/m1/ui-strings-and-print-proof.md)).
   Mixed-direction: every Latin run, number and code in an Arabic line is
   isolated ([mixed direction](../frameworks/mixed-direction-lines.md)).
8. **Equivalence.** Page by page, the Arabic carries the same claims and
   figures as the English; differences are intended and noted
   ([bilingual](review-bilingual-equivalence.md)).
9. **Typography handoff.** Write the designer's notes from
   [Arabic web typography](../frameworks/arabic-web-typography.md): no letter
   spacing, size, line height, line length, no italic.

## Elements beyond the page text

- **Title and description** of each Arabic page: Arabic words, written for that
  page; the description is a unique summary, not a keyword list, cut to the
  device width [S40206]; the title is shortened too [judgment], so the key
  words come first.
- **URL**: agree one rule for the site, Arabic words or transliterated words,
  written for the audience's language; links carry them percent-encoded
  [S40205]. Hyphens between words.
- **Alt text**: Arabic, describing the image's job; empty for pure decoration;
  no keyword stuffing; file names short and descriptive and translated with the
  encoding rules kept [S40207].
- **Link text**: the Arabic names the destination; the same destination has the
  same Arabic text everywhere.
- **Language switcher**: each language named in its own language and script
  (`العربية`, `English`). Where two are chosen, check it on every page.
- **Keywords**: Arabic terms from how Arabic searchers write, with spelling
  variants (alef forms, taa marbuta, vowel marks) considered
  ([keywords](../frameworks/arabic-keywords-hashtags-handles.md)).

## Verdict and hand-off

- Every finding has a level, a fixed line with a gloss, and its evidence
  ([severity](../frameworks/severity-ranking.md)).
- Result: pass, pass with fixes on changed lines, or fail. A level 1 to 3
  finding is never dropped without the Creative Director.
- Then send the passed text to the gulf-reader for the cultural read of the
  pages. On a site the gulf-reader does not judge dialect because there is
  none; it reads imagery, trust cues and tone.
- Record what the automated checks could not settle (sound, shaping on the live
  site, a name's reading).
- Staging build: re-read the changed lines on the page itself; a correct string
  can break in the layout (truncation, direction, fixed-height boxes) [S40202].

## Traps

- Reviewing by page and missing that the same button is worded three ways
  across the site.
- Passing a "formal" line that is only old-fashioned.
- Digits in two families on one page.
- Treating an English acronym or a brand in Latin letters as a fault: the sheet
  lists what stays Latin.
- Fixing the Arabic and not the alt text, title and description.

Guidance for marketers, not legal advice; confirm with the regulator or counsel
before acting.
