# Scaled content and AI-generated content: reading the policy

Use when a client or team wants many pages made by a tool, an AI
model, a feed, a template or a translator, or when an existing set of
pages is under suspicion. It gives the reading of Google's policy, a
test per batch and a release rule. Templates and database pages are
also in
[programmatic guardrails](../../frameworks/programmatic-seo-guardrails.md).

Verified: 2026-12-14.

Decision rule: judge a batch by what each page gives a reader that no
other page on the web or on the site gives, not by the tool used;
release a batch only if every page passes the same test and a sample
passes a second read.

Map: the text from "What the policy says"; the test from "Batch test";
release from "Release"; clean-up from "If a set is already live";
use from "Choosing".

## What the policy says

- Scaled content abuse is many pages made for the main purpose of
  manipulating rankings and not helping users, however they are
  created. It is typically large amounts of unoriginal content with
  little or no value. [S10200]
- Named examples: generative AI or similar tools producing many pages
  without added value; scraping feeds or results to make pages,
  including through synonym swaps or translation; stitching content
  from several pages without added value; many sites made to hide the
  scale; many pages that make little sense but carry keywords. [S10200]
- Scraping is a separate item: republishing others' content without
  original value, or with light edits, or feeds without a unique
  benefit. [S10200]
- The remedy it states: exclude such content from Search. [S10200]
- On generative AI: useful for researching a topic and adding structure
  to original content; many pages without added value may breach the
  policy; check every fact, and the title, description, structured data
  and alt text too; tell readers how the content was made where it
  helps them. [S10201]
- Google points to its rater guidelines on scaled content (section
  4.6.5) and on main content with little effort, originality or value
  (4.6.6); raters' marks do not directly set rankings. [S10201]
- Merchant Center has its own rules for AI-generated product text and
  images (images need the IPTC TrainedAlgorithmicMedia marking; AI
  product text must be labelled). Read them before a feed goes out.
  [S10201]

The test is purpose and value, not the method. A hand-written set of
200 near-identical pages fails; an AI-assisted page with an original
table, a verified price list and a named expert can pass.

## Batch test

Score every batch of 10 or more pages. Fail any one and the batch does
not ship [judgment].
1. Unique fact: each page holds at least one fact, figure, photo or
   step that is true for that page only and is checked (a price band, a
   service area, a stock count, a measured result).
2. Reader job: each page finishes a task a person came for, and a
   reviewer can say what the task is in one line.
3. Overlap: remove the template words and names; if under about 60 per
   cent of the body differs between two pages, merge them or drop one.
   (A working line, not Google's number.)
4. Intent: no two pages target the same need under different words.
5. Truth: every claim, number, law and place name checked against a
   source or the client; a model can invent them. [S10201]
6. Provenance: the page says who wrote or checked it where trust
   matters (health, money, law, safety).
7. Language: Arabic written as original text and passed through the
   Arabic gate (4me), not a machine pass of the English page; a bulk
   translation without added value is a named example. [S10200]
8. Index fit: pages with nothing yet (no stock, no data) are `noindex`
   or absent until they have something.

Run the sample read: 10 per cent of the batch, at least 8 pages, by
automated readers that did not make them; no person of ours is waited
for. Two weak pages in the sample means the
batch is fixed first.

## Release

1. Pilot: publish 20 to 30 pages, not the batch.
2. Watch 4 to 6 weeks: indexed share, impressions per page, clicks,
   and "crawled, currently not indexed" in Search Console
   ([indexing triage](../../frameworks/indexing-triage.md)).
3. Go rule: at least half indexed and each indexed page earning
   impressions; then release in steps of about 10 per cent, with the
   same watch [judgment]. Stop rule: indexed share falling or
   impressions flat on the new pages for two readings; stop and read
   the pages.
4. Keep a log: batch, date, count, gate result, who read the sample.

Trap: judging by a quick rise. A set can rank for weeks and then be
treated by a spam or core update; see
[update watch](../../playbooks/update-and-spam-watch.md).

## If a set is already live

1. Pull the list; measure per page: indexed, impressions and clicks over
   12 months, links, conversions.
2. Sort into keep (earns and helps), improve (has a reader job but is
   thin), merge (overlap), and remove (no job). Methods in
   [pruning](../../frameworks/pruning-consolidation.md).
3. Remove or `noindex` the remove group, and redirect only where a page
   has a close equivalent; the policy says to exclude such content. [S10200]
4. Do not ask for review as a first step: check the Manual Actions
   report in Search Console; if there is no action, the work is
   quality, not a request
   ([penalty recovery](../../playbooks/penalty-security-recovery.md)).

## What the agent will not do

- Make a page set that exists to catch a keyword list with no unique
  fact per page.
- Spin, synonymise or machine-translate pages to multiply them.
- Hide the scale across several domains.
- Tell a client that AI text is safe, or that it is banned. Neither is
  Google's position. [S10201]

## Choosing

- 12 service pages written with an AI draft and a technician's facts:
  allowed; the batch test applies; ship after the sample read.
- 300 area pages with one paragraph and a swapped name: do not ship;
  build 8 real area pages ([service-area pages](../l6/service-area-pages.md)).
- A feed of 40,000 listings: not scaled abuse if each page has the real
  item and its data; index those with inventory ([pagination and
  URLs](../l6/pagination-and-urls.md)).
- Translating 500 English posts into Arabic: do not run a bulk pass;
  write the 40 that earn in native Arabic; the rest stay
  English-only and are not indexed in Arabic.
- A client who asks "will Google penalise AI?": the policy judges the
  value and the purpose; show the batch test.
