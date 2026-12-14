# Arabic NLP tools and corpora for an editor

Verified: 2026-12-14

Read when a doubt about a word, a collocation or a spelling needs more
than a dictionary: is this phrase attested, how common is this form,
can a tool segment or tag this text. Names the free tools and
corpora, what each can answer, what each cannot, and which need the
owner. The attested-usage sample in the dialect framework stays the
agency's own test; this file feeds it.

## Map

- What an editor asks of a tool; the tools; the corpora; what failed
  to run; reading a count; Choosing.

## What an editor asks

1. Is this form a word, and what are its root and form? (morphology)
2. Is this phrase used, and by whom, in which register? (corpus)
3. Is this spelling the common one? (corpus counts)
4. Can the text be split into words and prefixes for a match?
   (segmentation, [search rules](arabic-search-rules.md))
5. Is this text MSA or a dialect? (dialect identification)

## The tools

- **CAMeL Tools**: a suite of Arabic natural language processing tools
  from the CAMeL Lab at New York University Abu Dhabi, MIT licence.
  It needs Python 3.11 or later and a Rust compiler, installs
  datasets with `camel_data`, and its dialect identification
  component is not available on Windows [S10000]. It answers
  questions 1, 4 and 5. Free, so it needs no purchase.
- **Farasa** (segmenter and tagger from QCRI) and **Hunspell** Arabic
  dictionaries: named in the earlier tool list. Their pages could not be read
  today (the Farasa host did not answer and the GitHub page refused),
  so their licences and versions are not stated here; check them on
  the day before relying on either.
- A dictionary stays the first reference for question 1; see the
  [tools file](../../tools.md).

Ran here: `pip install camel-tools` was tried twice and failed while
building a dependency (`docopt`) in this container, so no CAMeL Tools
output is shown in this pack. Nothing in the file depends on it.
Starting point for an agent with a working Python: install, run
`camel_data -i light`, analyse ten words from the term base and keep
the output next to the term base entry.

## The corpora

- **arabiCorpus** (Brigham Young University): free web tool. Its
  corpora include Ahram 1999, Hayat 96 and 97 and the Quran, split into
  newspapers and novels. The site announces it will be taken down on
  1 July 2027 [S10002]. Use for a quick count of a collocation in news
  Arabic; do not build a workflow on it.
- **OSCAR**: an open-source project that provides web-crawled,
  mostly unannotated text for training models [S10001]. It is raw
  crawl: spelling errors, machine translation and copied text are in
  it. Use it, if at all, as a mass of examples, never as proof that a
  form is correct.
- **Sketch Engine**: a corpus tool that lists Arabic among its right-
  to-left scripts; priced by subscription through a calculator, so it
  needs the owner [S10004]. Not assumed.

Gulf advertising Arabic is not in the news corpora: an Ahram or Hayat
count says what 1990s news wrote. Trap: citing it as "attested" for
a Gulf caption.

## Reading a count

Rule: a count supports a decision only with its source and date.
Starting point: record the corpus, the query, the number of hits for
each form and the date. Depart when the forms differ in register
(a news form against a dialect form): then the count is evidence of
where the form lives, not of which is right. Trap: preferring the more
frequent form when it is the more frequent error; a spelling common
because writers mistake it is still a level 4.

Minimum for an "attested" note [judgment]: three independent
sources, at least one from the client's own register, none from the
client. The dialect framework applies the same test to Gulf words.

## Choosing: which resource for which doubt

- A single word's meaning or root: dictionary. Why not a corpus: it
  shows use, not meaning.
- A collocation or a preposition choice: corpus count with source.
  Why not intuition alone: the agent's own fluency can be wrong.
- A spelling choice among variants: the Academy's or dictionary form
  first, then a count. Why not the count alone: frequency is not rule.
- Bulk segmentation for a match job: CAMeL Tools if installable,
  else the pack's search key. Why not a stemmer by default: needs an
  install and data and can merge words wrongly.
- A dialect question: the Gulf reader and the attested sample. Why
  not a dialect identifier: it labels text, not brand fit.

Fits: doubts that decide a level 2 to 4 finding. Does not fit: taste
(level 5).
