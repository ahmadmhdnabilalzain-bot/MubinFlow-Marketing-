# Question mining at scale

Use when a cluster needs its real questions: for a content brief, an
FAQ block, a support page or a video script. It collects questions from
sources that show what people ask, groups them by need and maps each
group to a page. Not for generating pages per question.

Verified: 2026-12-14.

Decision rule: collect from at least three kinds of source, group by
the need behind the words, give each group one answering section on an
existing page first, and open a new page only when the group has its
own intent and enough answer to stand alone.

Map: sources from "Sources"; the pull from "Pull at scale"; grouping
from "Group"; placing from "Place"; use from "Choosing".

## Sources

Rank them by what they prove [judgment]:
1. The client's own: site search terms, chat and WhatsApp enquiries,
   call notes, review questions, tender questions. Real, in the
   client's words, small in number. Count 50 to 100 messages.
2. Search Console queries that read as questions, which show the
   questions a page already earns impressions for. Rare queries are
   hidden, so the list is partial. [S10207]
3. Autocomplete: predictions reflect real searches and change with
   language, location and trends, so run them from a UAE location in
   Arabic and English. [S10208]
4. The "People also ask" box and related searches: shows questions
   Google links to the term; the set changes by query, device and day,
   so sample on a fixed date and record it. No official source gives
   its rules; treat as a lead. [judgment]
5. Forums, community groups, reviews of rivals and marketplace Q&A
   in the UAE; they carry the worry behind the question.
6. Paid search terms report, where ads run: real queries with counts.

Rule: no single source is the list; the overlap of two or more is the
core, and the client's own words decide the heading. You see no
autocomplete or "People also ask" box: ask the client's team to copy
them from a phone in the UAE, or leave that source out and say so.

## Pull at scale

Search Console API: ask for the query dimension with a regular
expression filter, in RE2 syntax, and page through rows (1 to 25,000 per
request, step with `startRow`). [S10207] Starting patterns:

- English: `^(how|why|what|when|where|which|can|does|do|is|are|should)\b`
- Arabic: `^(كم|كيف|لماذا|ما|ماذا|متى|اين|أين|هل)`
- Gulf wording adds `ايش` and `وش` [judgment]; check the client's real
  messages before adding more.

Then export with the date range, the page and the device. Trap: a
pattern that begins on a question word misses "ac not cooling what to
do", which is a question with no question word at the start. Add a
second pass for phrases such as "not working", "problem", "price of",
"vs", "near me" and read the unmatched top 100 by hand.

### Own run on 2026-12-14

Python with pandas on an invented table in the Search Console export
shape (13 queries, 91 days). The two patterns above matched 8 of 13
queries; "ac not cooling what to do" and "ac repair near me" were
missed and were found only in the hand read of the unmatched list. In
the toy data 41 per cent of impressions sat in anonymised rows with no
query text, so the question list covered 62 per cent of the named
impressions and a fraction of all. Say this share in the note.

## Group

1. Normalise: lower case; remove Arabic diacritics and the tatweel;
   unify alef and ya forms for matching only, not for display
   ([Arabic craft](../../frameworks/arabic-english-search-craft.md)).
2. Cluster by need, not by words. A quick start: put each question
   in a sheet with its need (price, how to, cause, choice, safety, law,
   place); merge near-duplicates by hand when under 300 rows, by
   embedding similarity above that, then read every cluster.
3. Mark the stage: learn, compare, decide, after-sale. Informational
   questions lose clicks to answers on the results page, so value them
   by where they lead ([zero-click](../../frameworks/zero-click-ai.md)).
4. Score each cluster: impressions or enquiry count, current page and
   position, whether a rival answers it well, and whether the client
   can answer it with a fact only it holds (price list, process,
   photo, policy).

## Place

- A group of 3 to 8 questions on one need: a section on the page that
  holds the topic, each question as a heading with a first sentence
  that answers it.
- A group with its own search intent and its own conversion step: a
  page.
- Questions the client cannot answer with something real: skip. A
  page that restates what an answer box says adds nothing.
- Mark up an FAQ only when the page really has visible questions and
  answers, and check the current rich-result rule before promising a
  display ([structured data](../../frameworks/structured-data.md)).

Trap: one page per question, hundreds of times over, from a list. That
is a pattern the spam policy names when pages are made mainly to rank
([scaled content](scaled-content-policy.md)).


## API settings read 2026-12-14

- The Search Analytics query takes filters with `includingRegex` and
  `excludingRegex` in RE2 syntax; `rowLimit` runs from 1 to 25,000
  with a default of 1,000; `startRow` is zero-based; past the last
  row the response is successful with zero rows; `dataState` omitted
  returns final data only [S14074].
- A day yields at most 50,000 rows per search type, sorted by clicks,
  so rare question queries are cut first on a large site [S14002].
- Anonymised queries never appear, so the list is partial [S14001].

## Advanced methods

1. Question-class regex files, versioned and dated, for English, Arabic
   and Gulf forms; the unmatched top 100 are read by hand each run.
2. Need clustering: group by the decision behind the question (cost,
   safety, time, comparison, eligibility) before grouping by words.
3. Answer-fit score: for each group record the section that answers it,
   the page and the date; a group with no section is a content gap.
4. Overlap rule: only groups present in two or more source kinds go to
   a brief.
5. Seasonality tag: questions that spike around Ramadan, Eid or the
   summer are tagged and scheduled before the date.
6. Refresh cadence: re-pull quarterly and diff against the last list.

## Choosing

- A brief for one page: three sources, one hour, a heading list. A
  full pull is waste.
- A topic hub or a support centre: the API pull plus site search and
  chat logs, then clustering.
- A new market segment with no data: autocomplete and forums, labelled
  as leads; verify once the page earns impressions.
- A local service: reviews and call notes first; they hold the real
  worries, and the box may show nothing for a local term.
- A request for "500 FAQ pages": refuse the format, offer 20 sections
  placed on 8 pages.
