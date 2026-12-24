# Framework: Arabic and English search craft

Verified: 2026-12-14. Use when: building or reviewing Arabic and English
keyword research, briefs and pages. Structure and hreflang are in
[multilingual SEO](../playbooks/multilingual-seo.md); market facts in
[UAE](../uae.md). This file is the craft.

## Rules

1. Two markets, two sheets. Research Arabic and English separately; an
   Arabic term is never a translated English term. [S85]
2. Script and spelling variants form one cluster only after the results
   page agrees: alef with and without hamza, ta marbuta and ha, ya and
   alef maqsura, with or without diacritics, Arabic or Western digits.
   [judgment]
3. Dialect: UAE searchers type both Modern Standard Arabic and spoken
   forms; check autocomplete, related searches and Search Console for
   the spellings people use in the UAE. Our own copy stays formal
   Modern Standard Arabic unless the client asks (4rh). [judgment]
4. Latin-letter Arabic (arabizi) and mixed queries (English term with an
   Arabic word) are separate lists; test each on the results page.
5. Page type per query comes from the live results in that language;
   Arabic results may be thinner or dominated by directories and forums.
   [S108]
6. Arabic copy is written in Arabic from the brief, never machine-translated;
   machine drafts only after rewrite, a pass of the gulf-reader's attested-usage
   check (`../../gulf-reader/frameworks/attested-usage.md`) and added local
   substance. [S26][S29]

## Data route (no Arabic volume is exact)

Sources in order of trust: the client's Search Console queries (Arabic
rows); autocomplete and related searches; the keyword tool with Arabic
language and UAE set (volumes patchy, label them as estimates);
Google Trends relative values [S86]; competitor Arabic titles; sales and
WhatsApp wording from the client. Done when each Arabic cluster has at
least two sources and a note of which is a guess.

## Attested-usage step (every Arabic brief and page)

1. Brief: written in Arabic for the key parts (title ideas, headings
   in the words customers use), with the English intent for the SEO.
2. Draft: the arabic-editor role checks meaning, tone, spelling variants,
   numerals, and that the target phrase reads naturally; the gulf-reader's
   attested-usage check (`../../gulf-reader/frameworks/attested-usage.md`)
   attests the dialect words and search phrases.
3. Page: right-to-left layout, title and description in Arabic, alt
   text, markup values, slugs (percent-encoded or transliterated, set
   by rule), hreflang pair.
4. Release: the Arabic gate (4me) and the client's approval release the
   page, no person of ours; the date and the filed sheet go in the change
   log. Medical and tax claims also need the client's expert.


## Facts re-read 2026-12-14

- Hreflang and locale: Google treats the HTML, header and sitemap
  methods as equivalent; every version lists all versions including
  itself; `x-default` for unlisted languages [S14053].
- Googlebot sends no Accept-Language and its default IPs appear US-based,
  so one URL that switches language by header shows one version only
  [S14028].
- Google AI Mode lists the UAE and Arabic as supported [S14054].
- Google Trends filters special characters and low-volume terms and
  shows 0 below its threshold; compare spellings inside one pull
  [S14003][S14004].
- Keyword Planner returns no data for very low-volume terms; absence is
  not zero demand [S14007].

## Advanced methods

1. Variant harvest. For each head term collect Arabic spellings from
   autocomplete, related searches, Search Console and WhatsApp
   messages; cluster them only if the results page agrees.
2. Register check. Mark each phrase as MSA or spoken UAE usage by the
   attested-usage check; write our copy in MSA unless the client asks
   for the spoken form (4rh).
3. Digits and diacritics test. Search each cluster with Arabic-Indic and
   Western digits and with and without diacritics; keep the form people
   use.
4. Transliteration table. Brand and product names in Latin, Arabic and
   Arabizi, with counts from Search Console; used for titles and
   alternate names.
5. SERP language audit. For 20 head terms record the result language
   and the top domain types; Arabic pages may face weaker competition.
6. RTL render check. Screenshot titles, buttons and tables in RTL on a
   phone; fix mirrored icons and numeral order.

## Choosing

- Brief: Arabic-first local service. Arabic pages written natively in
  formal Modern Standard Arabic (4rh), a separate keyword sheet.
- Brief: English-first with an Arabic mirror. Parity table, one URL per
  language, mixed queries tested.
- Brief: regulated services. Claims list and review before copy; see
  the compliance pack.
- Brief: bilingual shop. Product titles in both scripts, feed language
  set per feed, hreflang per product page.
- Brief: tight budget. Translate nothing; write the top five pages in
  Arabic first, chosen by Search Console demand.

## Failure modes

- Arabic titles from English templates. Detect: reviewer finds a literal
  phrase nobody searches.
- One cluster for different intents. Detect: results pages differ.
- Volume from one tool taken as fact. Detect: no second source.
- Arabic page with English-only markup. Detect: crawl extraction.

## Worked mini-example: Sahaab Skin Clinic

Two Arabic spellings of laser hair removal in Dubai share one cluster
after both show the same results page; the target is one `/ar/` URL;
sources: Search Console Arabic rows, autocomplete and a tool estimate
(labelled); the attested-usage sheet is filed; Dr Reem approves medical text.

## Two Arabic markets, kept as separate rows

Searchers in different countries, and in different registers, use
different words for the same job, so one Arabic row is wrong. Example
(invented clinic chain, clear aligners): a formal written phrase and a
spoken colloquial one are two rows, each with its country, its intent,
its source and the page type the live results show (clinic page,
price guide, forum thread, aggregator). Method: for each phrase read
the results in that country, in that language; do not copy a tool's
volume across rows; fill the "leans" column only from the results, not
from belief. A Latin-letter version of the same query is a variant
noted on the Arabic row's page, not a page of its own. Reply to a
client in the register she writes in; do not correct her dialect.

## Regulated services: the claims list

For remittance, exchange, insurance, lending, health and similar
services, the SEO writes nothing that states a rate, a fee, a speed, a
licence or a guarantee as fact until the client's compliance expert has
approved it in writing. Keep a claims register, one row per claim:
wording in each language, where it appears (title, meta, heading, body,
markup), the evidence, the approver, the date, the expiry.

Claim classes to hold for approval:

- Price: "best rate", "lowest fees", "zero fees", "no hidden charges".
- Speed: "instant", "in minutes", "same day".
- Status: "licensed", "regulated", "approved", "safe", "trusted".
- Comparison: any named competitor or "better than the bank".
- Guarantee: "guaranteed", "risk free", "money back".
- Any figure in AED, in a title, a snippet or schema markup.

Safe wording until approved: say what the page does ("see today's
rate before you send", "fees shown before you confirm") and link to the
live rate rather than printing it. Never print a rate in a title or in
structured data: it goes stale and becomes a false claim. The page
carries no statement of compliance, certification or regulator
acceptance unless the client supplies the exact text. Ranking
promises ("number one", "first") are refused: no one controls them.

## Thin pair pages: merge by rule

Hundreds of near-identical pair pages (one per corridor, or per city
and service, one template, a swapped name) are doorway-like and
dilute each other.
[S26] Decide by rule, not by list: keep a separate page only when the
pair has at least 3 facts that differ and a query seen in Search
Console or the live results. Typical differing facts: methods,
limits, the time the client approves, the documents needed. Merge
the rest to one page per parent (the country, the service) with the data in HTML
(not only in a script widget, so crawlers can read it), 301 the
retired pages to it, and `noindex` those with no close parent. Count
the outcome per rule. A set of several hundred usually falls to a tenth
or less that earn their place. [judgment] Method: the count that
survives is whatever passes the rule; state the rule first.

## The first 30 days, with the compliance wait

Method: list the work that needs no approval and do it first; put the
approval on the calendar as a dated dependency with a prepared pack, so
the approver's time is the only thing it waits for; release in stages.
Worked sample (invented regulated clinic chain; the client's medical
reviewer is away until day 12):

| Days | Work | Needs approval? |
| --- | --- | --- |
| 1 to 3 | Two sheets, data route, keyword-map rows with claims flagged | no |
| 3 to 7 | Technical base: data in HTML, URLs, hreflang, merge rule | no |
| 5 to 11 | Briefs and drafts with `[claim pending]` in each claim slot | no |
| 7 to 11 | Claims register filled with evidence; review pack of 1 page | no |
| 12 | Reviewer returns; one sitting on the pack | yes, the wait |
| 12 to 18 | Wording approved or cut; Arabic editor, attested usage | partly |
| 18 to 24 | Release 5 pages; check render, index, snippet; 20 more | no |
| 24 to 30 | Read Search Console; adjust; report with ranges, no promises | no |

No page with an unapproved claim goes live, and no claim is guessed to
save a day. If the reviewer is later than day 12, the stage-one pages
that carry no claim go first and the rest wait.

## Brief to the Arabic writer: one regulated page

Method: give the writer the intent and the sources, never a
translation; mark every claim slot with its state; say what the page
must not say. Worked sample (invented clinic chain, UAE, clear aligners):
- Page: `/ar/clear-aligners-dubai/`; reader: an adult deciding whether
  to book a consultation; intent: learn the steps and what to bring.
- Title: التقويم الشفاف للأسنان في دبي | لوميا
  (measure it: under 560 px, see [titles](titles-media.md)).
- H1: التقويم الشفاف للأسنان في دبي.
- Description: one line, the steps and one reason to book; no price,
  no result, no speed.
- Outline: who it suits; the steps from consultation to review; what
  to bring; common questions; how to book.
- Sources for the Arabic wording: the clinic's own Arabic consultation
  notes and WhatsApp wording, Search Console Arabic rows, autocomplete,
  the live results in the UAE; attested-usage sheet filed.
- Claims needing the client's medical reviewer: any duration, any
  result, "painless", any price or comparison; each is a row in the
  register with `[claim pending]` in the draft until approved.
- Must not say: that a regulator or body approved the clinic; a rate or
  a fee in the title or markup; "best" or "number one".
- Hand back: draft, the claims rows, the sources used and a note of
  each phrase the writer is unsure of.
