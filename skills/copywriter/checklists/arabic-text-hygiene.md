# Checklist: NFC normalisation and zero-hit Arabic cleaning

Verified: 2026-12-14

Run before any Arabic or accented string leaves the copy file (a
caption, a keyword list, a product title, a store field, a hashtag),
and when an Arabic query, keyword or tag returns no results. The key
and its script are the arabic-editor's search rules (
`../../arabic-editor/library/m1/arabic-search-rules.md`); this file is
the order of the checks and what they may touch.

When you need X, read from the line of Y:
- A string that looks equal but is not: "Check 1".
- A query, keyword or tag with no hits: "Check 2".
- What each form does to a string: "Facts".

## Facts (Unicode 18.0.0, read 2026-12-14) [S35440] [S35441]

- NFC composes and puts combining marks in canonical order by class.
  Latin `e` + U+0301 becomes `é` (U+00E9). `ا` + U+0654 becomes `أ`
  (U+0623); `ا` + U+0653 becomes `آ` (U+0622); `ا` + U+0655 becomes
  `إ` (U+0625).
- Arabic marks sort by class: fathatan 27, dammatan 28, kasratan 29,
  fatha 30, damma 31, kasra 32, shadda 33, sukun 34, superscript alef
  35. So shadda + damma and damma + shadda are one string after NFC
  (damma, then shadda). Typed in two orders they compare unequal
  before it.
- NFC does not touch tatweel (U+0640), the zero-width joiners
  (U+200C, U+200D), the direction marks (U+200F) or the presentation
  forms. NFKC folds presentation forms: U+FEFB becomes `لا`, U+FDF2
  becomes the 4 letters of `الله`, and U+FDFA (the salutation) becomes
  18 characters with spaces.
- A byte budget counts after NFC: Apple keywords are 100 bytes and an
  Arabic letter is 2 bytes in UTF-8 [S9700].

## Check 1: NFC before hand-off

1. Run each string through `s.normalize("NFC")` in Node (or the
   checker's equivalent) and compare with the original. Done when the
   list shows every string that changed.
2. Replace the string with the NFC form in the copy file. Done when a
   second run changes nothing.
3. Never use NFKC on display copy: it expands the salutation and the
   Allah ligature and flattens deliberate forms. NFKC belongs to the
   search key only.
4. Count characters and bytes after step 2, not before. Done when the
   limit check uses the NFC string.
5. Compare the NFC string with the client's approved string. A
   difference that is only normalisation is logged "form only"; any
   other difference is a reword and goes back to the author.

Worked (invented): a product title `مُحَمَّصة` pasted from a design
tool has shadda before damma; the store field's own copy has the
reverse. The two compare unequal, so the store shows two products.
After NFC both are one string and the match passes.

## Check 2: a zero-hit Arabic string

Work in this order, testing after each step, and stop at the first
step that returns hits. Done when the step that fixed it is named.
1. List the code points of the query and of the target. A hidden mark,
   a Persian letter or a pre-joined form shows here. Done when both
   lists are on the ticket.
2. NFC both (Check 1).
3. Remove invisible and direction controls: U+200C, U+200D, U+200E,
   U+200F and the embedding and isolate controls.
4. Remove tatweel and the marks U+064B to U+065F and U+0670.
5. Fold `أ إ آ ٱ` to `ا`; final `ى` to `ي`; `ة` to `ه`.
6. Persian `ک` to `ك`; Persian `ی` to `ي`.
7. Arabic-Indic and Extended digits to 0 to 9.
8. Spaces in names: `عبد الله` against `عبدالله`.
Steps 5 and 8 merge words that differ in meaning: use them for a
recall test, not as the fix to write into copy.

Rules:
- The cleaned form is a matching key. The display copy keeps its
  correct spelling; `مدرسه` for `مدرسة` in a headline is an error.
- Fix the source once (the product title, the tag, the index field),
  not the query alone, then run the old query again.
- Still zero after step 8: the word is not in the index, or the field
  has another language. Send to the owner of the site search with the
  query, the steps tried and the date; do not stuff the field.
- Log each fix as: string, step, cause, owner.

Worked (invented): the query `الإمارات` returns nothing on a shop
page whose title is `الامارات` (alef without hamza). Steps 1 to 4
change nothing; step 5 folds `إ` to `ا` and the page is found. Cause:
two spellings. Fix: add the title variant to the search synonyms;
the headline keeps `الإمارات`.

## Choosing
- English-only copy with accents: Check 1 only.
- An Arabic keyword or tag list: both checks; keep the key list apart
  from the display list.
- A salutation or Allah ligature present: leave the ligature (NFC
  keeps it) and add the spelled-out key to the search list.
