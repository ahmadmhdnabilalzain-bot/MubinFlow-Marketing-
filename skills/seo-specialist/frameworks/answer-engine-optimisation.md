# Framework: AEO, being the direct answer

Verified: 2026-12-16.

Use when: a brief says "featured snippet", "people also ask", "voice
search" or "answer the question"; when a page ranks but the answer box
or the related-questions group shows a rival; when planning answer
blocks for English and Arabic pages. Strand definition (LEDGER 4kw):
AEO is being the direct answer, in the featured snippet, the related
questions group, and the voice or assistant reply. The other strands:
SEO ranking ([search intent](search-intent-serp.md)); GEO being cited
by assistants ([GEO strategy](geo-aeo-strategy.md)); AIO being in a
search engine's own generated answer ([AIO](ai-overviews-ai-mode.md));
SXO the page after the click ([SXO](search-experience-sxo.md)). The
shared [ai-search](../../ai-search/SKILL.md) pack holds the assistant
side (products, citations, prompt sets).

## What can and cannot be done

- A page cannot be marked as a featured snippet; Google's systems pick
  it. A click on a featured snippet scrolls to the quoted section.
  [S46133]
- "People also ask" is the related questions group; opening a question
  shows a featured snippet. Looks differ by device, country and query
  language. [S46135][S46133]
- Google publishes no minimum length for a featured snippet. The 40 to
  60 word block below is the owner's rule (4tc item 21; see
  `docs/standards/seo-geo-answer-blocks.md`).
- FAQ rich results stopped appearing in 2026 [S4001]: a real FAQ is for
  readers. Every visible FAQ carries FAQPage JSON-LD (4tc item 48);
  it is not added to chase a box.
- `speakable` is beta and tied to news queries on Assistant devices
  [S46134]; most UAE service sites gain nothing from it. Do not sell it.
- No answer is promised. A box can appear, change owner or vanish
  without a page change; report it as a range over weeks.

## Question research (in order)

1. Pull the questions the client already earns impressions for: Search
   Console queries starting with a question word, by language and page.
   Done when each has a page, clicks and impressions.
2. Open the live results page for each head term from a UAE location
   and write down: the answer box (owner, format), the related
   questions shown, the top three result types
   ([intent](search-intent-serp.md)).
   Done when each target query has a recorded format to match.
3. Add questions from the client's own sources: WhatsApp and call
   notes, form fields, review text, sales calls. These are the
   questions buyers really ask in Dubai, Abu Dhabi and Sharjah.
   [judgment]
4. Separate Arabic and English lists. They are two markets
   ([Arabic and English craft](arabic-english-search-craft.md)); do not
   translate one list into the other.
5. Rank by value: a question whose answer leads to a booking, quote or
   call outranks a trivia question. Informational questions that end the
   visit are answered briefly and followed by a next step
   ([zero-click](zero-click-ai.md)).

## Answer formats by question type

| Question type | Format that tends to be quoted | Page job |
|---------------|--------------------------------|----------|
| What is, why | One paragraph, 40 to 60 words | Define, then depth |
| How to | Numbered steps, one action each | Steps, then tips |
| How much, price | Plain "from AED n" line and a date | Price table |
| Which, best | A short table of options | Comparison page |
| Near me, open now | Profile data, not the page | Profile and page agree |

The format that the live results page already rewards decides the
choice; our taste does not. [judgment]

## The answer block

1. Put the question as a heading (H2 or H3) in the visitor's own words.
2. Directly under it, one self-contained answer of 40 to 60 words
   that makes sense with no context, names the subject and holds the
   fact, number or step (`docs/standards/seo-geo-answer-blocks.md`).
3. Under that, the depth: reasons, exceptions, a table, evidence, the
   expert's name and a review date ([trust](clusters-eeat.md)).
4. Then the next step: a booking, quote, call or WhatsApp link.
5. Keep prices, hours and fees dated and the same as on the profile
   (`fact sheet` in [GEO strategy](geo-aeo-strategy.md)).

Healthcare, tax and finance answers: the client's expert approves each
statement first ([compliance](../../compliance/SKILL.md)); never write
a cure, saving or result in the answer block.

## Structured answers

- Markup helps Google read a page; it does not earn a box. Use the
  types that match visible content ([structured data](structured-data.md))
  and nothing for AEO alone.
- Lists and tables must be real HTML (`ol`, `ul`, `table`), not images or
  styled lines, so the format can be read from the page text.
- Do not hide an answer in a tab, accordion or script that needs a click
  to load ([JavaScript](../playbooks/javascript-rendering-diagnostics.md)).

## Voice and assistant answers

- Spoken answers draw on the same short block, the Business Profile and
  map data for local questions ([local SEO](../playbooks/local-seo.md)).
  Keep name, address, hours, languages and services identical on every
  profile.
- Write the block so it reads aloud in one breath: no table in the
  sentence, numbers as words people say ("from two hundred dirhams").
  [judgment]
- Whether a given phone or speaker uses a page cannot be known from the
  site; say "not measured": no agent tool speaks a query.

## Arabic and English

- Write the Arabic block natively, never machine translated. Arabic
  question words differ by register: Modern Standard Arabic (كم سعر،
  ما هو، كيف) and Gulf speech (شو، وين، كم، شلون) are both typed;
  check which wording Search Console shows before choosing the heading
  [judgment]. Put the Arabic block on the paired Arabic page, with
  right-to-left direction set.
- English pages in the UAE are often cited while the Arabic page is
  thin ([GEO strategy](geo-aeo-strategy.md)); count blocks per language.
- Numbers, AED amounts and dates read the same in both blocks; the
  Arabic block names the same fact, not a loose summary.

## Measuring

- Search Console: queries starting with question words, clicks and
  impressions per page, before and after the block ships; compare the
  same weeks one change at a time ([test designs](seo-test-designs.md)).
- Live check: the results page for each target query, from a UAE
  location, weekly; record owner of the box, if any, and the date
  (where the tool cannot set the location, say so in the record).
  A rank tracker with snippet data may do this; the agent reads it.
- Report line: "pages holding an answer block" and "queries where the
  client owns the box", as counts with the dates. Never "we won the
  snippet" without the date and the query.

## Decisions a senior makes

- Chase a box owned by a strong rival? Only where the answer leads to a
  conversion and the client's page can be clearer. Otherwise improve the
  page and move on. [judgment]
- Add a separate page per question? No. One page, one intent; add the
  question as a section unless the intent differs
  ([duplicates](duplicates-facets.md)). Separate pages made only to
  fill answer features risk the scaled content policy. [S46130]
- Does an answer block lose the click? Sometimes. Pair it with a reason
  to click (the table, the calculator, the booking) and value the page
  on conversions ([zero-click](zero-click-ai.md)).

## Choosing

- Brief: clinic or advisory with trust risk. Few blocks, each approved
  by the expert; dated; no outcome.
- Brief: home services. Price, time and area blocks, matched to the
  profile; a booking link in each.
- Brief: shop. Product pages answer size, delivery and returns in plain
  text; Merchant Center feed agrees.
- Brief: B2B software. "What is", "how to" and comparison blocks, with a
  demo link ([B2B software](b2b-software-site-seo.md)).

## Failure modes

- A block longer than the answer needs. Detect: over 100 words under
  the heading.
- The heading is the keyword, not the question. Detect: no question
  word and no verb.
- Arabic block is a translation. Detect: English word order, no Gulf or
  Standard wording check.
- Block says one price and the profile another. Detect: fact sheet
  differs by source.
- Reporting a box once as a win. Detect: no repeat date.

## Worked mini-example: Sahaab Skin Clinic

Search Console shows 36 English and 9 Arabic queries opening with a
question word on laser hair removal. The live results page shows a
list-style box owned by a directory for "how many sessions". The
fictional clinic's page has the answer on the fourth screen. Plan:
under the heading "How many laser hair removal sessions do I need?",
a 50-word answer that says it depends on skin and hair type and is
decided at the consultation, then depth, doctor byline and review date;
the doctor approves the wording; no result is promised. The Arabic
page gets its own block, written by the Arabic editor. Report line:
pages holding a block (0 to 2), queries where the clinic owns the box
(0, recorded weekly from 2027-01-04). Re-test at 30 and 60 days.
