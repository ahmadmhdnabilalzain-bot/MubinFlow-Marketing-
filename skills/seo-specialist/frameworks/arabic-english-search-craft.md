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
