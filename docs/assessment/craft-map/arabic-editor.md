# Craft map: arabic-editor

Unit M2 (4gt, 4gw). Packs read: `arabic-editor`, `compliance`,
`document-shapes`, `ecommerce`, `industry-playbooks`, `measurement`,
`platform-specs`, `taste`, `uae-market`.

Topics: 70. Held: 44. Thin: 20. Missing: 6.

## Sources the map is built from

Arabic language academy usage guides (Arabic Language Academy of Cairo, Damascus
and Jordan resolutions); Wright A Grammar of the Arabic Language; Ryding A
Reference Grammar of Modern Standard Arabic; Holes Modern Arabic Structures;
Badawi Carter Gully Modern Written Arabic; Al-Jazeera and BBC Arabic style
books; Associated Press and Reuters Arabic style guidance; Unicode Standard
chapter 9 Arabic and UAX 9 bidirectional algorithm; W3C Arabic layout
requirements (alreq); Arabic Typography Cairo and Typographic Society guidance;
ATA and ITI translation-editing standards; ISO 17100 translation services; MQM
and TAUS quality frameworks; Gulf dialect descriptions (Holes Gulf Arabic,
Qafisheh); senior Arabic editor and revision job descriptions.

## How to read the marks

- Held: the pack teaches it, in the file named.
- Thin: touched, but a method, table or decision rule is missing; what is
missing is stated.
- Missing: no file teaches it.

## The tree

### Language

**Orthography**

- Hamza seats and rules: **held**.
  `arabic-editor/frameworks/spelling-agreement-grammar.md`
- Ta marbuta, ha and alif maqsura: **held**.
  `arabic-editor/frameworks/spelling-agreement-grammar.md`
- Alif lam, sun and moon letters: **thin**. Only a mention in
  `arabic-editor/frameworks/transliteration-of-names.md`; no rule for lam
  assimilation in names and brands
- Spelling variants and the academy standard: **held**.
  `arabic-editor/frameworks/spelling-agreement-grammar.md`
- Diacritics (tashkeel) and when to add them: **held**.
  `arabic-editor/frameworks/diacritics.md`
- Tatweel, ligatures and letter joining: **held**.
  `arabic-editor/scripts/joining-scan.mjs`,
  `arabic-editor/frameworks/punctuation-and-marks.md`
- Punctuation in Arabic text: **held**.
  `arabic-editor/frameworks/punctuation-and-marks.md`

**Grammar**

- Case endings and i'rab for formal text: **thin**.
  `arabic-editor/frameworks/writing-for-the-ear.md` touches endings; no i'rab
  table for formal, legal and Quranic-register text
- Agreement of gender and number: **held**.
  `arabic-editor/frameworks/spelling-agreement-grammar.md`
- Number and numeral agreement (counted noun rules): **held**.
  `arabic-editor/frameworks/spelling-agreement-grammar.md`,
  `arabic-editor/checklists/place-names-gender-numbers.md`
- Definiteness and idafa constructions: **held**.
  `arabic-editor/frameworks/spelling-agreement-grammar.md` (the construct)
- Verb forms, mood and tense in copy: **missing**. No teaching of verb forms,
  mood, passive and tense choice in copy
- Prepositions and collocation: **thin**.
  `arabic-editor/frameworks/machine-and-translated-arabic.md` lists calques; no
  verb-preposition table
- Sentence length and word order: **thin**.
  `arabic-editor/frameworks/machine-and-translated-arabic.md`; no length and
  word-order rules by channel

**Register**

- Modern Standard Arabic, register ladder: **held**.
  `arabic-editor/frameworks/registers.md`
- Gulf and Emirati dialect by placement: **held**.
  `arabic-editor/frameworks/gulf-dialect-by-placement.md`
- Formal, official and legal Arabic: **thin**.
  `arabic-editor/frameworks/registers.md`; no legal-notice and
  terms-and-conditions Arabic model
- Spoken versus written Arabic for voice scripts: **held**.
  `arabic-editor/frameworks/writing-for-the-ear.md`
- Youth, slang and Arabizi: **thin**.
`arabic-editor/frameworks/arabic-keywords-hashtags-handles.md`; no current slang
  and Arabizi table
- Code-switching and mixed Arabic-English text: **held**.
  `arabic-editor/frameworks/mixed-direction-lines.md`
### Address

**Address**

- Second-person address and gender: **held**.
  `arabic-editor/frameworks/gender-and-address.md`
- Honorifics and titles: **held**.
  `arabic-editor/frameworks/gender-and-address.md`
- Addressing mixed or unknown gender audiences: **thin**.
  `arabic-editor/frameworks/gender-and-address.md`; no neutral-wording patterns
  list
### Names

**Names**

- Transliteration of names and brands: **held**.
  `arabic-editor/frameworks/transliteration-of-names.md`
- Place names and official spellings: **held**.
  `arabic-editor/checklists/place-names-gender-numbers.md`
- Company names and trade names in Arabic: **missing**. No rule on trade names,
  licence names and brand forms in Arabic
- Hijri and Gregorian dates: **held**.
  `arabic-editor/frameworks/numerals-dates-currency.md`
- Numerals, digits, dates and currency: **held**.
  `arabic-editor/frameworks/numerals-dates-currency.md`
### Translation

**Quality**

- Translated Arabic and calques: **held**.
  `arabic-editor/frameworks/machine-and-translated-arabic.md`
- Machine and AI-made Arabic phrasing: **held**.
  `arabic-editor/frameworks/machine-made-phrasing.md`
- Bilingual equivalence checking: **held**.
  `arabic-editor/playbooks/review-bilingual-equivalence.md`
- Back-translation and reconciliation: **thin**. Named in examples only; no
  back-translation method or tolerance rule
- Transcreation review: **held**.
  `arabic-editor/playbooks/review-transcreated-advert.md`
- Translation quality frameworks (MQM, TAUS, ISO 17100): **missing**. MQM, TAUS
  and ISO 17100 are not taught; severity ranking is home-made
- Severity ranking of errors: **held**.
  `arabic-editor/frameworks/severity-ranking.md`
- Sampling and panels for volume review: **held**.
  `arabic-editor/frameworks/samples-and-panels.md`
- Term bases and glossaries: **held**. `arabic-editor/frameworks/term-base.md`,
  `arabic-editor/playbooks/maintain-term-base.md`
- Translation memory and CAT tools: **missing**. No translation memory,
  segmentation and CAT-tool method
- Style sheets and the client's Arabic brand sheet: **held**.
  `arabic-editor/playbooks/build-arabic-brand-sheet.md`
### Culture

**Culture**

- Religious and Quranic phrases, correct forms: **held**.
  `arabic-editor/frameworks/religious-and-cultural-phrases.md`
- Ramadan, Eid and greeting formulae: **thin**. Formulae in
  `arabic-editor/frameworks/religious-and-cultural-phrases.md`; dates in
  `uae-market/calendar-moving.md`; no full greeting-and-reply table
- Royal, national and official references: **thin**.
`arabic-editor/frameworks/religious-and-cultural-phrases.md`; no official-title
  and emblem-wording list
- Verse, proverbs and idioms: **held**.
  `arabic-editor/frameworks/verse-and-poetry.md`
- Taboo, sensitivity and political terms: **thin**.
`gulf-reader/frameworks/sensitivities.md` holds it; the editor pack has no list
  of terms to avoid
- Humour and wordplay in Arabic: **thin**.
  `gulf-reader/frameworks/humour-and-wordplay.md`; no editor-side check
### Sector

**Vocabulary**

- Sector vocabulary (finance, health, property, retail): **thin**.
`arabic-editor/frameworks/sector-vocabulary.md` is one file for all sectors; no
  term lists per sector
- Technical and product terminology: **missing**. No technology, software and
  product term lists
- Legal and regulatory phrasing: **thin**.
  `arabic-editor/frameworks/sector-vocabulary.md`; no legal phrase bank
- Health and medical Arabic: **thin**.
  `arabic-editor/frameworks/sector-vocabulary.md`; no clinical and pharmacy term
  list
- Finance, Islamic finance and Sharia terms: **missing**. No Islamic finance and
  takaful term list
### Media

**Media**

- Typography and Arabic fonts in layouts: **held**.
`arabic-editor/frameworks/diacritics.md`, `uae-market/arabic-web-typography.md`
- Mixed-direction lines (bidi) in layout: **held**.
  `arabic-editor/frameworks/mixed-direction-lines.md`,
  `arabic-editor/scripts/bidi-class.mjs`
- Titles, graphics and motion lettering: **held**.
  `arabic-editor/playbooks/review-titles-and-graphics.md`
- Subtitles and captions in Arabic: **held**.
  `arabic-editor/playbooks/review-lettering-and-subtitles-in-motion.md`
- Voice scripts and generated speech review: **held**.
  `arabic-editor/playbooks/review-voice-script.md`,
  `arabic-editor/playbooks/review-generated-speech.md`
- Pronunciation, vowelling for speech and TTS: **thin**.
  `arabic-editor/frameworks/diacritics.md`; no vowelling and phoneme-hint guide
  for speech engines
- Social, replies and community Arabic: **held**.
  `arabic-editor/playbooks/review-replies-and-community.md`
- Hashtags, handles and Arabic keywords: **held**.
  `arabic-editor/frameworks/arabic-keywords-hashtags-handles.md`
- Website and app Arabic (RTL, UI strings): **thin**.
`arabic-editor/playbooks/site-audit-fix-list.md`; no UI-string, plural-forms and
  RTL mirroring review
- Search and SEO Arabic (normalisation, variants): **thin**.
  `arabic-editor/frameworks/arabic-keywords-hashtags-handles.md`; no
  normalisation, stemming and spelling-variant search rules
- PDF, print and press-ready Arabic: **thin**.
  `arabic-editor/frameworks/mixed-direction-lines.md` mentions print; no
  print-proof method (shaping, hyphenation, justification)
### Process

**Process**

- Review checklists by deliverable: **held**. `arabic-editor/checklists/`
- Disagreement with the author: **held**.
  `arabic-editor/playbooks/handle-disagreement-with-author.md`
- Coaching authors on recurring faults: **held**.
  `arabic-editor/playbooks/coach-authors-on-recurring-faults.md`
- Volume review plans and turnaround: **held**.
  `arabic-editor/playbooks/review-at-volume.md`
- Site-wide audit and fix lists: **held**.
  `arabic-editor/playbooks/site-audit-fix-list.md`
- Crisis statement review: **held**.
  `arabic-editor/playbooks/review-crisis-statement.md`
- Editing machine drafts and AI output: **held**.
  `arabic-editor/frameworks/machine-made-phrasing.md`
- Arabic readability and plain language: **thin**.
  `arabic-editor/frameworks/writing-for-the-ear.md`; no readability measure or
  plain-Arabic guide
- Gulf reader hand-off: **held**.
  `gulf-reader/playbooks/work-with-the-editor.md`

## Tools of a top practitioner

Each: can the agency use it, and is it taught to vendor depth.

- Unicode bidi algorithm and UAX 9. Use: free. Depth: yes.
  `arabic-editor/frameworks/mixed-direction-lines.md`,
  `arabic-editor/scripts/bidi-class.mjs`
- Arabic spell and grammar tools (Hunspell Arabic, Farasa, CAMeL Tools). Use:
  open-source. Depth: no. CAMeL Tools, Farasa and Hunspell are not taught
- Arabic corpora (arabiCorpus, Sketch Engine, OSCAR). Use: arabiCorpus free;
  Sketch Engine paid, needs the owner. Depth: no. Not taught
- Academy dictionaries and Almaany, Al-Maany and Lisan. Use: free web. Depth:
  partly. `arabic-editor/tools.md`
- CAT tools (OmegaT, Trados). Use: OmegaT open-source; Trados needs the owner.
  Depth: no. Not taught
- Arabic fonts (Noto, IBM Plex Arabic, Cairo). Use: open-source licences. Depth:
  partly. `uae-market/arabic-web-typography.md`
- Platform Arabic rendering checks. Use: in the repository. Depth: partly.
  `uae-market/digits-and-bidi.md`
- In-repository scripts (bidi, joining, marks, tells). Use: in the repository.
  Depth: yes. `arabic-editor/scripts/`

## Gaps ranked by UAE client need

1. Unit A1, sector and technical term lists (9 topics): finance and
   Islamic
finance, property, health and pharmacy, legal and terms,
   technology, retail,
hospitality, trade names, formal and legal
   notice Arabic. Adds
`frameworks/terms-finance.md`,
   `frameworks/terms-health.md`,
`frameworks/terms-property-retail.md`,
   `frameworks/terms-technology.md`,
`frameworks/legal-notice-arabic.md`.
2. Unit A2, grammar the editor still lacks
(8 topics): verb forms and
   mood, i'rab for formal text, prepositions with
verbs, sentence
   length and word order, alif lam in names, neutral address
patterns,
   back-translation method, readability. Adds
  
`frameworks/verb-and-preposition-usage.md`,
  
`frameworks/formal-case-endings.md`, `frameworks/readability.md`.
3. Unit A3,
quality system and tools (8 topics): MQM, TAUS and ISO 17100,
   translation
memory and CAT tools, Arabic NLP tools, corpora,
   spelling-variant search
rules, UI strings, print proofing,
   pronunciation for speech engines. Adds
`frameworks/mqm-scorecard.md`,
   `frameworks/translation-memory.md`,
`frameworks/arabic-search-rules.md`,
  
`frameworks/ui-strings-and-print-proof.md`,
`frameworks/speech-phoneme-hints.md`.
4. Unit A4, culture lists for the editor
(6 topics): greeting and reply
   table, official titles and emblem wording,
terms to avoid, humour
   check, slang table, youth Arabic. Adds
`frameworks/greetings-table.md`,
   `frameworks/official-titles.md`,
`frameworks/terms-to-avoid.md`.

