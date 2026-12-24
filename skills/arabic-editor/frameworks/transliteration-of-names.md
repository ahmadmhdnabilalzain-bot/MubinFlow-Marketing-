# Transliteration of names, both ways

Verified: 2026-12-14

Read when a person, brand, product or place name crosses between
Arabic and Latin letters, and when a name is merged into an email or
set on a graphic. The decisions are recorded in the Names and terms
section of the Arabic brand sheet; this framework says how to check
them and what to do when an entry is missing.

Map: why names are risky, line 14; Arabic to Latin, 27; Latin to Arabic,
44; display form and match key, 60; checks, 108.

## Why names are the highest-risk words

- There is no single Latin spelling of an Arabic name: systems exist
  (library, map and passport conventions), but people spell their own
  names as they choose. [judgment] The one correct form is the one the
  person or company uses on its own documents.
- An Arabic name is built from several parts: a given name, often a
  kunya (Abu or Umm plus a child's name), a father's and a family
  name, with no fixed first-and-last order. [S9] A merge field that
  takes "the first word" can greet a man by his kunya.
- Names are the words a reader is least able to forgive: a misspelt
  name is a level 3 finding (wrong name) however small the slip.

## Arabic to Latin

1. Take the spelling from the person's own documents or the client's
   site and record it on the sheet. Do not "correct" it.
2. One spelling per person across every piece, image, handle and
   email signature. Where two exist in the wild (Mohammed, Muhammad,
   Mohamed), the sheet names one.
3. The article: write "Al Rashid", "Al-Rashid" or "Rashid" as the
   person does. The sound changes before sun letters (ar-Rashid) but
   the spelling does not. [judgment]
4. Letters that vary in Latin: ق (Q, G or K), ج (J, G or Y in Gulf speech), خ
   (Kh), غ (Gh), ع and ء (an apostrophe, A or nothing). Ask the client how it
   writes the name; do not guess from the Arabic. [judgment]
5. Places: use the form on the street and permit signs, which the
   client's own documents also use. Dubai's Jumeirah is written
   جميرا in Arabic.

## Latin to Arabic

1. **A Latin brand or product name stays Latin in Arabic copy** (4pu).
   It is never transliterated or translated. The one exception is an
   official Arabic form the client already uses; then use it as
   written.
2. A person's foreign name written in Arabic letters has several
   accepted forms (the English "Michael" is مايكل, "Mike" is مايك, and
   ميكائيل is the Arabic name of the archangel, a different given name):
   take the person's own form; otherwise ask. [judgment]
3. An international brand the audience knows in Latin stays in Latin
   letters too (4pu); the sheet records the name once.
4. A translated brand name is a finding: "Sands Roastery" in Arabic
   for "Rimal Roastery" is not the brand. The sheet gives رمال and
   محمصة رمال.

## Display form and match key

One stored name feeds two jobs, and they need different cleaning.
Keep the raw string as received, never overwritten, and derive two
fields from it [judgment].

**Display form** (a greeting, a label, an SMS): what the person would
write on a card.
1. Remove what is not part of a name: emoji, tags such as "(VIP)",
   stray punctuation, doubled spaces. Done when only letters, the
   title and single spaces remain.
2. Do not change a letter or a mark, do not drop the article, do not
   reorder parts.
3. Keep a title only when the client holds it as part of the name and
   its gender form fits the person ([address](gender-and-address.md)).
4. Greet with the given-name field the client holds; if none exists,
   greet with the full display form or a neutral line, never a split at
   the first space (the kunya problem above).
5. For an SMS the client sends itself (we send none, 4uf), count the length
   on the display form with its real characters; the units are in
   [SMS segments](../../platform-specs/sms-segments.md).

**Match key** (finding duplicates across lists): a hidden, lossy copy.
1. Apply NFKC, which folds presentation forms pasted from PDFs into
   the base letters [S41].
2. Delete the combining marks (general category Mn, such as fathatan
   U+064B, shadda U+0651, sukun U+0652, superscript alef U+0670) and
   the tatweel U+0640, a letter-modifier with no sound [S40].
3. Fold the alef forms with hamza or madda (U+0623, U+0625, U+0622)
   to bare alef, and alef maksura U+0649 to yeh U+064A, for the key
   only [judgment].
4. Remove titles, tags, emoji and punctuation; collapse spaces;
   lower-case any Latin.
5. Keep ta marbuta (U+0629) and ha as different letters in the key;
   fold them only in a looser second pass that yields candidates
   [judgment].
6. The key finds candidates, not duplicates. Merge only when a second
   field agrees (phone, email, account id) or a person confirms.
   Spacing variants (a joined compound given name against a spaced
   one) and Latin spellings (Mohammed, Muhammad) stay candidates.

Worked case (Daleel Home Care, fictional): CRM string "م. سالم
الظاهري ⭐ (VIP)". Display form: "م. سالم الظاهري" (the engineer's
title kept; emoji and tag removed). Match key: "سالم الظاهري" (title
and tag removed). A second list holds "سالم الظاهرى" with alef maksura
in place of yeh: its key is the same, so the pair is a candidate; the
shared phone number settles it.

## Checks

- The Arabic and the Latin forms on one piece match the sheet entry
  letter for letter, including hamza, ta marbuta and alif.
- Search and handles: the Arabic spelling used in copy matches what
  the audience types; if the sheet allows a variant (with or without
  hamza), say so and tell the SEO specialist.
- Email merge (the client's send): greet with a given-name field the client
  holds, never a split of the full name; if none exists, greet with
  the full name or a neutral greeting.
- Joining characters: a name on the sheet holds no tatweel U+0640 and
  no ZWJ or ZWNJ unless the sheet says so; a layout that stretches
  names does it by justification, never in the string. The joining
  check runs on your text (`scripts/joining-scan.mjs`;
  [punctuation](punctuation-and-marks.md), "Joining and stretching").
- In a voice script, the name carries a mark where it can be read two
  ways, and the transliteration the voice reads is confirmed by the
  client or the Arabic gate (4me); the agent cannot hear it.

## Worked mini-example

Entry: "Layla Al Rashid" / "ليلى الرشيد" (ar-ra-SHEED). A graphic
reads "Layla Al Rashid" in Latin and "ليلى الراشد" in Arabic. The Arabic
spells another name (الراشد, ar-RAA-shid, "Al Rashed"): wrong name,
level 3. Fix: "ليلى الرشيد", the sheet's form.

## Failure modes

- A name "improved" to a more common spelling.
- A name merged by splitting at the first space.
- The same person spelled three ways on one website.

## Settings tested here, 2026-12-14

Run with Python's Unicode database: NFKC turns the presentation forms of
a pasted word (U+FEE1 U+FEAE U+FE91 U+FE8E) into the base letters
U+0645 U+0631 U+0628 U+0627, turns the single-code-point glyph U+FDF2
into the five letters of الله, and turns the lam-alif ligature U+FEFB
into lam plus alif. So a name pasted from a PDF fails an exact match
until it is normalised, and a match key built without NFKC misses it.
The W3C guidance on personal names says the parts, their order and
their number differ between cultures and a form should not assume a
first-and-last pair; its Arabic example is a kunya, given name,
epithet, and a chain of "son of" names, with the first-born son's name
in the kunya. [S9]

## Method for a names pass

1. List every name in Arabic and Latin, with its place (copy, image,
   handle, signature, merge field).
2. Compare each pair with the sheet letter for letter.
3. Normalise a copy (NFKC) and compare again; a difference means the
   source was pasted from a rendered form.
4. Check merge fields: which stored field feeds the greeting.
5. Check handles and search: the spelling the audience types.
Starting point: the sheet. Depart when the person is not on the sheet:
ask through the account manager, never infer.
Trap: a kunya, an epithet or a chain of fathers' names split at the
first space and used as a surname.

## Choosing: which form of a name

- A person on the sheet: the sheet's spelling in both scripts. Why not
  a standard transliteration table: people spell their own names.
- A person not on the sheet: ask; leave the name as supplied and flag.
  Why not "correct" it: a wrong name is level 3.
- A brand with an official Arabic form: use it. Why not translate the
  brand: a translated name is another name.
- A CRM list for duplicates: a match key as a candidate finder with a
  second field to confirm. Why not auto-merge on the key.
Fits: names in copy, graphics, lists. Does not fit: choosing a
transliteration system for a whole dataset.
