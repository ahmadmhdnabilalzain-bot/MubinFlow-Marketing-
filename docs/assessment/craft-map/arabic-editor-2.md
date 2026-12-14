# Craft map: arabic-editor (part 2)

Continues arabic-editor.md.

### Sector

**Vocabulary**

- Sector vocabulary (finance, health, property, retail): **held**.
  `arabic-editor/library/g4/terms-finance.md`, `terms-health.md`,
  `terms-property-retail.md`
`arabic-editor/frameworks/sector-vocabulary.md` is one file for all sectors; no
  term lists per sector
- Technical and product terminology: **held**.
  `arabic-editor/library/g4/terms-technology.md`
- Legal and regulatory phrasing: **held**.
  `arabic-editor/library/g4/legal-notice-arabic.md`
- Health and medical Arabic: **held**.
  `arabic-editor/library/g4/terms-health.md`
- Finance, Islamic finance and Sharia terms: **held**.
  `arabic-editor/library/g4/terms-finance.md`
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
### Choosing the approach

**Choosing the approach**

- Choosing the register for a brief: **held**.
  `arabic-editor/frameworks/registers.md`, `gulf-dialect-by-placement.md`
- Choosing review depth (sample, full, panel): **held**.
  `arabic-editor/frameworks/samples-and-panels.md`
- Choosing transliteration or translation of a name: **thin**.
  `arabic-editor/frameworks/transliteration-of-names.md`; no decision rule with
  why-not
- Recording why a form was chosen over others: **thin**. Brand sheet records
  choices; no why-not field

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

