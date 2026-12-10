# Arabic query variants

Verified: 2026-12-10

Read when a query must catch how people actually write the brand in
Arabic, Latin letters or both. Examples use the fictional Sahaab Skin
Clinic (عيادة سحاب للجلدية), whose name is also an ordinary word:
سحاب means "clouds".

## 1. Spelling normalisation: check what the tool does

Arabic has several spellings of one word. Ask the tool, or test with
posts, whether it folds these together. If it does not, list each form
in the query or normalise the text yourself before matching.

- Alef forms: أ إ آ ا. People type the bare ا for all of them.
- Final ى and ي: often swapped on phone keyboards.
- Final ة and ه: swapped in informal text.
- Hamza on ؤ ئ ء: dropped or moved.
- Tatweel (ـ), the stretching line: it does not change the word [S30].
  Strip it: سـحـاب equals سحاب.
- Short-vowel marks: absent from most modern text [S31]. Strip them.
- Letter stretching for emphasis: سحااااب, سحابببب. Test one stretched
  form; a tool that does not collapse repeats will miss them.
- Persian and Urdu keyboard letters (ک for ك, ی for ي) appear in
  posts typed on other keyboards [judgment]. Add them for names that
  matter.

Done when a one-line normalisation note sits in the query log: "tool
folds alef, ى/ي, ة/ه" or "tool does not; variants listed".

## 2. Attached particles

Arabic joins small words to the noun: و (and), ب (with, at), ل (to,
for), ف (so), ال (the), and combinations. A search for سحاب misses
والسحاب, بسحاب and لسحاب unless the tool strips particles.

- Test: search a variant such as بسحاب; if it is not found, list the
  forms: سحاب، السحاب، بسحاب، لسحاب، وسحاب، عيادة سحاب [judgment].
- For a brand used as a name, the common forms are the bare name, the
  name with ال, and with ب and ل.

## 3. Dialect spellings (Gulf)

Gulf speech differs from Modern Standard Arabic, and posts follow the
speech. The sounds of ق and ج vary across Gulf varieties; ج can be
said as ي, and ق as a hard g [S33]. Posts reflect this.

- Words: وايد (very), مرة (very, also "once"), الحين (now), شلون
  (how), شنو (what), ابي or ابغى (I want), زين (good), يالله (come
  on). Add the ones that carry opinion about the client's sector
  after reading 100 posts [judgment].
- Spellings change with the writer: گ or ق for the hard g; چ, ج or ك
  for "ch"; ي for ج [S33]. Include each form of the brand name only
  where the name has these letters.
- Dialect is not a country label. Do not tag a post "Emirati" from
  spelling alone; dialect-identification systems score low even in
  research settings (winning team 50.57 F1 in 2024) [S16].
- Saudi, Kuwaiti, Omani and Qatari phrasing differs; Saudi coverage
  belongs in the `gcc-markets` pack, not here.

## 4. Franco-Arabic (Arabizi, Arabic in Latin letters)

People write Arabic with Latin letters and digits, often mixed with
English; the digit choices differ between dialects and writers
[S14][S23]. Common mappings, as a starting list [judgment]:

- 2 for ء, 3 for ع, 5 or 7' for خ, 6 for ط, 7 for ح, 8 or 9 for ق,
  9 for ص. Test each with real hits; 9 and 8 vary by writer.
- Brand forms for Sahaab: sahaab, sahab, sa7ab, sehab, sahhab, sa7aab.
- Common words: shlonik, wayed, 7ayyak, yalla, mashallah, inshallah.
- A detector can find Arabizi in mixed text at high accuracy (98.5
  percent in one study) and convert it to Arabic letters at lower
  accuracy (88.7 percent) [S14]. Do not rely on conversion for
  counting; list Latin forms in the query.

Done when the Latin variant list has been checked against 50 Latin or
mixed posts and each variant returns relevant hits.

## 5. Hashtags

- Arabic hashtags use an underscore for spaces: #عيادة_سحاب. Tools
  tokenise the underscore differently; test the hashtag with and without
  the underscore and with the words separate [judgment].
- Latin hashtags: case does not matter, spacing does: #SahaabClinic,
  #Sahaab_Clinic, #sahaab.
- Mixed-script hashtags (#سحاب_Clinic) are real; list them.
- Campaign hashtags are misspelt and dropped: measure recall for the
  hashtag by a gold set ([query testing](query-testing.md)).

## 6. Misspelt and look-alike brand names

Build the variant list in five passes, then prune by reading hits:

1. Vowel variants (a, aa, e, i).
2. Doubled or dropped letters (sahaab, sahab, sahhab).
3. Keyboard slips and swapped adjacent letters.
4. Arabic transliterations of the English form (سحاب، ساحاب، صحاب).
5. Autocorrect victims: a phone may turn the name into a common word.
   Search the common word plus a context term (عيادة، جلدية، ليزر).

Mark each variant with its precision from a 20-post read. Drop any
variant under 50 percent relevant or move it behind a context term.

## 7. Common-word brand names: context rule

When the name is an ordinary word (سحاب = clouds), require a context
word within a few words: عيادة، جلدية، ليزر، حجز، دكتور، clinic, laser,
skin. Use proximity where the tool supports it [S2]; otherwise AND.
Precision is checked in [query testing](query-testing.md).

## 8. Code-switching

Posts switch mid-sentence: "الحجز كان smooth بس الانتظار طويل" ("the
booking was smooth but the wait was long"). Tools set one language per
post and may drop it. Do not filter by language until recall is
tested; many Gulf posts carry both scripts [S24][judgment].

## Failure modes

- Only MSA names in the query: misses most casual posts.
- A language filter set to Arabic only: drops Arabizi and mixed posts.
- Wildcards on Arabic roots: pulls unrelated words.
- Counting Arabizi conversions as exact: conversion is lossy [S14].

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
