# Locale data and Arabic NLP releases

Verified: 2026-12-14

Read when a line, a feed or a tool brief relies on the week start, the
Hijri calendar or era sign, a locale default, or an Arabic text tool.
Figures here were read on the day; re-read the release page before
you quote one as current.

## Current releases (read 2026-12-14)

- CLDR 49 was released on 2026-10-22; 48.2 on 2026-03-17 [S33400].
- Unicode 18.0.0 is the latest version (2026-09-16): 13,007 added
  characters, 172,808 in total [S33404].
- camel-tools 1.6.0 (2026-06-08) needs Python 3.11 or later; 3.11 to
  3.14 are listed [S33405].

## UAE locale facts and their history

1. Week start is Monday in CLDR 49 [S33401]. It is the first day of
   a calendar page view; the weekend is Saturday and Sunday, the
   world default, with AE not listed apart [S33401].
2. History: AE had Saturday as first day in releases 41 to 45
   (2022-04-06 to 2024-04-17) and moved to Monday in release 46
   (2024-10-24) [S33402][S33400]. A tool pinned to an older CLDR
   shows a Saturday-first week: a finding for the client's tool,
   not for the copy.
3. Calendar preference for the UAE: gregorian first, then
   islamic-umalqura, islamic, islamic-civil, islamic-tbla [S33401].
   A date library that picks a Hijri variant may differ by a day
   from the announced date: see the rule below.
4. Islamic era codes: `ah` (from 622-07-19) and `bh` [S33401]. The
   Arabic abbreviation is `هـ` [S33403]. Write the era sign only
   with a Hijri date, and spell it as the sheet does.

## One source for a Hijri string

Method: a Hijri date in copy has one source: the announcing
authority's page or the client's dated sheet. Never join a day from
one place with a month or year from another, and never take a day
from a date library or a table [S33401].
1. Name the source and its date beside the string.
2. Check day, month name and year all come from it.
3. Run the string through the checks in
   [numerals and dates](numerals-and-dates.md), "Not yet announced".
Case: a post gives `١٠ ذو الحجة ١٤٤٨` from a library. The day is
computed, not announced: remove the day or hold to the announcement.

## Arabic NLP resources

- CAMeL Tools data: dialect identification over 25 city dialects and
  MSA (282.3 MB), MSA morphology (40.5 MB) [S33406]. A dialect
  identifier names a model's guess; it never settles that a word is
  Emirati. See [Emirati markers](emirati-markers.md).
- CAMeLBERT pre-training corpora: Mix 167 GB and 17.3 billion words;
  MSA 107 GB and 12.6 billion; dialectal 54 GB and 5.8 billion;
  classical 6 GB and 847 million [S33407]. Dialectal text is about
  a third of the Mix corpus and covers many dialects: a model score
  on a Gulf line is weak evidence.

## Normalisation is mechanical, except for yeh

Dropping vowel marks, tatweel and hamza-seat variants for matching is
a fixed mapping. The one letter that is not mechanical is yeh:
`ي` and `ى` can be different words, and a blind merge changes
meaning. Use the rules in [arabic-editor search rules](
../../arabic-editor/library/m1/arabic-search-rules.md) and leave a
yeh decision to the editor.
