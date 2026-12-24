# Arabic name and address matching

Use to join CRM, WhatsApp, booking and store lists where the same person
is spelled in Arabic, English or both. Cleaning rules are in
[data quality checks](../../frameworks/data-quality-checks.md); privacy
in [personal-data reports](../../frameworks/personal-data-reports.md).

Decision rule: match on a stable key first (mobile in E.164, email,
Emirates ID only where the law and the client allow it); use names only
as a scored second pass, with a second-model review band for the middle.

## Normalise the Arabic
- Remove diacritics and tatweel; fold alef forms (أ إ آ to ا); ya and
  alef maqsura (ى to ي); ta marbuta to ha (ة to ه); convert Arabic-Indic
  digits (٠ to ٩) to Latin; apply NFKC [S6215], [S6216].
- Keep a raw copy; matching uses the normalised copy.
- Token order: sort name tokens or compare as sets, because "bin" and
  "Al" family names move.
- Handle "Al", "Abdul", "Bin", "Abu" as prefixes: join to the next token
  ("Al Hashimi" to "Alhashimi") before scoring.

## Transliteration
- English renderings vary: Mohammed, Muhammad, Mohd, Mohamed. Keep a
  variant table for the top 50 given names, built from the client's own
  list, and map each to one key.
- Do not trust a single score: use token set ratio plus the variant
  table, then block on the first three letters of the family key.
- Passports follow ICAO romanisation; customers' own spellings differ.

## Addresses
UAE addresses are descriptive: emirate, area, building, landmark and a
makani number (the official UAE location identifier) where present.
Match on emirate plus area plus building, with a landmark list; do not
force street-level geocoding. Area names have Arabic and English forms;
keep a lookup.

## Scoring bands
- Score 0.92 or above and one stable key agreeing: auto-merge.
- 0.75 to 0.92: a second model reads the pair; still unsure, keep
  apart.
- Below 0.75: keep apart.

## Traps
- Merging siblings or a father and son with the same first names;
  families share addresses.
- Over-normalising: ha for ta marbuta alters some words; match on
  names only, not free text.
- Fuzzy matching without a key: false merges are worse than missed ones
  when contacts are messaged.

## Choosing
- Exact key: fits phone and email; first pass.
- Rule-normalised name match: fits names within one script.
- Fuzzy token ratio (rapidfuzz, difflib): fits cross-script after
  transliteration.
- Arabic NLP toolkits (CAMeL Tools): fit large noisy text; heavier to
  run.

## Own run on 2026-12-13
Python standard library, invented names: "أحمد بن محمد" and "احمد محمد بن"
matched after normalising and sorting tokens; فاطمة equals فاطمه and
مُحَمَّد equals محمد. Latin pairs with a variant table: Mohammed Al
Mansoori against Muhammad Almansouri scored 0.92; Fatima Al Hashimi
against Fatma Alhashmi scored only 0.52 because "Al" stayed a separate
token, and Ali Khan against Omar Khan 0.47. So the prefix-joining rule
above is needed; scores need testing on the client's own list.

Sources: [S6215], [S6216].
