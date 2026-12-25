# Writing for search and for AI answers

Verified: 2026-12-06

Use for any copy that should be found: articles, service pages,
product pages, titles, descriptions, Business Profile text. The SEO
Specialist owns keyword choice and technical work (`keyword-map`,
`seo-change-set`); you own the words. Shared facts about AI search
sit in [AI search](../../ai-search/SKILL.md).

## What Google says to write for

1. Write for people first. Google's guidance asks whether content
   gives readers original, complete, trustworthy help rather than
   existing mainly to attract search traffic [S1].
2. Experience, expertise, authoritativeness and trust (E-E-A-T) are
   qualities Google's systems look for, not a single ranking factor;
   trust matters most, and the bar rises for health, finance and
   safety topics [S1].
3. Show who and how: a clear byline with real author background, and
   a plain account of how the content was made, including automation
   where readers would expect to know [S1].
4. AI features in search use the same core systems; there is no
   special markup to add. Original, accurate, current, clearly
   structured content with first-hand perspective is the advice, and
   inclusion is not guaranteed [S3].
5. Mass-producing near-duplicate pages, or many query variations, to
   win rankings or AI answers can fall under the scaled content abuse
   policy, whatever tool produced them [S2][S3].

## Procedure for a search-facing piece

1. Read the `keyword-map` row: primary query, secondary terms,
   intent, target URL. If intent is unclear, ask the SEO Specialist;
   do not guess from the keyword.
2. Name the intent in the deliverable: know, compare, do or go
   [judgment]. Match the format: a "how much" query needs a price
   range up top; a "how to" needs steps.
3. Answer the main question in the first paragraph under the
   heading that asks it, then expand. The answer block rule is in
   `docs/standards/seo-geo-answer-blocks.md`.
4. Use the query's words in the title, h1, first paragraph and one
   or two subheadings, in natural sentences. Never repeat a phrase to
   hit a density; there is no density target worth chasing.
5. Cover the entities a reader expects: names of places (Jumeirah,
   Al Ain), regulators, products, standards, people, with the
   relationship stated. A tax article that names the authority, the
   rule and the effective date serves both readers and assistants.
6. Add the experience that only the client has: process photos, own
   data, what the team sees weekly. Put a labelled example, number
   or quote on each major section. This is what separates the page
   from commodity text [S3].
7. Write a unique title and description per page. Titles should be
   descriptive and concise, avoid stuffing, and match the page's
   language [S4]. Descriptions summarise the page accurately; Google
   may rewrite either and sets no fixed length [S4][S5]. Our house limit:
   title 55 to 60 characters, description 150 to 155; front-load.
8. Structure for scanning and extraction: one idea per heading, short
   paragraphs, lists for steps and comparisons, tables only where
   the reader compares. Questions as subheadings when readers ask them.
9. Date it and own it: publish and update dates, an author and
   a named reviewer for health, tax and finance (the client's own
   expert), and a plain "last reviewed" line.
   Dated rules go stale; set a review date in the hand-off.
10. Bilingual sites: each language version needs its own written
    page, not a machine copy, and reciprocal hreflang with a
    fallback [judgment]. Use real Arabic search wording (see
    [Arabic craft](arabic-craft.md)).

## Entities, answers and citation

- State facts in complete sentences with a subject: "The standard VAT
  rate in the UAE is 5 per cent [cite source in the article]" is
  extractable; "it's only five" is not.
- Name the source in the text where you rely on one, and link the
  authority. Assistants favour pages that show where claims come from
  [judgment].
- Keep the business's name, address, phone, hours and services
  identical across the site, Business Profile and directories; copy
  variations create doubt for readers and systems.
- Do not stuff a page with an FAQ to harvest queries; add questions
  readers actually ask, drawn from customer language
  ([voice of customer](voice-of-customer.md)).

## Worked mini-example

Tharwa Advisory, query "corporate tax registration UAE free zone".
Intent: know and do. First 50 words: who must register, the
authority's name, where to do it, and the date the article was checked.
Subheadings: who must register, documents, steps, penalties for
missing the deadline (cite only if the authority states them),
what we help with. Byline: Hessa, with reviewer note and review date.

## When rankings or citations are poor

- Page indexed, no impressions: intent mismatch or title too generic.
  Check the SERP: what format wins?
- Impressions, no clicks: title and snippet are weaker than
  neighbours. Rewrite for the specific.
- Cited by no assistant: thin or commodity content. Add first-hand
  data and named sources.

## Failure modes

- Scaled content: forty near-identical city pages. Merge or add real
  local information.
- Fabricated authors or credentials [S1].
- Pasting AI output unreviewed; facts, dates and tax rules drift.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Google's generative AI guidance, re-read 2026-12-14 [S14116]
The page cited earlier for AI features is now titled "Optimizing your
website for generative AI features on Google Search". It says:
- The features rest on core ranking and quality systems, using
  retrieval-augmented generation (retrieving current pages and
  generating from them with links) and query fan-out (related queries
  the model runs at once; its example for a weedy lawn is herbicides,
  chemical-free removal and prevention). So SEO practice still applies.
- "AEO" and "GEO" are, from Google's side, still SEO; third-party
  advice under those names should be checked against its guidance on
  evaluating SEO advice.
- Non-commodity content is the lever: a unique point of view, first-hand
  experience, accurate and updated facts, a clear structure, and good
  images and video. Its example of commodity content is "7 Tips for
  First-Time Homebuyers"; non-commodity is an account of a real
  decision with its consequences.
- Writing separate pages for every fan-out or query variation mainly to
  manipulate results breaks the scaled content abuse policy [S14116].

## Methods
1. **Fan-out section plan.** For the primary question list the three or
   four follow-up questions a buyer asks next (price, time, risk,
   alternatives), and answer each as a section of the one page, not as
   a new page [S14116]. Depart when a follow-up has its own intent and
   volume: the SEO specialist decides a separate URL.
2. **Non-commodity test.** For each section, write what only this
   client could say (own data, a case, a process photo). A section with
   no such line is commodity; cut it or add the line.
3. **Fact dating.** Put the date a fact was checked beside price,
   rule and hours; refresh on a calendar owned by a role.
4. **Direct answer first**, as the answer-block standard sets it
   (`docs/standards/seo-geo-answer-blocks.md`).
5. **Entities named with relationships**: authority, rule, date, place.

## Decision rules
1. One page per intent; fan-out answers live inside it.
2. No page created only to catch a query variation.
3. Claims about what AI assistants will cite are not made; inclusion is
   not guaranteed [S3].
4. A third-party "GEO" tactic is adopted only if it is also good
   content for readers.
5. Arabic and English pages answer their own readers' follow-up
   questions; they are not translations.

## Traps
- A set of thin pages, one per question variant.
- "Optimised for AI" copy that is a list of definitions anyone could
  write.
- A stale price on an answer page.
- Stuffing the first 60 words with the keyword.
- Treating a schema addition as a ranking promise; none is needed for
  these features [S3].

## Choosing
- One deep page with fan-out sections: fits a service or product whose
  buyers ask the same follow-ups; does not fit queries with different
  intents.
- Separate pages: fit different intents, markets or languages with
  their own demand.
- Original data or case writing: fits any client with real work to
  show; a new brand with none starts with a clear expert opinion and
  says so.
- Answer-first lead: fits informational queries; a transactional page
  leads with the offer.
Choose by intent and by what only the client can say.

Sources: [S1], [S2], [S3], [S14116].
