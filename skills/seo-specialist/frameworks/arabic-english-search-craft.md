# Framework: Arabic and English search craft

Verified: 2026-12-10. Use when: building or reviewing Arabic and English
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
3. Dialect: Gulf Arabic queries differ from Modern Standard Arabic;
   check autocomplete, related searches and Search Console for the
   spellings people use, per country. [judgment]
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
4. Release: a person releases; their name, the date and the filed sheet go in
   the change log. Medical and tax claims also need the client's expert.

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

Saudi and UAE searchers use different words for the same job, so one
Arabic row is wrong. A money-transfer example (invented client): the
formal phrase `تحويل اموال الى مصر` leans Saudi and written, the
colloquial `تحويل فلوس مصر` leans UAE and spoken. Keep each as its own
row with language, country, intent, source, and the page type the live
results show (comparison, bank page, app page). Read the results in
that country; do not copy a tool's volume across rows. A Latin-letter
version of the same query (`tahweel fulus misr`) is a variant noted on
the Arabic row's page, not a page of its own. Reply to a client in the
register she writes in; do not correct her dialect.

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

## Thin corridor pages: merge by rule

Hundreds of near-identical corridor pages (one per country pair, one
template, a swapped name) are doorway-like and dilute each other.
[S26] Decide by rule, not by list: keep a separate page only when the
corridor has at least 3 facts that differ and a query seen in Search
Console or the live results. Typical differing facts: payout methods,
limits, the delivery time the client approves, the documents needed.
Merge the rest to one page per receiving country with the data in HTML
(not only in a script widget, so crawlers can read it), 301 the
retired pages to it, and `noindex` those with no close parent. Count
the outcome per rule. A 400-page set usually falls to 25 to 60 pages
that earn their place. [judgment]
