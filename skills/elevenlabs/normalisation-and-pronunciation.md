# Normalisation and pronunciation

Verified: 2026-12-10

Numbers, dates, prices, abbreviations and brand names are where
synthetic speech fails first. Fix them in the script; use the
platform's features second.

## Text normalisation

`apply_text_normalization` takes `auto` (default), `on`, `off`. `auto`
lets the system decide whether to spell out numbers; `on` always does;
`off` never does [S2]. Flash v2.5 ships with normalisation off to keep
latency low, so numbers can be read wrongly; turn it `on`, or choose a
larger model [S1]. The page's own example: "$1,000,000" is read right
by Multilingual v2 and as "one thousand thousand dollars" by Flash
v2.5 [S8].

What models struggle with [S8]: phone numbers, currencies, dates,
times, addresses, URLs, unit abbreviations, keyboard shortcuts.

## House rule: the script is already spoken

Write the script as it should be said, and keep the written form in
the brief for the client's check [judgment]:

1. Money: spell with the currency word and the order the voice says it.
   "AED 250" becomes "two hundred and fifty dirhams".
2. Phone numbers: digits in groups, separated by commas, in the order
   spoken: "eight hundred" numbers read as words, others digit by digit
   [judgment].
3. Dates: write "the twelfth of March" in full, not "12/03", because
   the model's locale reading is not stated and the page itself says
   dates depend on locale [S8].
4. Times: "half past six in the evening", not "18:30".
5. Percent, units and symbols: "twenty per cent", "five kilograms".
6. URLs: say them as spoken ("rimal roastery dot com"); the `.example`
   domains in fixtures are not for broadcast.
7. Abbreviations: expand ("VAT" is better spoken as "vat" or "V A T"
   by the client's habit: ask, then write it so).
8. Acronyms: letters separated by spaces when spelled ("U A E") and
   written as a word when said as a word.

An LLM can do the expansion; give it the rules and the page's example
list, and have it return the spoken script next to the original [S8].

## Pause control by model

- Eleven v4 and v3: no SSML; use ellipses and punctuation [S8].
- Others: `<break time="1.5s" />` up to 3 seconds [S8].

## Pronunciation of one word

Ordered from the least to the most effort [judgment]:

1. Respell the word in plain letters ("Claughton" as "Cloffton") [S8].
2. IPA on Eleven v4: put the IPA between forward slashes inside the
   quoted word: `"/ˈkɒfi/"`. Use stress marks (ˈ primary, ˌ secondary);
   apply only to the words that need it; test on the actual voice; if it
   varies, generate more than once and keep the best [S8].
3. Phoneme tags (`<phoneme alphabet="cmu-arpabet" ph="...">`) work on
   `eleven_flash_v2` only, per the page, and only on single words;
   CMU Arpabet is steadier than IPA there [S8].
4. A pronunciation dictionary.

## Pronunciation dictionaries

A dictionary is a lexicon file (TXT or `.PLS`) with a grapheme and
either a phoneme or an alias for it [S8]:

- Case-sensitive search; the dictionary is read from the start and only
  the first replacement that matches is used [S8].
- Only phoneme and alias replacements are supported [S8].
- A speech request takes up to 3 locators (`pronunciation_dictionary_id`,
  optional `version_id`, latest if absent), applied in order [S2].
- The dialogue endpoint takes the same [S15].
- Whether a dictionary works for Arabic-script graphemes on v4 is not
  stated; plan the word as a respelling and make no paid test
  [unverified].
- The product's adapter sends no locators today (see
  [adapter-and-gaps.md](adapter-and-gaps.md)), so until it does, the
  fix is in the script.

## Dictionary API

Endpoints [S45]: create from a file, create from rules, get, update,
get a version, list, and rules set, add and remove.

- `POST /v1/pronunciation-dictionaries/add-from-rules`: `rules`
  (required), `name` (required), `description`, `workspace_access`
  (`admin`, `editor`, `commenter`, `viewer`; default none) [S31]. The
  answer holds `id`, `version_id` and `version_rules_num` [S31].
- A rule is an alias (`string_to_replace`, `type` `alias`, `alias`) or a
  phoneme (`string_to_replace`, `type` `phoneme`, `phoneme`,
  `alphabet`). Both take `case_sensitive` (default `true`) and
  `word_boundaries` (default `true`) [S31].
- `POST /v1/pronunciation-dictionaries/{id}/add-rules`: a rule with the
  same `string_to_replace` is replaced; the answer carries a new
  `version_id` [S32]. Each change makes a new version.
- In speech, pass `pronunciation_dictionary_id` and, to pin a version,
  `version_id`; leave it out for the latest [S2]. Pin the version in any
  job that must be repeatable [judgment].
- Rules to pick: set `case_sensitive` false for a brand written in mixed
  case, keep `word_boundaries` true so "Rimal" does not change "primal"
  [judgment].
- Limits on rule count and size were not found on the pages: measure
  [unverified].

Use an alias for brand names ("Rimal" as a respelling) and for acronyms;
use a phoneme where the sounds matter more than the spelling [S8].

## Procedure for a name list

1. List every brand, product, place and person name in the script.
2. Say each one as the client says it; record how (the client's brand sheet
   decides).
3. Generate each name inside its sentence, not alone.
4. A wrong name is corrected by respelling first; keep the respelled
   form in a per-client glossary file for later jobs.
5. A name wrong in three takes goes back for a re-written sentence (two rewrites
   at most, then refused).

## Failure modes

- Numbers read as digits in the wrong language: `language_code` missing
  or ignored; set it and normalisation `on`.
- Letters spelled out when a word was meant, or the reverse: separate or
  join the letters.
- Name different on every take: use an alias that is a real word, not an
  invented spelling.

## Choosing

Read 2026-12-14 [S17407][S17405]: normalisation is on by default; a
larger model reads "$1,000,000" as one million dollars, a Flash
model as "one thousand thousand".

- Numbers, dates, phone numbers, currencies: write them as words in
  the script; do not rely on the model, least of all on Flash or
  Turbo.
- One brand name: an alias rule, `word_boundaries` kept true.
- A sound that spelling cannot carry: a phoneme rule with an
  alphabet; test it with the chosen voice, as IPA results vary by
  voice and phrase [S17407][S17405].
- A repeatable job: pin the dictionary `version_id`.
- Not suited: many break tags; the vendor warns they cause speed-up
  and noise. Use sentence breaks instead [S17407].
