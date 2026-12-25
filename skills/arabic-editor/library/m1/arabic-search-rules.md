# Arabic search rules: normalisation and spelling variants

Verified: 2026-12-14

Read when a keyword list, a site search, a product feed, a name match
or a hashtag set must work for readers who spell one Arabic word
several ways. The keywords framework holds tools, hashtags and
handles; this file holds the normalisation and variant rules that sit
under them. Nothing here is a claim about how a named search engine
ranks Arabic: the agent tests the query variants on the day.

## Map

- Why variants exist; the key; the variant table; names; running the
  script; what not to normalise; Choosing.

## Why variants exist

One word reaches search in several spellings because writers drop
marks, type `ا` for `أ`, end a word `ه` for `ة`, use `ى` for `ي` at
the end, or paste a Persian `ک` and `ی` from a keyboard. Presentation
forms (a pre-joined `ﻻ`) appear when text comes from a PDF. A page is
found only when the query and the page agree on a form, or when the
engine folds them. The editor builds the list of forms; the engine
folds what it folds.

## The key

A search key is a lossy copy used for matching. The pack's script
`scripts/search-key.mjs` builds it:

1. NFKC normalisation, which folds presentation forms to base letters
   [S10009].
2. Remove invisible and direction characters (ZWNJ, ZWJ, RLM, LRM and
   the embedding and isolate controls).
3. Remove marks U+064B to U+065F, the dagger alif U+0670 and tatweel.
4. `أ إ آ ٱ` become `ا`; final `ى` becomes `ي`; `ة` becomes `ه`.
5. Persian `ک` becomes `ك`, Persian `ی` becomes `ي`.
6. Arabic-Indic and Extended Arabic-Indic digits become 0 to 9.
7. Optional: `--hamza` folds `ؤ` to `و` and `ئ` to `ي`; `--article`
   drops a leading `ال`; `--compact` drops spaces.

Rule: the key is for matching and grouping; display text is never the
key. Starting point: default options, then `--compact` for names that
may be spaced. Depart: `--hamza` and `--article` only for recall
tests, since each merges words that differ in meaning. Trap: writing
the key back into copy; `مدرسه` for `مدرسة` is a spelling error in a
headline.

## The variant table

| Display form | Variants a reader types |
| --- | --- |
| `الإمارات` | `الامارات` |
| `أبوظبي` | `ابوظبي`, `أبو ظبي` |
| `محمّد` | `محمد` |
| `عبد الله` | `عبدالله` |
| `مدرسة` | `مدرسه` |
| `على` or `علي` | confusable; `ى` against `ي` |
| `هاتف ٢٥٠` | `هاتف 250` |

Source: run on the day through the script; the table shows pairs the
test file checks. For words not in it, collect the forms from the
client's own search log or a corpus ([corpora](nlp-tools-and-corpora.md)).

## Names

Names carry most variants: `محمد`, `أحمد`, `عبد الله`/`عبدالله`,
`الظاهري`, tribal names with `ال`. For a person-matching job:

1. Key with `--compact`, no `--article`.
2. Keep a second key with `--article` for the family name alone.
3. Never merge two persons on the key alone; the key lists
   candidates, and a second field (phone, email, account id) or the
   client decides; see
   [names](../../frameworks/transliteration-of-names.md).

Latin forms of the same name (`Mohammed`, `Muhammad`) are a second
problem; the transliteration framework holds it.

## What not to normalise

- Display, copy, titles and anything printed.
- Words where the folded forms differ in meaning: `ة` against `ه` in
  `كتبة`/`كتبه` (scribes / he wrote it); `علي` the
  name and `على` the preposition after folding `ى`; `أن` and `إن` and
  `ان` after folding alif. Folding is for recall; a precision list
  keeps these apart.
- A quoted verse or a legal term, whose marks carry meaning
  ([diacritics](../../frameworks/diacritics.md)).

## Running it

Ran here, on the words the table lists: `أبوظبي` and `أبو ظبي` share the
key only with `--compact`; `الإمارات` and `الامارات` share it by
default; `عبد الله` and `عبدالله` join under `--compact`. The edge test
checks a presentation-form `ﻻ`, which folds to `لا` and so is found by a
plain query.

## Choosing: how to cover variants

- Keyword list for a campaign: list the display form and the top
  variants from a search tool or log. Why not all variants: noise and
  cost on paid terms.
- Site search for a store: fold at index time and at query time with
  the same key. Why not fold only the query: the indexed forms still
  differ.
- Matching customer records: key plus a second field. Why not exact
  string: it misses spaced names.
- A hashtag: the form the audience writes, tested. Why not the folded
  key: hashtags are display.

Fits: any text a reader will search. Does not fit: legal text and
verse. Near alternative, a stemmer (CAMeL Tools): it handles prefixes
but needs an install and data; see the next file.
