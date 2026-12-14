# Usage check recipes: search, corpora, listening and Arabic NLP tools

Verified: 2026-12-14

Read when the attested-usage check ([attested usage](
../../frameworks/attested-usage.md)) needs a concrete search, or a
word's use must be shown in public Gulf text. It adds the recipes; the
seven steps and the sheet stay where they are. Source rule: two dated
public sources from the UAE; a tool's result is a hint until a page
says it.

## 1. Web search recipes

Operators come from Google's help page [S9905]: quotation marks for
an exact phrase, `site:` with no space after the colon, a minus sign
to drop a word.

1. **Exact phrase on UAE official sites:** `site:u.ae "the phrase"`.
   Ran 2026-12-14: `site:u.ae "أصحاب الهمم"` returned u.ae and
   other UAE government pages in Arabic, so the recipe works for a
   quoted Arabic phrase (run from a US-based search tool; results
   may differ for a UAE user [judgment]).
2. **Whole country domain:** `site:ae "phrase"` for brand and
   newspaper pages. Not run; run it before relying on it.
3. **Spelling variants:** search each form a writer may use: alef
   with and without hamza (`أ`, `ا`), `ة` and `ه` at the end, `ى`
   and `ي`, with and without diacritics [judgment]. Done when each
   variant has a count: none, a few, many.
4. **Exclude the noise:** minus the name of a famous song, show or
   another country's brand that shares the phrase.
5. **Date it.** Record the day, the query exactly as typed, and the
   top three UAE hits. A hit is attested only if the phrase appears
   in running text, not as a tag or a comment.
6. **Rule:** two dated UAE sources, from different publishers, or
   the word is "unattested"; the plainer line then wins. Departure:
   a coined brand word needs no attestation but does need a read for
   second meanings. Trap: counting search results; the count tells
   nothing about use, a page does.

## 2. Corpora

- **Gumar (NYU Abu Dhabi)**. what it holds: Gulf Arabic from forum novels,
  searchable on the site [S9903]; size: more than 112 million words in
  about 1 200 documents [S38930]; limits: its "Gulf" is all six GCC states,
  not the UAE alone; novels are romance and drama, so not marketing text.
- **arabiCorpus (BYU)**. what it holds: newspapers, novels and the Quran
  [S9904]; limits: closes 1 July 2027 per its front page; not UAE-specific.

Method: search the word, read ten lines of context, write whether the
use is the sense the line needs. A hit proves the word exists in
Gulf writing; it does not prove it is Emirati or current. Say that in
the finding. Corpora are free to read but their licence terms differ;
quote at most a short example with its source.

## 3. Social listening recipes

Query building is in the `social-listening` pack
(`arabic-query-variants.md`). The Gulf-phrasing recipe adds:
1. List the three spellings of the phrase (Arabic, Arabic with a
   dialect spelling, Arabizi).
2. On X, build the query as an exact phrase plus the language filter
   and drop retweets: `"phrase" lang:ar -is:retweet` [S9906]. The
   docs show the `lang:` operator and `-is:retweet`; the code `ar` was
   not run here, so test it before use.
3. Read twenty posts for use, not count. Keep only those whose
   author's place or page shows the UAE; unknown place is "unplaced"
   and counts as half a source at most [judgment].
4. A paid listening tool or API is "needs the owner" and is not
   assumed.
5. Trap: trending hashtags and bots; a phrase that spikes in one hour
   is a campaign, not a usage.

## 4. Arabic NLP tools

- **CAMeL Tools dialect identification**. use: labels a sentence as Modern
  Standard or one of 25 cities [S9901]; limit: no UAE city in the label table:
  Doha, Muscat, Riyadh and Jeddah are the Gulf labels; exact-city accuracy was
  67.9% for sentences of about 7 words [S9902]; not on Windows.
- **Farasa (segmenter)**. use: splits clitics so variants group; limit: not
  fetched or run here.

Rule: a dialect label is a hint that a line leans Gulf, never proof it
is Emirati. A model's own "this sounds Emirati" is worth less than
either: it is the thing being checked. Setup is a Python package; it
was not installed or run for this file, so the first run on a job
says what was done.

## 5. Google Trends as a signal (read 2026-12-14 [S17100])

Settings from Google's own FAQ: Trends shows a sample of real
searches, normalised by dividing each point by the total searches of
its place and time, then scaled 0 to 100. Low-volume terms show "0",
repeat searches by one person are dropped, queries with apostrophes
and special characters are filtered, and searches made by AI Mode and
AI Overviews are left out. Random noise is added for privacy, most
visible on rare queries. Graphs of 30 days or more use UTC; 7 days or
less use the viewer's own time zone.

1. **Use:** compare the phrase with a common word to judge scale; a
   rare Arabic phrase that reads "0" has no signal either way.
2. **Rule:** Trends shows interest, not use in writing and not a poll;
   a spike on a rare term is noise, not an attestation.
3. **Departure:** a line that must run in the UAE only: set the
   region to the UAE and say so in the finding.
4. **Trap:** a phrase written with an apostrophe-like mark is filtered,
   so its absence proves nothing. Autocomplete is not Trends: it is
   filtered by removal policy and shows only common searches.

## Choosing

- **Exact phrase on `site:u.ae`**. fits: official or public-service wording;
  does not fit: slang, which governments do not write.
- **`site:ae` brand and news**. fits: brand and sector phrases; does not fit:
  a youth word.
- **Corpus context lines**. fits: a word's sense or collocation; does not fit:
  a word newer than the corpus.
- **Social listening**. fits: current slang and chat spelling; does not fit: a
  legal or religious phrase (avoided, not checked).
- **Trends**. fits: how alive a known phrase is; does not fit: a rare
  phrase or proof of use in writing.
- **NLP dialect label**. fits: a long block, a first sort; does not fit: a
  short line or an Emirati-only question.

Near alternative and why not: asking a model if the word is Emirati.
It is the reader being checked, so it cannot also be the evidence.
